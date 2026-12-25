// upgrades.js — дерево постоянных улучшений за монеты (5 уровней каждое, векторные иконки).
// Старая версия модуля сохранена в upgrades-legacy.js, переключатель — upgrades-switch.js.

import { safeGetItem, safeSetItem, validateObject } from './utils.js?v=43';

export const UPGRADES_STORAGE_KEY = 'towerUpgrades';
export const MAX_UPGRADE_LEVEL = 5;

export const PERK_NODES = [
    { id: 'steady_hand', name: 'Твёрдая рука', icon: 'target', desc: 'Идеальная зона шире на 4%, независимо от апгрейдов.', cost: 1200, parent: null },
    { id: 'fortune_sign', name: 'Знак удачи', icon: 'sparkles', desc: 'Шанс редких блоков выше на 8%.', cost: 1800, parent: 'steady_hand' },
    { id: 'second_wind', name: 'Второе дыхание', icon: 'heart', desc: 'Первый Второй шанс в забеге стоит на 20% меньше.', cost: 2200, parent: 'steady_hand' },
    { id: 'merchant', name: 'Складчик', icon: 'coin', desc: 'Все монеты за забег +12%.', cost: 2600, parent: 'fortune_sign' },
    { id: 'momentum', name: 'Инерция', icon: 'zap', desc: 'Комбо-добавка к очкам выше на 10%.', cost: 3000, parent: 'second_wind' },
];

// Ветки дерева. ids упорядочены по глубине (tier), чтобы карточки шли сверху вниз от корней к вершинам.
export const UPGRADE_BRANCHES = [
    {
        id: 'economy',
        name: 'Экономика',
        icon: 'coin',
        accent: 'gold',
        desc: 'Монеты, опыт и доход с идеальных попаданий',
        ids: ['greed', 'experienced', 'merchant_guild', 'gold_vein'],
    },
    {
        id: 'control',
        name: 'Контроль башни',
        icon: 'building',
        accent: 'cyan',
        desc: 'Ширина, точность, комбо и ярость',
        ids: ['wide_base', 'safety_margin', 'sharp_eye', 'combo_master', 'blazing_fury', 'architect'],
    },
    {
        id: 'world',
        name: 'Стихии и опасности',
        icon: 'flame',
        accent: 'orange',
        desc: 'Ветер, шторм, сапёр и бомбы',
        ids: ['windbreaker', 'storm_lord', 'sapper', 'bomb_master'],
    },
    {
        id: 'luck',
        name: 'Удача и риск',
        icon: 'clover',
        accent: 'violet',
        desc: 'Редкие блоки, куш и сундуки',
        ids: ['fortune', 'lucky_dealer', 'high_roller', 'treasure_hunter'],
    },
];

export function loadPerks() {
    const raw = safeGetItem('towerPerks', []);
    return Array.isArray(raw) ? raw : [];
}

export function buyPerk(perkId) {
    const perk = PERK_NODES.find(item => item.id === perkId);
    if (!perk) return { ok: false, reason: 'unknown' };
    const owned = loadPerks();
    if (owned.includes(perkId)) return { ok: false, reason: 'owned' };
    if (perk.parent && !owned.includes(perk.parent)) return { ok: false, reason: 'locked' };
    const coins = Number(safeGetItem(STORAGE_KEYS_FOR_PERKS.COINS, 0)) || 0;
    if (coins < perk.cost) return { ok: false, reason: 'no_coins', cost: perk.cost };
    return { ok: true, perk, cost: perk.cost };
}

const STORAGE_KEYS_FOR_PERKS = { COINS: 'towerCoins' };

