// shop.js — магазин: скины, бусты, питомцы/дроны, следы/эффекты попадания, контейнеры и перековка дубликатов

import {
    SKINS,
    SKIN_RARITIES,
    POWERUP_DEFS,
    PETS,
    HIT_EFFECTS,
    COIN_CRATES,
} from './game-data.js?v=43';
import {
    FORGE_SHARDS_NEEDED,
    FORGE_COINS_COST,
    openCoinCrate,
    forgeMythicSkin,
    canForgeMythic,
    buyOrEquipPet,
    buyOrEquipHitEffect,
} from './storage.js?v=43';
import { icon } from './icons.js?v=36';

export function formatModifiers(mod) {
    if (!mod) return [];
    const badges = [];
    if (mod.coinMult && mod.coinMult !== 1) {
        const pct = Math.round((mod.coinMult - 1) * 100);
        badges.push({ text: `${pct > 0 ? '+' : ''}${pct}% монет`, cls: 'gold' });
    }
    if (mod.scoreMult && mod.scoreMult !== 1) {
        const pct = Math.round((mod.scoreMult - 1) * 100);
        badges.push({ text: `${pct > 0 ? '+' : ''}${pct}% очков`, cls: 'cyan' });
    }
    if (mod.xpMult && mod.xpMult !== 1) {
        const pct = Math.round((mod.xpMult - 1) * 100);
        badges.push({ text: `${pct > 0 ? '+' : ''}${pct}% XP`, cls: 'violet' });
    }
    if (mod.speedMult && mod.speedMult !== 1) {
        const pct = Math.round((1 - mod.speedMult) * 100);
        badges.push({ text: `-${pct}% скорость`, cls: 'green' });
    }
    return badges;
}

const RARITY_STYLES = {
    common:    { label: 'Обычный',     color: '#CBD5E1', bg: 'rgba(148, 163, 184, 0.16)', border: 'rgba(148, 163, 184, 0.35)' },
    rare:      { label: 'Редкий',      color: '#38BDF8', bg: 'rgba(56, 189, 248, 0.16)',  border: 'rgba(56, 189, 248, 0.42)' },
    epic:      { label: 'Эпический',   color: '#C084FC', bg: 'rgba(192, 132, 252, 0.18)', border: 'rgba(192, 132, 252, 0.48)' },
    legendary: { label: 'Легендарный', color: '#FBBF24', bg: 'rgba(251, 191, 36, 0.18)',  border: 'rgba(251, 191, 36, 0.55)' },
};

let activeShopTab = 'skins';

export function setShopTab(tab) {
    activeShopTab = tab;
}

export function getShopTab() {
    return activeShopTab;
}

function getPreviewCss(skin) {
    const c = skin.colors;
    const base = `linear-gradient(135deg, ${c.join(', ')})`;
    const p = skin.pattern || 'none';
    if (p === 'dots') {
        return `radial-gradient(circle, rgba(255,255,255,0.45) 2.5px, transparent 3px) 0 0 / 12px 12px, ${base}`;
    }
    if (p === 'stripes') {
        return `repeating-linear-gradient(45deg, rgba(255,255,255,0.22) 0 4px, transparent 4px 10px), ${base}`;
    }
    if (p === 'grid' || p === 'blueprint') {
        return `linear-gradient(rgba(255,255,255,0.25) 1px, transparent 1px) 0 0 / 10px 10px, linear-gradient(90deg, rgba(255,255,255,0.25) 1px, transparent 1px) 0 0 / 10px 10px, ${base}`;
    }
    if (p === 'bricks' || p === 'bamboo') {
        return `linear-gradient(rgba(0,0,0,0.28) 1.5px, transparent 1.5px) 0 0 / 14px 11px, ${base}`;
    }
    if (p === 'holo' || p === 'royal' || p === 'astral' || p === 'celestial') {
        return `linear-gradient(125deg, rgba(255,255,255,0.4) 0%, transparent 45%, rgba(255,255,255,0.35) 100%), ${base}`;
    }
    return base;
}

