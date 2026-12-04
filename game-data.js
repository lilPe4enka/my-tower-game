// game-data.js — скины, редкости, биомы неба, сезоны, испытания дня, бусты и квесты

export const BASE_COLORS = ['#FF6B9D', '#FF8E53', '#FFD93D', '#6BCB77', '#4D96FF', '#9B5DE5'];

export const BIOME_COLORS = [
    '#FFE5EC', // 0–9: Утреннее небо
    '#E0F7FA', // 10–19: Облака
    '#FFE0B2', // 20–29: Золотой закат
    '#D1C4E9', // 30–39: Сумерки
    '#1A237E', // 40–49: Ночное небо
    '#0D0628', // 50+: Глубокий космос
];

export const SKIN_RARITIES = {
    common:    { label: 'Обычный',     order: 1 },
    rare:      { label: 'Редкий',      order: 2 },
    epic:      { label: 'Эпический',   order: 3 },
    legendary: { label: 'Легендарный', order: 4 },
};

export const SKINS = {
    // ================= ОБЫЧНЫЕ (0 – 900) =================
    default: {
        name: 'Классика',
        rarity: 'common',
        price: 0,
        pattern: 'none',
        colors: ['#FF6B9D', '#FF8E53', '#FFD93D', '#6BCB77', '#4D96FF'],
    },
    pastel_mint: {
        name: 'Мятный крем',
        rarity: 'common',
        price: 350,
        pattern: 'none',
        colors: ['#A8E6CF', '#DCEDC1', '#F7E1D7', '#DEDBD2', '#B5EAD7'],
    },
    terracotta: {
        name: 'Терракота',
        rarity: 'common',
        price: 550,
        pattern: 'none',
        colors: ['#E07A5F', '#F2CC8F', '#81B29A', '#F4F1DE', '#C96A4B'],
    },
    graphite: {
        name: 'Графит',
        rarity: 'common',
        price: 750,
        pattern: 'none',
        colors: ['#334155', '#475569', '#64748B', '#94A3B8', '#1E293B'],
    },
    sunset: {
        name: 'Закат',
        rarity: 'common',
        price: 900,
        pattern: 'none',
        effect: 'fire',
        colors: ['#FF512F', '#F09819', '#FF7B54', '#FFB26B', '#D9480F'],
        modifiers: { coinMult: 1.03 },
    },

    // ================= РЕДКИЕ (1 500 – 7 800, отсортированы по цене) =================
    dots: {
        name: 'Горошек',
        rarity: 'rare',
        price: 1500,
        pattern: 'dots',
        colors: ['#FF4D6D', '#FF8FA3', '#FFE5EC', '#C9184A', '#800F2F'],
        modifiers: { coinMult: 1.04, xpMult: 1.01 },
    },
    stripes: {
        name: 'Полосы',
        rarity: 'rare',
        price: 2200,
        pattern: 'stripes',
        colors: ['#2563EB', '#38BDF8', '#A5F3FC', '#1D4ED8', '#1E3A8A'],
        modifiers: { coinMult: 1.04, xpMult: 1.03 },
    },
    bamboo: {
        name: 'Бамбук',
        rarity: 'rare',
        price: 2800,
        pattern: 'bamboo',
        colors: ['#22C55E', '#86EFAC', '#DCFCE7', '#15803D', '#14532D'],
        modifiers: { coinMult: 1.05, scoreMult: 1.02, xpMult: 1.03 },
    },
    bricks: {
        name: 'Кирпич',
        rarity: 'rare',
        price: 3200,
        pattern: 'bricks',
        colors: ['#B91C1C', '#EA580C', '#FDBA74', '#7F1D1D', '#9A3412'],
        modifiers: { coinMult: 1.05, scoreMult: 1.04, xpMult: 1.03 },
    },
    honeycomb: {
        name: 'Медовые соты',
        rarity: 'rare',
        price: 3800,
        pattern: 'hex',
        colors: ['#F59E0B', '#FCD34D', '#FEF3C7', '#D97706', '#92400E'],
        modifiers: { coinMult: 1.07, scoreMult: 1.04, xpMult: 1.04 },
    },
    waves: {
        name: 'Прибой',
        rarity: 'rare',
        price: 4200,
        pattern: 'waves',
        colors: ['#0284C7', '#2DD4BF', '#99F6E4', '#0369A1', '#115E59'],
        modifiers: { coinMult: 1.07, scoreMult: 1.05, xpMult: 1.05 },
    },
    grid: {
        name: 'Пиксель',
        rarity: 'rare',
        price: 5000,
        pattern: 'grid',
        colors: ['#10B981', '#A3E635', '#ECFCCB', '#047857', '#3F6212'],
        modifiers: { coinMult: 1.08, scoreMult: 1.06, xpMult: 1.06 },
    },
    blueprint: {
        name: 'Чертёж',
        rarity: 'rare',
        price: 5500,
        pattern: 'blueprint',
        colors: ['#1D4ED8', '#60A5FA', '#E0E7FF', '#3730A3', '#1E1B4B'],
        modifiers: { coinMult: 1.09, scoreMult: 1.08, xpMult: 1.06, speedMult: 0.97 },
    },
    frost: {
        name: 'Иней',
        rarity: 'rare',
        price: 6000,
        pattern: 'frost',
        effect: 'ice',
        colors: ['#BAE6FD', '#7DD3FC', '#F0F9FF', '#38BDF8', '#0EA5E9'],
        modifiers: { coinMult: 1.10, scoreMult: 1.08, xpMult: 1.08, speedMult: 0.96 },
    },
    // +5 новых редких скинов (6400 – 7800)
    terrace_moss: {
        name: 'Моховой уступ',
        rarity: 'rare',
        price: 6400,
        pattern: 'bamboo',
        colors: ['#4D7C0F', '#84CC16', '#D9F99D', '#365314', '#65A30D'],
        modifiers: { coinMult: 1.11, scoreMult: 1.09, xpMult: 1.08, speedMult: 0.96 },
    },
    sand_dune: {
        name: 'Песчаная дюна',
        rarity: 'rare',
        price: 6800,
        pattern: 'waves',
        colors: ['#D97706', '#FBBF24', '#FEF08A', '#B45309', '#78350F'],
        modifiers: { coinMult: 1.12, scoreMult: 1.10, xpMult: 1.09, speedMult: 0.95 },
    },
    cobalt_weave: {
        name: 'Кобальтовая сеть',
        rarity: 'rare',
        price: 7100,
        pattern: 'grid',
        colors: ['#4F46E5', '#818CF8', '#E0E7FF', '#312E81', '#6366F1'],
        modifiers: { coinMult: 1.13, scoreMult: 1.11, xpMult: 1.10, speedMult: 0.95 },
    },
    crimson_tile: {
        name: 'Карминовый кафель',
        rarity: 'rare',
        price: 7450,
        pattern: 'bricks',
        colors: ['#E11D48', '#FB7185', '#FFE4E6', '#9F1239', '#BE123C'],
        modifiers: { coinMult: 1.14, scoreMult: 1.12, xpMult: 1.11, speedMult: 0.94 },
    },
    glacier_shard: {
        name: 'Ледниковый осколок',
        rarity: 'rare',
        price: 7800,
        pattern: 'frost',
        effect: 'ice',
        colors: ['#06B6D4', '#67E8F9', '#ECFEFF', '#0E7490', '#164E63'],
        modifiers: { coinMult: 1.15, scoreMult: 1.13, xpMult: 1.12, speedMult: 0.94 },
    },

    // ================= ЭПИЧЕСКИЕ (8 500 – 26 000, отсортированы по цене) =================
    emerald: {
        name: 'Изумруд',
        rarity: 'epic',
        price: 8500,
        pattern: 'gem',
        effect: 'ice',
        colors: ['#059669', '#34D399', '#A7F3D0', '#065F46', '#10B981'],
        modifiers: { coinMult: 1.18, scoreMult: 1.14, xpMult: 1.14, speedMult: 0.94 },
    },
    synthwave: {
        name: 'Синтвейв',
        rarity: 'epic',
        price: 9800,
        pattern: 'synth',
        effect: 'neon',
        colors: ['#EC4899', '#8B5CF6', '#22D3EE', '#A21CAF', '#312E81'],
        modifiers: { coinMult: 1.20, scoreMult: 1.16, xpMult: 1.15, speedMult: 0.93 },
    },
    magma: {
        name: 'Магма',
        rarity: 'epic',
        price: 11200,
        pattern: 'magma',
        effect: 'fire',
        colors: ['#450A0A', '#DC2626', '#F97316', '#FACC15', '#7F1D1D'],
        modifiers: { coinMult: 1.21, scoreMult: 1.19, xpMult: 1.16, speedMult: 0.93 },
    },
    toxic_bio: {
        name: 'Биохазард',
        rarity: 'epic',
        price: 12600,
        pattern: 'bio',
        effect: 'neon',
        colors: ['#14532D', '#65A30D', '#BEF264', '#0D9488', '#1E293B'],
        modifiers: { coinMult: 1.23, scoreMult: 1.20, xpMult: 1.19, speedMult: 0.92 },
    },
    cyberpunk: {
        name: 'Киберпанк',
        rarity: 'epic',
        price: 14000,
        pattern: 'circuit',
        effect: 'neon',
        colors: ['#F43F5E', '#A855F7', '#38BDF8', '#FACC15', '#1E1B4B'],
        modifiers: { coinMult: 1.25, scoreMult: 1.22, xpMult: 1.20, speedMult: 0.92 },
    },
    sakura_gold: {
        name: 'Сакура и золото',
        rarity: 'epic',
        price: 15500,
        pattern: 'sakura',
        effect: 'stars',
        colors: ['#FDA4AF', '#F472B6', '#FBBF24', '#FCE7F3', '#BE185D'],
        modifiers: { coinMult: 1.27, scoreMult: 1.24, xpMult: 1.22, speedMult: 0.91 },
    },
    galaxy: {
        name: 'Галактика',
        rarity: 'epic',
        price: 17000,
        pattern: 'stars',
        effect: 'stars',
        colors: ['#1E1B4B', '#4C1D95', '#7C3AED', '#C084FC', '#38BDF8'],
        modifiers: { coinMult: 1.29, scoreMult: 1.26, xpMult: 1.25, speedMult: 0.91 },
    },
    obsidian_rune: {
        name: 'Обсидиан',
        rarity: 'epic',
        price: 18500,
        pattern: 'runes',
        effect: 'holographic',
        colors: ['#0F172A', '#312E81', '#7E22CE', '#E879F9', '#38BDF8'],
        modifiers: { coinMult: 1.31, scoreMult: 1.28, xpMult: 1.27, speedMult: 0.90 },
    },
    radiance: {
        name: 'Сияние',
        rarity: 'epic',
        price: 20000,
        pattern: 'holo',
        effect: 'holographic',
        colors: ['#2DD4BF', '#60A5FA', '#C084FC', '#F472B6', '#FDE047'],
        modifiers: { coinMult: 1.33, scoreMult: 1.30, xpMult: 1.29, speedMult: 0.90 },
    },
    plasma_core: {
        name: 'Плазма',
        rarity: 'epic',
        price: 21500,
        pattern: 'plasma',
        effect: 'holographic',
        colors: ['#06B6D4', '#3B82F6', '#A855F7', '#EC4899', '#F59E0B'],
        modifiers: { coinMult: 1.35, scoreMult: 1.32, xpMult: 1.31, speedMult: 0.89 },
    },
    // +5 новых эпических скинов (22 500 – 26 500)
    solar_flare: {
        name: 'Солнечная вспышка',
        rarity: 'epic',
        price: 22500,
        pattern: 'magma',
        effect: 'fire',
        colors: ['#78350F', '#F59E0B', '#FDE047', '#FB7185', '#FFFBEB'],
        modifiers: { coinMult: 1.36, scoreMult: 1.34, xpMult: 1.32, speedMult: 0.89 },
    },
    quantum_grid: {
        name: 'Квантовая решётка',
        rarity: 'epic',
        price: 23500,
        pattern: 'circuit',
        effect: 'neon',
        colors: ['#0F766E', '#14B8A6', '#22D3EE', '#A78BFA', '#F0FDFA'],
        modifiers: { coinMult: 1.37, scoreMult: 1.35, xpMult: 1.34, speedMult: 0.88 },
    },
    velvet_nebula: {
        name: 'Бархатная туманность',
        rarity: 'epic',
        price: 24500,
        pattern: 'stars',
        effect: 'stars',
        colors: ['#1E1035', '#6D28D9', '#DB2777', '#F472B6', '#FDE68A'],
        modifiers: { coinMult: 1.38, scoreMult: 1.37, xpMult: 1.35, speedMult: 0.88 },
    },
    prism_shard: {
        name: 'Призматический кристалл',
        rarity: 'epic',
        price: 25500,
        pattern: 'gem',
        effect: 'holographic',
        colors: ['#0284C7', '#34D399', '#FBBF24', '#F43F5E', '#A855F7'],
        modifiers: { coinMult: 1.40, scoreMult: 1.38, xpMult: 1.37, speedMult: 0.87 },
    },
    hyper_pulse: {
        name: 'Гипер-импульс',
        rarity: 'epic',
        price: 26500,
        pattern: 'plasma',
        effect: 'neon',
        colors: ['#1D4ED8', '#06B6D4', '#10B981', '#EAB308', '#F43F5E'],
        modifiers: { coinMult: 1.41, scoreMult: 1.40, xpMult: 1.38, speedMult: 0.87 },
    },

    // ================= ЛЕГЕНДАРНЫЕ (9 обликов: 5 за 40k+, 2 из Колеса 2%, 2 особых/трофейных) =================
    // Покупаемые в магазине (от 40 000 монет — строго лучше любого эпика)
    titan_forge: {
        name: 'Кузня титанов',
        rarity: 'legendary',
        price: 40000,
        pattern: 'runes',
        effect: 'fire',
        colors: ['#431407', '#C2410C', '#F59E0B', '#FDE047', '#38BDF8'],
        modifiers: { coinMult: 1.48, scoreMult: 1.45, xpMult: 1.44, speedMult: 0.86 },
    },
    aether_crown: {
        name: 'Эфирная корона',
        rarity: 'legendary',
        price: 55000,
        pattern: 'holo',
        effect: 'holographic',
        colors: ['#1E1B4B', '#38BDF8', '#C084FC', '#FBBF24', '#FFFFFF'],
        modifiers: { coinMult: 1.54, scoreMult: 1.50, xpMult: 1.49, speedMult: 0.85 },
    },
    nebula_sovereign: {
        name: 'Владыка туманностей',
        rarity: 'legendary',
        price: 75000,
        pattern: 'stars',
        effect: 'stars',
        colors: ['#090D16', '#581C87', '#EC4899', '#22D3EE', '#FDE047'],
        modifiers: { coinMult: 1.60, scoreMult: 1.56, xpMult: 1.55, speedMult: 0.84 },
    },
    solaris_prime: {
        name: 'Солярис Прайм',
        rarity: 'legendary',
        price: 100000,
        pattern: 'plasma',
        effect: 'fire',
        colors: ['#7C2D12', '#EA580C', '#FBBF24', '#FEF08A', '#FFFFFF'],
        modifiers: { coinMult: 1.68, scoreMult: 1.64, xpMult: 1.62, speedMult: 0.83 },
    },
    omnis_core: {
        name: 'Ядро Омнис',
        rarity: 'legendary',
        price: 130000,
        pattern: 'gem',
        effect: 'holographic',
        colors: ['#0F172A', '#06B6D4', '#8B5CF6', '#F43F5E', '#FDE047'],
        modifiers: { coinMult: 1.78, scoreMult: 1.72, xpMult: 1.70, speedMult: 0.82 },
    },

    // Из Колеса удачи (2% шанс — мощные бусты)
    midas: {
        name: 'Король Мидас',
        rarity: 'legendary',
        price: 0,
        wheelOnly: true,
        pattern: 'royal',
        effect: 'holographic',
        colors: ['#FFFBEB', '#FDE68A', '#FBBF24', '#D97706', '#78350F'],
        modifiers: { coinMult: 1.85, scoreMult: 1.55, xpMult: 1.50, speedMult: 0.84 },
    },
    phoenix: {
        name: 'Феникс',
        rarity: 'legendary',
        price: 0,
        wheelOnly: true,
        pattern: 'phoenix',
        effect: 'fire',
        colors: ['#FEF08A', '#F97316', '#EF4444', '#991B1B', '#31102F'],
        modifiers: { coinMult: 1.62, scoreMult: 1.82, xpMult: 1.72, speedMult: 0.83 },
    },

    // Особые / трофейные легендарки
    first_wipe_leg: {
        name: 'Первый вайп',
        rarity: 'legendary',
        price: 0,
        exclusiveOnly: true,
        notBuyable: true,
        pattern: 'first_wipe',
        effect: 'holographic',
        colors: ['#1A0933', '#2D1458', '#FFD700', '#00F5D4', '#FF2A85'],
        modifiers: { coinMult: 1.52, scoreMult: 1.48, xpMult: 1.50, speedMult: 0.85 },
    },
    legend: {
        name: 'Легенда',
        rarity: 'legendary',
        price: 0,
        notBuyable: true,
        pattern: 'royal',
        effect: 'holographic',
        colors: ['#FDE047', '#F43F5E', '#22D3EE', '#A855F7', '#FFFFFF'],
        modifiers: { coinMult: 1.90, scoreMult: 1.85, xpMult: 1.85, speedMult: 0.82 },
    },
};

