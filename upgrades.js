// upgrades.js — постоянные улучшения за монеты (5 уровней каждое, векторные иконки)

import { safeGetItem, safeSetItem, validateObject } from './utils.js?v=18';

export const UPGRADES_STORAGE_KEY = 'towerUpgrades';
export const MAX_UPGRADE_LEVEL = 5;

export const UPGRADES = [
    // === БАЗОВЫЕ АПГРЕЙДЫ ===
    {
        id: 'greed',
        name: 'Жадность',
        icon: 'coin',
        desc: '+8% к получаемым монетам за уровень',
        basePrice: 300,
        priceMult: 1.9,
        formatBonus: (lvl) => `+${lvl * 8}% монет`,
    },
    {
        id: 'experienced',
        name: 'Опытный',
        icon: 'star',
        desc: '+10% к получаемому опыту за уровень',
        basePrice: 280,
        priceMult: 1.85,
        formatBonus: (lvl) => `+${lvl * 10}% XP`,
    },
    {
        id: 'wide_base',
        name: 'Широкая база',
        icon: 'building',
        desc: '+4% к стартовой ширине башни за уровень',
        basePrice: 450,
        priceMult: 1.95,
        formatBonus: (lvl) => `+${lvl * 4}% шир.`,
    },
    {
        id: 'safety_margin',
        name: 'Запас прочности',
        icon: 'heart',
        desc: '-12% к цене Второго шанса и +3 сек в «На время»',
        basePrice: 350,
        priceMult: 1.85,
        formatBonus: (lvl) => `-${lvl * 12}% · +${lvl * 3}с`,
    },
    {
        id: 'sharp_eye',
        name: 'Зоркий глаз',
        icon: 'target',
        desc: '+6% к зоне идеального попадания за уровень',
        basePrice: 500,
        priceMult: 2.0,
        formatBonus: (lvl) => `+${lvl * 6}% зона`,
    },
    {
        id: 'combo_master',
        name: 'Мастер комбо',
        icon: 'zap',
        desc: '+8% к очкам при серии x2 и выше',
        basePrice: 420,
        priceMult: 1.95,
        formatBonus: (lvl) => `+${lvl * 8}% комбо`,
    },
    {
        id: 'fortune',
        name: 'Удача',
        icon: 'clover',
        desc: '+12% к шансу золотых и редких блоков',
        basePrice: 400,
        priceMult: 1.9,
        formatBonus: (lvl) => `+${lvl * 12}% удача`,
    },
    {
        id: 'windbreaker',
        name: 'Ветрозащита',
        icon: 'wind',
        desc: '-10% к силе ветра в режиме «Шторм»',
        basePrice: 320,
        priceMult: 1.85,
        formatBonus: (lvl) => `-${lvl * 10}% ветер`,
    },

    // === НОВЫЕ АПГРЕЙДЫ ===
    {
        id: 'sapper',
        name: 'Сапёр',
        icon: 'bomb',
        desc: 'Шанс обезвредить бомбу при срезе (+15% за ур.)',
        basePrice: 550,
        priceMult: 1.95,
        formatBonus: (lvl) => `${lvl * 15}% блок`,
    },
    {
        id: 'blazing_fury',
        name: 'Пылающая ярость',
        icon: 'flame',
        desc: '+20% к очкам в Ярости (на 5 ур. +1 блок Ярости)',
        basePrice: 650,
        priceMult: 2.0,
        formatBonus: (lvl) => lvl >= 5 ? '+100% · +1 бл.' : `+${lvl * 20}% очк.`,
    },
    {
        id: 'gold_vein',
        name: 'Золотая жила',
        icon: 'crown',
        desc: '+2 монеты за идеальный золотой блок и +10% шанс секретных',
        basePrice: 600,
        priceMult: 2.0,
        formatBonus: (lvl) => `+${lvl * 2} · +${lvl * 10}%`,
    },
    {
        id: 'lucky_dealer',
        name: 'Фартовый делец',
        icon: 'dice',
        desc: '+3% к шансу в «Рискнуть кушем» и +6% к контрактам',
        basePrice: 700,
        priceMult: 2.0,
        formatBonus: (lvl) => `+${lvl * 3}% · +${lvl * 6}%`,
    },
];

let upgradeLevels = {};

export function loadUpgrades() {
    const saved = validateObject(safeGetItem(UPGRADES_STORAGE_KEY, {}), {});
    upgradeLevels = {};
    UPGRADES.forEach(u => {
        const val = parseInt(saved[u.id] || '0', 10);
        upgradeLevels[u.id] = Number.isFinite(val) ? Math.max(0, Math.min(MAX_UPGRADE_LEVEL, val)) : 0;
    });
    return upgradeLevels;
}

function saveUpgrades() {
    safeSetItem(UPGRADES_STORAGE_KEY, upgradeLevels);
}

export function getUpgradeLevel(id) {
    return upgradeLevels[id] || 0;
}

export function getUpgradePrice(upgrade) {
    const lvl = getUpgradeLevel(upgrade.id);
    const raw = upgrade.basePrice * Math.pow(upgrade.priceMult || 1.9, lvl);
    return Math.round(raw / 10) * 10;
}

export function buyUpgrade(id, currentCoins) {
    const upgrade = UPGRADES.find(u => u.id === id);
    if (!upgrade) return { success: false };

    const lvl = getUpgradeLevel(id);
    if (lvl >= MAX_UPGRADE_LEVEL) return { success: false };

    const price = getUpgradePrice(upgrade);
    if (currentCoins < price) return { success: false, price };

    const newLevel = lvl + 1;
    upgradeLevels[id] = newLevel;
    saveUpgrades();

    return { success: true, price, newLevel, upgrade };
}

export function getUpgradeBonuses() {
    const greed = getUpgradeLevel('greed');
    const exp = getUpgradeLevel('experienced');
    const wide = getUpgradeLevel('wide_base');
    const safety = getUpgradeLevel('safety_margin');
    const eye = getUpgradeLevel('sharp_eye');
    const combo = getUpgradeLevel('combo_master');
    const luck = getUpgradeLevel('fortune');
    const wind = getUpgradeLevel('windbreaker');

    const sapper = getUpgradeLevel('sapper');
    const fury = getUpgradeLevel('blazing_fury');
    const vein = getUpgradeLevel('gold_vein');
    const dealer = getUpgradeLevel('lucky_dealer');

    return {
        coinMult: greed * 0.08,
        xpMult: exp * 0.10,
        baseSizeMult: wide * 0.04,
        secondChanceDiscount: Math.min(0.60, safety * 0.12),
        extraTime: safety * 3,
        perfectMult: eye * 0.06,
        comboScoreMult: combo * 0.08,
        luckMult: luck * 0.12,
        windResist: Math.min(0.50, wind * 0.10),

        bombDefuseChance: Math.min(0.75, sapper * 0.15),
        furyScoreBonus: fury * 0.20,
        furyExtraBlocks: fury >= MAX_UPGRADE_LEVEL ? 1 : 0,
        goldenExtraCoins: vein * 2,
        secretLuckBonus: vein * 0.10,
        gambleWinBonus: Math.min(0.15, dealer * 0.03),
        contractRewardMult: dealer * 0.06,
    };
}

export function getUpgradesProgress() {
    const total = UPGRADES.length * MAX_UPGRADE_LEVEL;
    const current = UPGRADES.reduce((sum, u) => sum + getUpgradeLevel(u.id), 0);
    return { current, total };
}