function ensureShopTabsContainer(skinsContainer) {
    const parent = skinsContainer.parentElement;
    if (!parent) return null;
    let tabsBar = parent.querySelector('#shop-category-tabs');
    if (!tabsBar) {
        tabsBar = document.createElement('div');
        tabsBar.id = 'shop-category-tabs';
        tabsBar.className = 'ach-tabs';
        tabsBar.style.marginBottom = '6px';
        parent.insertBefore(tabsBar, skinsContainer);
    }

    const tabs = [
        { id: 'skins',   label: 'Скины',   iconName: 'layers' },
        { id: 'pets',    label: 'Дроны',   iconName: 'zap' },
        { id: 'effects', label: 'Эффекты', iconName: 'sparkles' },
        { id: 'crates',  label: 'Сундуки', iconName: 'box' },
    ];

    tabsBar.innerHTML = tabs.map(t => `
        <button type="button" class="ach-tab ${activeShopTab === t.id ? 'active' : ''}" data-shop-tab="${t.id}">
            ${icon(t.iconName, 'ic-xs')} ${t.label}
        </button>
    `).join('');

    return tabsBar;
}

function renderSkinsGrid(container, saveData, { onSelectSkin, onBuySkin }) {
    container.innerHTML = '';

    const entries = Object.entries(SKINS).sort(([, a], [, b]) => {
        const ra = SKIN_RARITIES[a.rarity || 'common']?.order || 1;
        const rb = SKIN_RARITIES[b.rarity || 'common']?.order || 1;
        if (ra !== rb) return ra - rb;
        return (a.price || 0) - (b.price || 0);
    });

    let lastRarity = null;

    entries.forEach(([id, skin]) => {
        const owned = saveData.ownedSkins.includes(id);
        const isLockedExclusive =
            !owned &&
            (skin.wheelOnly || skin.exclusiveOnly || skin.bpOnly || skin.crateExclusive || skin.forgeOnly || skin.notBuyable);
        if (isLockedExclusive && skin.bpOnly) return;

        const rarityKey = skin.rarity || 'common';
        const rStyle = RARITY_STYLES[rarityKey] || RARITY_STYLES.common;

        if (rarityKey !== lastRarity) {
            lastRarity = rarityKey;
            const sep = document.createElement('div');
            sep.className = 'skin-rarity-header';
            sep.style.color = rStyle.color;
            sep.style.borderColor = rStyle.border;
            sep.innerHTML = `<span>${rStyle.label}</span>`;
            container.appendChild(sep);
        }

        const active = saveData.currentSkin === id;
        const card = document.createElement('div');
        card.className = `skin-card rarity-${rarityKey} ${active ? 'active' : ''} ${owned ? '' : 'locked'}`;

        const mods = formatModifiers(skin.modifiers);
        const modHtml = mods.length
            ? `<div class="skin-mods">${mods.map(m => `<span class="mod-pill ${m.cls}">${m.text}</span>`).join('')}</div>`
            : `<div class="skin-mods"><span class="mod-pill neutral">Без бонусов</span></div>`;

        let actionHtml = '';
        if (active) {
            actionHtml = `<div class="skin-price equipped">${icon('check', 'ic-xs')} Выбрано</div>`;
        } else if (owned) {
            actionHtml = `<div class="skin-price owned">Выбрать</div>`;
        } else if (skin.crateExclusive) {
            actionHtml = `<div class="skin-price wheel-only">${icon('box', 'ic-xs ic-gold')} Из сундука</div>`;
        } else if (skin.forgeOnly) {
            actionHtml = `<div class="skin-price wheel-only">${icon('sparkles', 'ic-xs ic-gold')} Перековка</div>`;
        } else if (skin.wheelOnly) {
            actionHtml = `<div class="skin-price wheel-only">${icon('wheel', 'ic-xs ic-gold')} Колесо удачи</div>`;
        } else if (skin.exclusiveOnly) {
            actionHtml = `<div class="skin-price wheel-only">${icon('crown', 'ic-xs ic-gold')} Эксклюзив</div>`;
        } else {
            const canBuy = saveData.coins >= skin.price;
            actionHtml = `<div class="skin-price ${canBuy ? '' : 'too-expensive'}">${skin.price.toLocaleString('ru-RU')} ${icon('coin', 'ic-xs ic-gold')}</div>`;
        }

        card.innerHTML = `
            <div class="skin-rarity-tag" style="color:${rStyle.color};background:${rStyle.bg};border-color:${rStyle.border};">
                ${rStyle.label}
            </div>
            <div class="skin-preview" style="background: ${getPreviewCss(skin)}"></div>
            <div class="skin-name">${skin.name}</div>
            ${modHtml}
            ${actionHtml}
        `;

        card.addEventListener('click', () => {
            if (owned) {
                onSelectSkin(id);
            } else if (!skin.wheelOnly && !skin.exclusiveOnly && !skin.crateExclusive && !skin.forgeOnly && !skin.notBuyable) {
                onBuySkin(id);
            }
        });

        container.appendChild(card);
    });
}

