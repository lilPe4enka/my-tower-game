// titles.js — система титулов игрока и расчёт глубокой статистики профиля

import { safeGetItem, safeSetItem } from './utils.js?v=43';

export const TITLE_STORAGE_KEY = 'towerEquippedTitle';

export const TITLES = [
    {
        id: 'builder',
        name: 'Строитель',
        icon: 'tower',
        rarity: 'common',
        desc: 'Стартовый титул',
        check: () => true,
    },
    {
        id: 'jeweler',
        name: 'Ювелир',
        icon: 'gem',
        rarity: 'rare',
        desc: 'Точность ≥ 60% (минимум 100 блоков) или 200 идеалов',
        check: ({ stats }) => {
            const total = stats.totalBlocks || 0;
            const perf = stats.totalPerfect || 0;
            return perf >= 200 || (total >= 100 && (perf / total) >= 0.6);
        },
    },
    {
        id: 'metronome',
        name: 'Метроном',
        icon: 'zap',
        rarity: 'rare',
        desc: 'Достигни комбо x15 подряд',
        check: ({ stats }) => (stats.maxCombo || 0) >= 15,
    },
    {
        id: 'gambler',
        name: 'Лудоман',
        icon: 'dice',
        rarity: 'rare',
        desc: 'Выиграй 5 раз в «Рискнуть кушем»',
        check: ({ stats }) => (stats.gambleWins || 0) >= 5,
    },
    {
        id: 'duelist',
        name: 'Дуэлянт',
        icon: 'swords',
        rarity: 'epic',
        desc: 'Победи в 3 дуэлях по ссылке',
        check: ({ stats }) => (stats.duelsWon || 0) >= 3,
    },
    {
        id: 'mercenary',
        name: 'Наёмник',
        icon: 'scroll',
        rarity: 'epic',
        desc: 'Выполни 5 контрактов',
        check: ({ stats }) => (stats.contractsWon || 0) >= 5,
    },
    {
        id: 'berserk',
        name: 'Берсерк',
        icon: 'flame',
        rarity: 'epic',
        desc: 'Активируй режим Ярости 10 раз',
        check: ({ stats }) => (stats.totalFury || 0) >= 10,
    },
    {
        id: 'cosmonaut',
        name: 'Космонавт',
        icon: 'rocket',
        rarity: 'epic',
        desc: 'Построй суммарно 1 км башен или 100 этажей за раз',
        check: ({ stats }) => (stats.totalBlocks || 0) >= 1000 || (stats.maxScore || 0) >= 100,
    },
    {
        id: 'tycoon',
        name: 'Магнат',
        icon: 'coin',
        rarity: 'epic',
        desc: 'Накопи 3000 монет или открой 12 обликов',
        check: ({ coins, unlockedSkins }) => (coins || 0) >= 3000 || (unlockedSkins?.length || 0) >= 12,
    },
    {
        id: 'sky_architect',
        name: 'Архитектор неба',
        icon: 'building',
        rarity: 'legendary',
        desc: 'Построй суммарно 5 км башен',
        check: ({ stats }) => (stats.totalBlocks || 0) >= 5000,
    },
    {
        id: 'ascended',
        name: 'Вознесённый',
        icon: 'star',
        rarity: 'legendary',
        desc: 'Выполни хотя бы 1 Престиж',
        check: ({ prestigeCount }) => (prestigeCount || 0) >= 1,
    },
    {
        id: 'first_wipe_keeper',
        name: 'Хранитель Вайпа',
        icon: 'crown',
        rarity: 'legendary',
        desc: 'Обладатель эксклюзивного облика «Первый вайп»',
        check: ({ unlockedSkins }) => Array.isArray(unlockedSkins) && unlockedSkins.includes('first_wipe_leg'),
    },
];

export function getEquippedTitleId() {
    const saved = safeGetItem(TITLE_STORAGE_KEY, 'builder');
    return typeof saved === 'string' && TITLES.some(t => t.id === saved) ? saved : 'builder';
}

export function setEquippedTitleId(id) {
    if (!TITLES.some(t => t.id === id)) return;
    safeSetItem(TITLE_STORAGE_KEY, id);
}

export function getUnlockedTitles(ctx) {
    return TITLES.filter(t => {
        try { return Boolean(t.check(ctx)); }
        catch (e) { return false; }
    });
}

export function getEquippedTitle(ctx) {
    const unlocked = getUnlockedTitles(ctx);
    const id = getEquippedTitleId();
    return unlocked.find(t => t.id === id) || TITLES[0];
}

export function computeAccuracy(stats) {
    const total = Math.max(stats?.totalBlocks || 0, stats?.totalPerfect || 0);
    if (total <= 0) return 0;
    return Math.min(100, Math.round(((stats.totalPerfect || 0) / total) * 100));
}

export function formatTotalHeight(meters) {
    const m = Math.max(0, Math.floor(meters || 0));
    if (m >= 1000) return `${(m / 1000).toFixed(2)} км`;
    return `${m} м`;
}

export function getCumulativeHeightComparison(meters) {
    const m = Math.max(0, Math.floor(meters || 0));
    if (m < 50) return 'Начало стройки';
    if (m < 324) return 'Выше многоэтажки';
    if (m < 828) return `Как ${(m / 324).toFixed(1)} Эйфелевых башни`;
    if (m < 3000) return `Как ${(m / 828).toFixed(1)} Бурдж-Халифы`;
    if (m < 8848) return 'Выше горных вершин';
    if (m < 20000) return `Как ${(m / 8848).toFixed(1)} Эвереста`;
    if (m < 100000) return 'Стратосфера пробита';
    return 'Космическая станция';
}