export const UPGRADES = [
    // ================= ЭКОНОМИКА =================
    {
        id: 'greed',
        name: 'Жадность',
        icon: 'coin',
        desc: '+8% к получаемым монетам за уровень',
        basePrice: 300,
        priceMult: 1.9,
        tier: 0,
        formatBonus: (lvl) => `+${lvl * 8}% монет`,
    },
    {
        id: 'experienced',
        name: 'Опытный',
        icon: 'star',
        desc: '+10% к получаемому опыту за уровень',
        basePrice: 280,
        priceMult: 1.85,
        tier: 1,
        requires: { id: 'greed', level: 1 },
        formatBonus: (lvl) => `+${lvl * 10}% XP`,
    },
    {
        id: 'merchant_guild',
        name: 'Гильдия купцов',
        icon: 'shop',
        desc: '+1 монета за каждое идеальное попадание за уровень',
        basePrice: 650,
        priceMult: 1.95,
        tier: 1,
        requires: { id: 'greed', level: 2 },
        formatBonus: (lvl) => `+${lvl} монет за идеал`,
    },
    {
        id: 'gold_vein',
        name: 'Золотая жила',
        icon: 'crown',
        desc: '+2 монеты за идеальный золотой блок и +10% шанс секретных',
        basePrice: 600,
        priceMult: 2.0,
        tier: 2,
        requires: { id: 'merchant_guild', level: 1 },
        formatBonus: (lvl) => `+${lvl * 2} · +${lvl * 10}%`,
    },

    // ================= КОНТРОЛЬ БАШНИ =================
    {
        id: 'wide_base',
        name: 'Широкая база',
        icon: 'building',
        desc: '+4% к стартовой ширине башни за уровень',
        basePrice: 450,
        priceMult: 1.95,
        tier: 0,
        formatBonus: (lvl) => `+${lvl * 4}% шир.`,
    },
    {
        id: 'safety_margin',
        name: 'Запас прочности',
        icon: 'heart',
        desc: '-12% к цене Второго шанса и +3 сек в «На время»',
        basePrice: 350,
        priceMult: 1.85,
        tier: 1,
        requires: { id: 'wide_base', level: 1 },
        formatBonus: (lvl) => `-${lvl * 12}% · +${lvl * 3}с`,
    },
    {
        id: 'sharp_eye',
        name: 'Зоркий глаз',
        icon: 'target',
        desc: '+6% к зоне идеального попадания за уровень',
        basePrice: 500,
        priceMult: 2.0,
        tier: 1,
        requires: { id: 'wide_base', level: 1 },
        formatBonus: (lvl) => `+${lvl * 6}% зона`,
    },
    {
        id: 'combo_master',
        name: 'Мастер комбо',
        icon: 'zap',
        desc: '+8% к очкам при серии x2 и выше',
        basePrice: 420,
        priceMult: 1.95,
        tier: 2,
        requires: { id: 'sharp_eye', level: 2 },
        formatBonus: (lvl) => `+${lvl * 8}% комбо`,
    },
    {
        id: 'blazing_fury',
        name: 'Пылающая ярость',
        icon: 'flame',
        desc: '+20% к очкам в Ярости (на 5 ур. +1 блок Ярости)',
        basePrice: 650,
        priceMult: 2.0,
        tier: 3,
        requires: { id: 'combo_master', level: 1 },
        formatBonus: (lvl) => lvl >= 5 ? '+100% · +1 бл.' : `+${lvl * 20}% очк.`,
    },
    {
        id: 'architect',
        name: 'Архитектор башни',
        icon: 'layers',
        desc: '+3% ко всем очкам за уровень',
        basePrice: 900,
        priceMult: 2.05,
        tier: 3,
        requires: { id: 'combo_master', level: 2 },
        formatBonus: (lvl) => `+${lvl * 3}% очков`,
    },

    // ================= СТИХИИ И ОПАСНОСТИ =================
    {
        id: 'windbreaker',
        name: 'Ветрозащита',
        icon: 'wind',
        desc: '-10% к силе ветра в режиме «Шторм»',
        basePrice: 320,
        priceMult: 1.85,
        tier: 0,
        formatBonus: (lvl) => `-${lvl * 10}% ветер`,
    },
    {
        id: 'storm_lord',
        name: 'Повелитель шторма',
        icon: 'waves',
        desc: '+8% к очкам в режиме «Шторм» за уровень',
        basePrice: 520,
        priceMult: 1.9,
        tier: 1,
        requires: { id: 'windbreaker', level: 2 },
        formatBonus: (lvl) => `+${lvl * 8}% очки шторма`,
    },
    {
        id: 'sapper',
        name: 'Сапёр',
        icon: 'bomb',
        desc: 'Шанс обезвредить бомбу при срезе (+15% за ур.)',
        basePrice: 550,
        priceMult: 1.95,
        tier: 0,
        formatBonus: (lvl) => `${lvl * 15}% блок`,
    },
    {
        id: 'bomb_master',
        name: 'Мастер-сапёр',
        icon: 'shield',
        desc: '+2 монеты за обезвреженную бомбу за уровень',
        basePrice: 560,
        priceMult: 1.9,
        tier: 1,
        requires: { id: 'sapper', level: 2 },
        formatBonus: (lvl) => `+${lvl * 2} монеты`,
    },

    // ================= УДАЧА И РИСК =================
    {
        id: 'fortune',
        name: 'Удача',
        icon: 'clover',
        desc: '+12% к шансу золотых и редких блоков',
        basePrice: 400,
        priceMult: 1.9,
        tier: 0,
        formatBonus: (lvl) => `+${lvl * 12}% удача`,
    },
    {
        id: 'lucky_dealer',
        name: 'Фартовый делец',
        icon: 'dice',
        desc: '+3% к шансу в «Рискнуть кушем» и +6% к контрактам',
        basePrice: 700,
        priceMult: 2.0,
        tier: 1,
        requires: { id: 'fortune', level: 1 },
        formatBonus: (lvl) => `+${lvl * 3}% · +${lvl * 6}%`,
    },
    {
        id: 'high_roller',
        name: 'Высокие ставки',
        icon: 'trophy',
        desc: '+10% к выигрышу «Рискнуть кушем» за уровень',
        basePrice: 750,
        priceMult: 2.0,
        tier: 2,
        requires: { id: 'lucky_dealer', level: 2 },
        formatBonus: (lvl) => `+${lvl * 10}% куш`,
    },
    {
        id: 'treasure_hunter',
        name: 'Кладоискатель',
        icon: 'chest',
        desc: '+10% к монетам и опыту из сундуков за уровень',
        basePrice: 700,
        priceMult: 1.95,
        tier: 1,
        requires: { id: 'fortune', level: 2 },
        formatBonus: (lvl) => `+${lvl * 10}% из сундуков`,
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

/**
 * Проверяет требования дерева для покупки следующего уровня.
 * Уже начатые апгрейды (ур. > 0) можно докачивать без проверки — так старые сейвы не блокируются.
 */
export function areUpgradeRequirementsMet(id) {
    const upgrade = UPGRADES.find(u => u.id === id);
    if (!upgrade) return { ok: false, missing: [] };
    if (getUpgradeLevel(id) > 0 || !upgrade.requires) return { ok: true, missing: [] };
    const reqs = Array.isArray(upgrade.requires) ? upgrade.requires : [upgrade.requires];
    const missing = reqs
        .filter(req => getUpgradeLevel(req.id) < (req.level || 1))
        .map(req => {
            const parent = UPGRADES.find(u => u.id === req.id);
            return { id: req.id, level: req.level || 1, name: parent?.name || req.id };
        });
    return { ok: missing.length === 0, missing };
}

export function buyUpgrade(id, currentCoins) {
    const upgrade = UPGRADES.find(u => u.id === id);
    if (!upgrade) return { success: false, reason: 'unknown' };

    const lvl = getUpgradeLevel(id);
    if (lvl >= MAX_UPGRADE_LEVEL) return { success: false, reason: 'max' };

    const req = areUpgradeRequirementsMet(id);
    if (!req.ok) return { success: false, reason: 'requires', missing: req.missing };

    const price = getUpgradePrice(upgrade);
    if (currentCoins < price) return { success: false, reason: 'no_coins', price };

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

    // Новые узлы дерева
    const merchantGuild = getUpgradeLevel('merchant_guild');
    const architect = getUpgradeLevel('architect');
    const stormLord = getUpgradeLevel('storm_lord');
    const bombMaster = getUpgradeLevel('bomb_master');
    const highRoller = getUpgradeLevel('high_roller');
    const treasureHunter = getUpgradeLevel('treasure_hunter');

    const perks = loadPerks();
    const steadyHand = perks.includes('steady_hand') ? 0.04 : 0;
    const secondWind = perks.includes('second_wind') ? 0.20 : 0;
    const merchant = perks.includes('merchant') ? 0.12 : 0;
    const momentum = perks.includes('momentum') ? 0.10 : 0;
    const fortuneSign = perks.includes('fortune_sign') ? 0.08 : 0;

    return {
        coinMult: greed * 0.08 + merchant,
        xpMult: exp * 0.10,
        baseSizeMult: wide * 0.04,
        secondChanceDiscount: Math.min(0.60, safety * 0.12 + secondWind),
        extraTime: safety * 3,
        perfectMult: eye * 0.06 + steadyHand,
        comboScoreMult: combo * 0.08 + momentum,
        luckMult: luck * 0.12,
        secretLuckBonus: vein * 0.10 + fortuneSign,
        windResist: Math.min(0.50, wind * 0.10),

        bombDefuseChance: Math.min(0.75, sapper * 0.15),
        furyScoreBonus: fury * 0.20,
        furyExtraBlocks: fury >= MAX_UPGRADE_LEVEL ? 1 : 0,
        goldenExtraCoins: vein * 2,
        gambleWinBonus: Math.min(0.15, dealer * 0.03),
        contractRewardMult: dealer * 0.06,

        // Бонусы новых апгрейдов
        perfectCoinBonus: merchantGuild * 1,
        scoreMult: architect * 0.03,
        stormScoreBonus: stormLord * 0.08,
        bombDefuseBonus: bombMaster * 2,
        gambleRewardMult: highRoller * 0.10,
        chestRewardMult: treasureHunter * 0.10,
    };
}

export function getUpgradesProgress() {
    const total = UPGRADES.length * MAX_UPGRADE_LEVEL;
    const current = UPGRADES.reduce((sum, u) => sum + getUpgradeLevel(u.id), 0);
    return { current, total };
}

export function getUpgradeBranchProgress(branchId) {
    const branch = UPGRADE_BRANCHES.find(b => b.id === branchId);
    if (!branch) return { current: 0, total: 0, maxed: 0, count: 0 };
    const total = branch.ids.length * MAX_UPGRADE_LEVEL;
    const current = branch.ids.reduce((sum, id) => sum + getUpgradeLevel(id), 0);
    const maxed = branch.ids.filter(id => getUpgradeLevel(id) >= MAX_UPGRADE_LEVEL).length;
    return { current, total, maxed, count: branch.ids.length };
}