function renderPetsTab(container, saveData, { onUpdate }) {
    container.innerHTML = '';

    const sep = document.createElement('div');
    sep.className = 'skin-rarity-header';
    sep.style.color = '#38BDF8';
    sep.style.borderColor = 'rgba(56, 189, 248, 0.4)';
    sep.innerHTML = `<span>Питомцы и дроны-компаньоны</span>`;
    container.appendChild(sep);

    Object.values(PETS).forEach(pet => {
        const owned = saveData.ownedPets.includes(pet.id);
        const active = saveData.currentPet === pet.id;
        const rStyle = RARITY_STYLES[pet.rarity] || RARITY_STYLES.common;
        const mods = formatModifiers(pet.modifiers);

        const card = document.createElement('div');
        card.className = `skin-card rarity-${pet.rarity} ${active ? 'active' : ''} ${owned ? '' : 'locked'}`;

        let actionHtml = '';
        if (active) {
            actionHtml = `<div class="skin-price equipped">${icon('check', 'ic-xs')} Активен (снять)</div>`;
        } else if (owned) {
            actionHtml = `<div class="skin-price owned">Вызвать дрона</div>`;
        } else {
            const canBuy = saveData.coins >= pet.price;
            actionHtml = `<div class="skin-price ${canBuy ? '' : 'too-expensive'}">${pet.price.toLocaleString('ru-RU')} ${icon('coin', 'ic-xs ic-gold')}</div>`;
        }

        card.innerHTML = `
            <div class="skin-rarity-tag" style="color:${rStyle.color};background:${rStyle.bg};border-color:${rStyle.border};">
                ${rStyle.label}
            </div>
            <div class="skin-preview" style="display:flex;align-items:center;justify-content:center;background:radial-gradient(circle, ${pet.color}44, rgba(15,23,42,0.9));color:${pet.color};">
                ${icon(pet.icon, 'ic-xl')}
            </div>
            <div class="skin-name">${pet.name}</div>
            <div class="skin-mods">
                ${mods.map(m => `<span class="mod-pill ${m.cls}">${m.text}</span>`).join('')}
            </div>
            ${actionHtml}
        `;

        card.addEventListener('click', () => {
            const res = buyOrEquipPet(saveData, pet.id);
            if (res.ok && onUpdate) onUpdate(res);
        });

        container.appendChild(card);
    });
}

function renderEffectsTab(container, saveData, { onUpdate }) {
    container.innerHTML = '';

    const sep = document.createElement('div');
    sep.className = 'skin-rarity-header';
    sep.style.color = '#C084FC';
    sep.style.borderColor = 'rgba(192, 132, 252, 0.45)';
    sep.innerHTML = `<span>Следы и эффекты попадания</span>`;
    container.appendChild(sep);

    Object.values(HIT_EFFECTS).forEach(eff => {
        const owned = saveData.ownedHitEffects.includes(eff.id);
        const active = saveData.currentHitEffect === eff.id;
        const rStyle = RARITY_STYLES[eff.rarity] || RARITY_STYLES.common;

        const card = document.createElement('div');
        card.className = `skin-card rarity-${eff.rarity} ${active ? 'active' : ''} ${owned ? '' : 'locked'}`;

        let actionHtml = '';
        if (active) {
            actionHtml = `<div class="skin-price equipped">${icon('check', 'ic-xs')} Выбрано</div>`;
        } else if (owned) {
            actionHtml = `<div class="skin-price owned">Выбрать</div>`;
        } else {
            const canBuy = saveData.coins >= eff.price;
            actionHtml = `<div class="skin-price ${canBuy ? '' : 'too-expensive'}">${eff.price.toLocaleString('ru-RU')} ${icon('coin', 'ic-xs ic-gold')}</div>`;
        }

        card.innerHTML = `
            <div class="skin-rarity-tag" style="color:${rStyle.color};background:${rStyle.bg};border-color:${rStyle.border};">
                ${rStyle.label}
            </div>
            <div class="skin-preview" style="display:flex;align-items:center;justify-content:center;background:radial-gradient(circle, ${eff.color}44, rgba(15,23,42,0.92));color:${eff.color};">
                ${icon(eff.icon, 'ic-xl')}
            </div>
            <div class="skin-name">${eff.name}</div>
            <div class="skin-mods"><span class="mod-pill cyan">${eff.desc}</span></div>
            ${actionHtml}
        `;

        card.addEventListener('click', () => {
            const res = buyOrEquipHitEffect(saveData, eff.id);
            if (res.ok && onUpdate) onUpdate(res);
        });

        container.appendChild(card);
    });
}