export const SEASONS = [
    { name: 'Зима',  icon: 'snowflake', months: [12, 1, 2],  coinMult: 1.1, xpMult: 1.15 },
    { name: 'Весна', icon: 'flower',    months: [3, 4, 5],   coinMult: 1.15, xpMult: 1.1 },
    { name: 'Лето',  icon: 'sun',       months: [6, 7, 8],   coinMult: 1.2, xpMult: 1.1 },
    { name: 'Осень', icon: 'leaf',      months: [9, 10, 11], coinMult: 1.1, xpMult: 1.2 },
];

export const DAILY_CHALLENGES = [
    {
        name: 'Золотая лихорадка',
        desc: 'x2 монет за забег, но скорость выше на 20%',
        icon: 'coin',
        modifiers: { coinMult: 2, speedMult: 1.2 },
    },
    {
        name: 'Турбо-стройка',
        desc: 'Ускорение x1.5, зато x2 опыта и +50% очков',
        icon: 'zap',
        modifiers: { accelMult: 1.5, xpMult: 2, scoreMult: 1.5 },
    },
    {
        name: 'Узкая башня',
        desc: 'Стартовый блок уже, но x2 монет и x1.5 очков',
        icon: 'tower',
        modifiers: { baseSize: 3.1, coinMult: 2, scoreMult: 1.5 },
    },
    {
        name: 'Спринт 45 секунд',
        desc: 'Успей набрать максимум за 45 сек (x2 опыта)',
        icon: 'clock',
        modifiers: { timeLimit: 45, xpMult: 2, coinMult: 1.5 },
    },
    {
        name: 'Сапёрский день',
        desc: 'Без бомб и x1.5 монет, но нет режима Ярости',
        icon: 'shield',
        modifiers: { noBombs: true, noFury: true, coinMult: 1.5 },
    },
    {
        name: 'Ювелирный расчёт',
        desc: 'Строгая зона идеала, но x2.5 очков и x2 монет',
        icon: 'gem',
        modifiers: { tightThreshold: 0.11, scoreMult: 2.5, coinMult: 2 },
    },
];

