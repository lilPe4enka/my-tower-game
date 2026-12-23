// profile.js — профиль игрока, рамки, титулы, офлайн-стройка (базовый лимит 1 час) и достижения

import {
    SKINS,
    PETS,
    HIT_EFFECTS,
    PROFILE_FRAMES,
    PROFILE_TITLES,
    getOfflineCapMinutes,
    getOfflineCapUpgradeCost,
    getOfflineRatePerHour,
    getOfflineRateUpgradeCost,
} from './game-data.js?v=43';
import {
    syncOfflineProgress,
    collectOfflineCoins,
    upgradeOfflineStorage,
    upgradeOfflineIncome,
    buyOrEquipFrame,
    buyOrEquipTitle,
} from './storage.js?v=43';
import { icon } from './icons.js?v=43';
import { xpForNextLevel } from './constants.js?v=43';

// Этот standalone-модуль не является точкой входа основной игры.
// Локальные заглушки позволяют его импортировать без отсутствующих модулей.
const ACHIEVEMENTS = [];
const getAchievementReward = () => 0;

function getLevelInfo(xp) {
    let level = 1;
    let remaining = Math.max(0, Math.floor(Number(xp) || 0));
    while (remaining >= xpForNextLevel(level)) {
        remaining -= xpForNextLevel(level);
        level++;
    }
    const needed = xpForNextLevel(level);
    return {
        level,
        title: `Уровень ${level}`,
        progress: needed > 0 ? remaining / needed : 0,
    };
}

let activeAchCategory = 'all';

export function setAchCategory(cat) {
    activeAchCategory = cat;
}

export function getAchCategory() {
    return activeAchCategory;
}

export function getAchievementProgress(ach, saveData) {
    const mhs = saveData.modeHighScores || {};
    switch (ach.type) {
        case 'score':         return Math.max(saveData.highScore || 0, mhs.classic || 0);
        case 'mode_time':     return mhs.time || 0;
        case 'mode_storm':    return mhs.storm || 0;
        case 'mode_mirror':   return mhs.mirror || 0;
        case 'mode_antigrav': return mhs.antigrav || 0;
        case 'total_blocks':  return saveData.totalBlocks || 0;
        case 'perfect':       return saveData.perfectCount || 0;
        case 'combo':         return saveData.bestCombo || 0;
        case 'games':         return saveData.gamesPlayed || 0;
        case 'skins':         return (saveData.ownedSkins || []).length;
        case 'level':         return saveData.level || 1;
        case 'streak':        return saveData.dailyStreak || 0;
        default:              return 0;
    }
}