function renderCratesAndForgeTab(container, saveData, { onUpdate }) {
    container.innerHTML = '';

    // 1. Блок перековки дубликатов / осколков
    const forgeHeader = document.createElement('div');
    forgeHeader.className = 'skin-rarity-header';
    forgeHeader.style.color = '#FBBF24';
    forgeHeader.style.borderColor = 'rgba(251, 191, 36, 0.5)';
    forgeHeader.innerHTML = `<span>Перековка дубликатов · Осколки: ${saveData.shards}</span>`;
    container.appendChild(forgeHeader);

    const forgeBox = document.createElement('div');
    forgeBox.style.gridColumn = '1 / -1';
    forgeBox.style.padding = '12px';
    forgeBox.style.borderRadius = '16px';
    forgeBox.style.background = 'linear-gradient(135deg, rgba(168,85,247,0.22), rgba(251,191,36,0.14))';
    forgeBox.style.border = '1px solid rgba(251, 191, 36, 0.45)';
    forgeBox.style.display = 'flex';
    forgeBox.style.flexDirection = 'column';
    forgeBox.style.gap = '8px';

    const alreadyForged = saveData.ownedSkins.includes('forged_mythic');
    const readyToForge = canForgeMythic(saveData);

    forgeBox.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <strong style="font-size:13px;color:#FDE68A;">${icon('sparkles', 'ic-xs ic-gold')} Перекованный Титан</strong>
            <span class="mod-pill gold">Осколки: ${saveData.shards}/${FORGE_SHARDS_NEEDED}</span>
        </div>
        <div style="font-size:11px;color:#CBD5E1;line-height:1.35;">
            Повторные скины из контейнеров превращаются в осколки. Собери ${FORGE_SHARDS_NEEDED} осколков и скуй уникальный скин (+88% монет, +82% очков и XP).
        </div>
        <button type="button" id="btn-forge-mythic" class="btn-primary small" ${alreadyForged || !readyToForge ? 'disabled' : ''}>
            ${alreadyForged
                ? 'Скин уже выкован'
                : `Перековать (${FORGE_SHARDS_NEEDED} оск. + ${FORGE_COINS_COST.toLocaleString('ru-RU')} монет)`}
        </button>
        <div id="crate-drop-banner" style="display:none;padding:8px 10px;border-radius:10px;background:rgba(15,23,42,0.85);border:1px solid rgba(255,255,255,0.18);font-size:12px;"></div>
    `;
    container.appendChild(forgeBox);

    const forgeBtn = forgeBox.querySelector('#btn-forge-mythic');
    const dropBanner = forgeBox.querySelector('#crate-drop-banner');

    if (forgeBtn) {
        forgeBtn.addEventListener('click', () => {
            const res = forgeMythicSkin(saveData);
            if (res.ok && onUpdate) {
                onUpdate({ type: 'forged', ...res });
            }
        });
    }

    // 2. Сундуки / контейнеры за монеты
    const crateHeader = document.createElement('div');
    crateHeader.className = 'skin-rarity-header';
    crateHeader.style.color = '#38BDF8';
    crateHeader.style.borderColor = 'rgba(56, 189, 248, 0.45)';
    crateHeader.innerHTML = `<span>Контейнеры за монеты</span>`;
    container.appendChild(crateHeader);

    Object.values(COIN_CRATES).forEach(crate => {
        const canBuy = saveData.coins >= crate.price;
        const card = document.createElement('div');
        card.className = `skin-card rarity-${crate.id} ${canBuy ? '' : 'locked'}`;

        const exclusivesCount = Object.values(SKINS).filter(s => s.crateExclusive === crate.id).length;
        const extraTag = exclusivesCount > 0
            ? `<span class="mod-pill gold">${exclusivesCount} эксклюзива</span>`
            : `<span class="mod-pill neutral">Скины + осколки</span>`;

        card.innerHTML = `
            <div class="skin-rarity-tag" style="color:${crate.accent};background:rgba(15,23,42,0.75);border-color:${crate.accent}66;">
                Контейнер
            </div>
            <div class="skin-preview" style="display:flex;align-items:center;justify-content:center;background:radial-gradient(circle, ${crate.accent}44, rgba(15,23,42,0.94));color:${crate.accent};">
                ${icon(crate.icon, 'ic-xl')}
            </div>
            <div class="skin-name">${crate.name}</div>
            <div class="skin-mods">${extraTag}</div>
            <div class="skin-price ${canBuy ? '' : 'too-expensive'}">
                Открыть · ${crate.price.toLocaleString('ru-RU')} ${icon('coin', 'ic-xs ic-gold')}
            </div>
        `;

        card.addEventListener('click', () => {
            const res = openCoinCrate(saveData, crate.id);
            if (!res.ok) return;
            if (onUpdate) {
                onUpdate({ type: 'crate', ...res });
            }
            const banner = container.querySelector('#crate-drop-banner');
            if (banner) {
                banner.style.display = 'block';
                banner.innerHTML = res.isDuplicate
                    ? `Дубликат: <b>${res.skinDef.name}</b> → получено <b>+${res.shardsEarned} оск.</b> и компенсация <b>+${res.bonusCoins}</b> монет!`
                    : `Новый скин из контейнера: <b style="color:#FBBF24;">${res.skinDef.name}</b>!`;
            }
        });

        container.appendChild(card);
    });
}

export function renderShop(skinsContainer, powerupsContainer, saveData, activePowerups, callbacks) {
    if (skinsContainer) {
        const tabsBar = ensureShopTabsContainer(skinsContainer);
        if (tabsBar) {
            tabsBar.querySelectorAll('[data-shop-tab]').forEach(btn => {
                btn.onclick = () => {
                    activeShopTab = btn.dataset.shopTab;
                    renderShop(skinsContainer, powerupsContainer, saveData, activePowerups, callbacks);
                };
            });
        }

        if (activeShopTab === 'pets') {
            renderPetsTab(skinsContainer, saveData, {
                onUpdate: () => {
                    if (callbacks.onRefresh) callbacks.onRefresh();
                    renderShop(skinsContainer, powerupsContainer, saveData, activePowerups, callbacks);
                },
            });
        } else if (activeShopTab === 'effects') {
            renderEffectsTab(skinsContainer, saveData, {
                onUpdate: () => {
                    if (callbacks.onRefresh) callbacks.onRefresh();
                    renderShop(skinsContainer, powerupsContainer, saveData, activePowerups, callbacks);
                },
            });
        } else if (activeShopTab === 'crates') {
            renderCratesAndForgeTab(skinsContainer, saveData, {
                onUpdate: (info) => {
                    if (callbacks.onRefresh) callbacks.onRefresh(info);
                    renderShop(skinsContainer, powerupsContainer, saveData, activePowerups, callbacks);
                },
            });
        } else {
            renderSkinsGrid(skinsContainer, saveData, callbacks);
        }
    }

    if (powerupsContainer) {
        powerupsContainer.innerHTML = '';
        Object.entries(POWERUP_DEFS).forEach(([id, def]) => {
            const count = activePowerups[id] || 0;
            const item = document.createElement('div');
            item.className = 'powerup-item';
            const canBuy = saveData.coins >= def.price;

            item.innerHTML = `
                <div class="pu-info">
                    <div class="pu-title">${icon(def.icon, 'ic-sm ic-accent')} ${def.name} ${count > 0 ? `<span class="pu-badge">×${count}</span>` : ''}</div>
                    <div class="pu-desc">${def.desc}</div>
                </div>
                <button class="pu-buy-btn" ${canBuy ? '' : 'disabled'}>${def.price} ${icon('coin', 'ic-xs ic-gold')}</button>
            `;

            item.querySelector('.pu-buy-btn').addEventListener('click', () => {
                callbacks.onBuyPowerup(id);
            });

            powerupsContainer.appendChild(item);
        });
    }
}