export const POWERUP_DEFS = {
    foundation: {
        name: 'Фундамент',
        desc: '+35% к стартовой ширине башни',
        icon: 'building',
        price: 60,
    },
    focus: {
        name: 'Фокус',
        desc: 'Расширяет зону идеального попадания',
        icon: 'target',
        price: 80,
    },
    multiplier: {
        name: 'x2 Монеты',
        desc: 'Удваивает все монеты за забег',
        icon: 'coin',
        price: 100,
    },
    luck: {
        name: 'Удача',
        desc: 'x2 редких и золотых блоков, без бомб',
        icon: 'clover',
        price: 90,
    },
};

export const QUESTS_POOL = [
    { type: 'perfect',       text: 'Идеалов',           target: 5,  reward: 25 },
    { type: 'perfect',       text: 'Идеалов',           target: 12, reward: 50 },
    { type: 'combo',         text: 'Серия комбо',       target: 4,  reward: 35 },
    { type: 'combo',         text: 'Серия комбо',       target: 7,  reward: 65 },
    { type: 'stack',         text: 'Этажей за игру',    target: 20, reward: 35 },
    { type: 'stack',         text: 'Этажей за игру',    target: 40, reward: 70 },
    { type: 'score_run',     text: 'Очков за забег',    target: 35, reward: 40 },
    { type: 'games',         text: 'Сыграй игр',        target: 3,  reward: 30 },
    { type: 'fury',          text: 'Активируй Ярость',  target: 1,  reward: 40 },
    { type: 'golden',        text: 'Золотых идеалов',   target: 2,  reward: 45 },
    { type: 'bomb',          text: 'Бомб идеально',     target: 1,  reward: 50 },
    { type: 'cut',           text: 'Срезов блока',      target: 8,  reward: 25 },
    { type: 'clean_score',   text: 'Очков без бустов',  target: 25, reward: 45 },
    { type: 'time_game',     text: 'Игр «На время»',    target: 1,  reward: 35 },
    { type: 'storm_score',   text: 'Очков в «Шторме»',  target: 20, reward: 50 },
    { type: 'mirror_score',  text: 'Очков в «Зеркале»', target: 20, reward: 50 },
    { type: 'antigrav_rot',  text: 'Поворотов камеры',  target: 1,  reward: 45 },
    { type: 'powerup_use',   text: 'Используй буст',    target: 1,  reward: 30 },
    { type: 'contract_win',  text: 'Выполни контракт',  target: 1,  reward: 60 },
    { type: 'perfect_start', text: 'Идеалов со старта', target: 4,  reward: 45 },
    { type: 'width_grow',    text: 'Расширь башню',     target: 1,  reward: 40 },
];

export function getHeightComparison(meters) {
    if (meters < 10) return 'Как коттедж';
    if (meters < 20) return 'Как 5-этажка';
    if (meters < 35) return 'Как Статуя Свободы';
    if (meters < 55) return 'Как Пизанская башня';
    if (meters < 80) return 'Как Биг-Бен';
    if (meters < 110) return 'Как небоскрёб';
    if (meters < 160) return 'Как Эйфелева башня';
    return 'Выше облаков и космоса';
}