export function renderProfile(container, saveData, callbacks = {}) {
    if (!container) return;
    syncOfflineProgress(saveData, Date.now());

    const lvlInfo = getLevelInfo(saveData.xp || 0);
    const currentSkin = SKINS[saveData.currentSkin] || SKINS.default;
    const currentPet = saveData.currentPet ? PETS[saveData.currentPet] : null;
    const currentEffect = HIT_EFFECTS[saveData.currentHitEffect] || HIT_EFFECTS.none;
    const currentFrame = PROFILE_FRAMES[saveData.currentFrame] || PROFILE_FRAMES.frame_default;
    const currentTitle = PROFILE_TITLES[saveData.currentTitle] || PROFILE_TITLES.title_builder;

    const capMinutes = getOfflineCapMinutes(saveData.offlineCapLevel);
    const ratePerHour = getOfflineRatePerHour(saveData.offlineIncomeLevel);
    const capCost = getOfflineCapUpgradeCost(saveData.offlineCapLevel);
    const rateCost = getOfflineRateUpgradeCost(saveData.offlineIncomeLevel);
    const storedCoins = saveData.offlineStoredCoins || 0;

    const framesHtml = Object.values(PROFILE_FRAMES).map(f => {
        const owned = saveData.ownedFrames.includes(f.id);
        const active = saveData.currentFrame === f.id;
        const canBuy = saveData.coins >= f.price;
        return `
            <button type="button" class="mode-pill ${active ? 'active' : ''}" data-frame-id="${f.id}"
                style="border-color:${active ? f.borderColor : 'rgba(255,255,255,0.16)'};opacity:${owned || canBuy ? '1' : '0.6'};">
                ${icon(f.icon, 'ic-xs')} ${f.name}
                ${active ? ' · ✓' : owned ? ' · Выбрать' : ` · ${f.price.toLocaleString('ru-RU')} монет`}
            </button>
        `;
    }).join('');

    const titlesHtml = Object.values(PROFILE_TITLES).map(t => {
        const owned = saveData.ownedTitles.includes(t.id);
        const active = saveData.currentTitle === t.id;
        const canBuy = saveData.coins >= t.price;
        return `
            <button type="button" class="mode-pill ${active ? 'active' : ''}" data-title-id="${t.id}"
                style="border-color:${active ? t.badgeColor : 'rgba(255,255,255,0.16)'};opacity:${owned || canBuy ? '1' : '0.6'};">
                ${icon(t.icon, 'ic-xs')} ${t.name}
                ${active ? ' · ✓' : owned ? ' · Выбрать' : ` · ${t.price.toLocaleString('ru-RU')} монет`}
            </button>
        `;
    }).join('');

    container.innerHTML = `
        <div class="profile-hero" style="border:2px solid ${currentFrame.borderColor};box-shadow:0 0 22px ${currentFrame.glowColor};">
            <div class="profile-avatar" style="border:2px solid ${currentFrame.borderColor};box-shadow:0 0 14px ${currentFrame.glowColor};">
                ${icon('trophy', 'ic-lg ic-gold')}
            </div>
            <div class="profile-meta">
                <div class="profile-name">
                    <span style="color:${currentTitle.badgeColor};font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.04em;display:block;margin-bottom:2px;">
                        ${icon(currentTitle.icon, 'ic-xs')} ${currentTitle.name}
                    </span>
                    Уровень ${lvlInfo.level} · ${lvlInfo.title}
                </div>
                <div class="profile-sub">
                    Скин: <b>${currentSkin.name}</b> · Дрон: <b>${currentPet ? currentPet.name : 'Нет'}</b> · Эффект: <b>${currentEffect.name}</b>
                </div>
                <div class="xp-bar-wrap">
                    <div class="xp-bar-fill" style="width:${Math.min(100, Math.round(lvlInfo.progress * 100))}%"></div>
                </div>
            </div>
        </div>

        <div class="settings-card" style="padding:12px;border-radius:16px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.1);margin-bottom:10px;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;">
                <strong style="font-size:13px;">${icon('clock', 'ic-xs ic-cyan')} Офлайн-стройка (лимит: ${capMinutes} мин / ${(capMinutes / 60).toFixed(1)} ч)</strong>
                <span class="mod-pill gold">+${ratePerHour} монет/ч</span>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;">
                <span style="font-size:12px;color:#CBD5E1;">Накоплено на складе: <b style="color:#FBBF24;">${storedCoins.toLocaleString('ru-RU')}</b> монет</span>
                <button type="button" id="btn-collect-offline" class="btn-primary small" ${storedCoins <= 0 ? 'disabled' : ''}>
                    Забрать (${storedCoins})
                </button>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                <button type="button" id="btn-upg-offline-cap" class="mode-pill" ${saveData.offlineCapLevel >= 10 || saveData.coins < capCost ? 'disabled' : ''}>
                    ${saveData.offlineCapLevel >= 10 ? 'Лимит МАКС' : `Лимит +30м (${capCost.toLocaleString('ru-RU')})`}
                </button>
                <button type="button" id="btn-upg-offline-rate" class="mode-pill" ${saveData.offlineIncomeLevel >= 10 || saveData.coins < rateCost ? 'disabled' : ''}>
                    ${saveData.offlineIncomeLevel >= 10 ? 'Доход МАКС' : `Доход +45/ч (${rateCost.toLocaleString('ru-RU')})`}
                </button>
            </div>
        </div>

        <div style="margin-bottom:10px;">
            <div style="font-size:12px;font-weight:800;color:#CBD5E1;margin-bottom:6px;">Рамки профиля</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;">${framesHtml}</div>
        </div>

        <div style="margin-bottom:12px;">
            <div style="font-size:12px;font-weight:800;color:#CBD5E1;margin-bottom:6px;">Титулы профиля</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;">${titlesHtml}</div>
        </div>

        <div class="profile-stats-grid">
            <div class="stat-tile">
                <div class="stat-val">${saveData.highScore || 0}</div>
                <div class="stat-lbl">Рекорд</div>
            </div>
            <div class="stat-tile">
                <div class="stat-val">${saveData.gamesPlayed || 0}</div>
                <div class="stat-lbl">Игр</div>
            </div>
            <div class="stat-tile">
                <div class="stat-val">${saveData.shards || 0}</div>
                <div class="stat-lbl">Осколки</div>
            </div>
            <div class="stat-tile">
                <div class="stat-val">${(saveData.ownedSkins || []).length}</div>
                <div class="stat-lbl">Скинов</div>
            </div>
        </div>
    `;

    const collectBtn = container.querySelector('#btn-collect-offline');
    if (collectBtn) {
        collectBtn.addEventListener('click', () => {
            const collected = collectOfflineCoins(saveData);
            if (collected > 0 && callbacks.onRefresh) callbacks.onRefresh({ collected });
            renderProfile(container, saveData, callbacks);
        });
    }

    const capBtn = container.querySelector('#btn-upg-offline-cap');
    if (capBtn) {
        capBtn.addEventListener('click', () => {
            const res = upgradeOfflineStorage(saveData);
            if (res.ok && callbacks.onRefresh) callbacks.onRefresh(res);
            renderProfile(container, saveData, callbacks);
        });
    }

    const rateBtn = container.querySelector('#btn-upg-offline-rate');
    if (rateBtn) {
        rateBtn.addEventListener('click', () => {
            const res = upgradeOfflineIncome(saveData);
            if (res.ok && callbacks.onRefresh) callbacks.onRefresh(res);
            renderProfile(container, saveData, callbacks);
        });
    }

    container.querySelectorAll('[data-frame-id]').forEach(btn => {
        btn.addEventListener('click', () => {
            const res = buyOrEquipFrame(saveData, btn.dataset.frameId);
            if (res.ok && callbacks.onRefresh) callbacks.onRefresh(res);
            renderProfile(container, saveData, callbacks);
        });
    });

    container.querySelectorAll('[data-title-id]').forEach(btn => {
        btn.addEventListener('click', () => {
            const res = buyOrEquipTitle(saveData, btn.dataset.titleId);
            if (res.ok && callbacks.onRefresh) callbacks.onRefresh(res);
            renderProfile(container, saveData, callbacks);
        });
    });

    const achList = document.getElementById('ach-list');
    if (achList && Array.isArray(ACHIEVEMENTS)) {
        const filtered = activeAchCategory === 'all'
            ? ACHIEVEMENTS
            : ACHIEVEMENTS.filter(a => a.cat === activeAchCategory);
        achList.innerHTML = filtered.map(ach => {
            const cur = getAchievementProgress(ach, saveData);
            const unlocked = saveData.achievements.includes(ach.id) || cur >= ach.target;
            const claimed = saveData.claimedAchievements.includes(ach.id);
            const rew = getAchievementReward(ach);
            return `
                <div class="ach-item ${unlocked ? 'unlocked' : ''} ${claimed ? 'claimed' : ''}">
                    <div class="ach-icon">${icon(ach.icon || 'trophy', 'ic-md')}</div>
                    <div class="ach-body">
                        <div class="ach-title">${ach.title}</div>
                        <div class="ach-desc">${ach.desc} (${Math.min(cur, ach.target)}/${ach.target})</div>
                    </div>
                    <div class="ach-reward">+${rew} ${icon('coin', 'ic-xs ic-gold')}</div>
                </div>
            `;
        }).join('');
    }
}
