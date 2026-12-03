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
    // ================= ОБЫЧНЫЕ =================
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
        colors: ['#A8E6CF', '#DCEDC1', '#FFD3B6', '#FFAAA5', '#B5EAD7'],
    },
    terracotta: {
        name: 'Терракота',
        rarity: 'common',
        price: 550,
        pattern: 'none',
        colors: ['#E07A5F', '#F2CC8F', '#81B29A', '#F4F1DE', '#D4A373'],
    },
    graphite: {
        name: 'Графит',
        rarity: 'common',
        price: 750,
        pattern: 'none',
        colors: ['#4A4E69', '#6C757D', '#9A8C98', '#ADB5BD', '#343A40'],
    },
    sunset: {
        name: 'Закат',
        rarity: 'common',
        price: 900,
        pattern: 'none',
        effect: 'fire',
        colors: ['#FF512F', '#F09819', '#FF6B6B', '#FFA07A', '#FF8C42'],
        modifiers: { coinMult: 1.03 },
    },

    // ================= РЕДКИЕ (от 1500) =================
    dots: {
        name: 'Горошек',
        rarity: 'rare',
        price: 1500,
        pattern: 'dots',
        colors: ['#FF4D6D', '#FF758F', '#FF8FA3', '#C9184A', '#A4133C'],
        modifiers: { coinMult: 1.04 },
    },
    stripes: {
        name: 'Полосы',
        rarity: 'rare',
        price: 2200,
        pattern: 'stripes',
        colors: ['#3A86FF', '#4CC9F0', '#4895EF', '#4361EE', '#3F37C9'],
        modifiers: { xpMult: 1.05 },
    },
    bamboo: {
        name: 'Бамбук',
        rarity: 'rare',
        price: 2800,
        pattern: 'bamboo',
        colors: ['#52B788', '#74C69D', '#95D5B2', '#40916C', '#2D6A4F'],
        modifiers: { xpMult: 1.06, coinMult: 1.04 },
    },
    bricks: {
        name: 'Кирпич',
        rarity: 'rare',
        price: 3200,
        pattern: 'bricks',
        colors: ['#8D5524', '#A0522D', '#B5651D', '#6F4E37', '#C68642'],
        modifiers: { scoreMult: 1.05 },
    },
    honeycomb: {
        name: 'Медовые соты',
        rarity: 'rare',
        price: 3800,
        pattern: 'hex',
        colors: ['#FFB703', '#FB8500', '#FFD166', '#F4A261', '#E9C46A'],
        modifiers: { coinMult: 1.08, scoreMult: 1.04 },
    },
    waves: {
        name: 'Прибой',
        rarity: 'rare',
        price: 4200,
        pattern: 'waves',
        colors: ['#0077B6', '#0096C7', '#00B4D8', '#48CAE4', '#023E8A'],
        modifiers: { coinMult: 1.06, xpMult: 1.04 },
    },
    grid: {
        name: 'Пиксель',
        rarity: 'rare',
        price: 5000,
        pattern: 'grid',
        colors: ['#00C853', '#69F0AE', '#00E676', '#2E7D32', '#43A047'],
        modifiers: { coinMult: 1.04, scoreMult: 1.06 },
    },
    blueprint: {
        name: 'Чертёж',
        rarity: 'rare',
        price: 5500,
        pattern: 'blueprint',
        colors: ['#023E8A', '#0077B6', '#0096C7', '#00B4D8', '#48CAE4'],
        modifiers: { scoreMult: 1.08, speedMult: 0.96 },
    },
    frost: {
        name: 'Иней',
        rarity: 'rare',
        price: 6000,
        pattern: 'frost',
        effect: 'ice',
        colors: ['#E0FBFC', '#98C1D9', '#8ECAE6', '#219EBC', '#CAF0F8'],
        modifiers: { xpMult: 1.08, speedMult: 0.95 },
    },

    // ================= ЭПИЧЕСКИЕ (от 8000) =================
    emerald: {
        name: 'Изумруд',
        rarity: 'epic',
        price: 8000,
        pattern: 'gem',
        effect: 'ice',
        colors: ['#006D77', '#009688', '#2EC4B6', '#1B9AAA', '#004B50'],
        modifiers: { coinMult: 1.18, xpMult: 1.10 },
    },
    synthwave: {
        name: 'Синтвейв',
        rarity: 'epic',
        price: 8800,
        pattern: 'synth',
        effect: 'neon',
        colors: ['#FF007F', '#7928CA', '#00F0FF', '#FF4D6D', '#3A0CA3'],
        modifiers: { coinMult: 1.16, scoreMult: 1.14 },
    },
    magma: {
        name: 'Магма',
        rarity: 'epic',
        price: 9500,
        pattern: 'magma',
        effect: 'fire',
        colors: ['#370617', '#6A040F', '#D00000', '#E85D04', '#FAA307'],
        modifiers: { coinMult: 1.10, scoreMult: 1.20 },
    },
    toxic_bio: {
        name: 'Биохазард',
        rarity: 'epic',
        price: 10500,
        pattern: 'bio',
        effect: 'neon',
        colors: ['#39FF14', '#00B894', '#1E272E', '#7BED9F', '#2ED573'],
        modifiers: { coinMult: 1.14, xpMult: 1.22 },
    },
    cyberpunk: {
        name: 'Киберпанк',
        rarity: 'epic',
        price: 11200,
        pattern: 'circuit',
        effect: 'neon',
        colors: ['#FF007F', '#9D4EDD', '#3A0CA3', '#4361EE', '#4CC9F0'],
        modifiers: { coinMult: 1.22, xpMult: 1.15 },
    },
    sakura_gold: {
        name: 'Сакура и золото',
        rarity: 'epic',
        price: 12000,
        pattern: 'sakura',
        effect: 'stars',
        colors: ['#FFB7C5', '#FF8FAB', '#FFD700', '#FFC2D1', '#FB6F92'],
        modifiers: { coinMult: 1.24, xpMult: 1.16 },
    },
    galaxy: {
        name: 'Галактика',
        rarity: 'epic',
        price: 13000,
        pattern: 'stars',
        effect: 'stars',
        colors: ['#10002B', '#240046', '#3C096C', '#7B2CBF', '#C77DFF'],
        modifiers: { scoreMult: 1.15, xpMult: 1.25 },
    },
    obsidian_rune: {
        name: 'Обсидиан',
        rarity: 'epic',
        price: 14000,
        pattern: 'runes',
        effect: 'holographic',
        colors: ['#1B1B2F', '#3D2C8D', '#916BBF', '#C996CC', '#162447'],
        modifiers: { scoreMult: 1.22, xpMult: 1.20, speedMult: 0.94 },
    },
    radiance: {
        name: 'Сияние',
        rarity: 'epic',
        price: 15000,
        pattern: 'holo',
        effect: 'holographic',
        colors: ['#00F5D4', '#00BBF9', '#9B5DE5', '#F15BB5', '#FEE440'],
        modifiers: { coinMult: 1.22, scoreMult: 1.18, xpMult: 1.15 },
    },
    plasma_core: {
        name: 'Плазма',
        rarity: 'epic',
        price: 16000,
        pattern: 'plasma',
        effect: 'holographic',
        colors: ['#00F5D4', '#00BBF9', '#9B5DE5', '#F15BB5', '#FEE440'],
        modifiers: { coinMult: 1.25, scoreMult: 1.20, xpMult: 1.18 },
    },

    // ================= ЛЕГЕНДАРНЫЕ =================
    first_wipe_leg: {
        name: 'Первый вайп',
        rarity: 'legendary',
        price: 0,
        exclusiveOnly: true,
        notBuyable: true,
        pattern: 'first_wipe',
        effect: 'holographic',
        colors: ['#1A0933', '#2D1458', '#FFD700', '#00F5D4', '#FF2A85'],
        modifiers: { coinMult: 1.05, xpMult: 1.05 },
    },
    midas: {
        name: 'Король Мидас',
        rarity: 'legendary',
        price: 0,
        wheelOnly: true,
        pattern: 'royal',
        effect: 'holographic',
        colors: ['#FFF8DC', '#FFE57F', '#FFD54F', '#FFB300', '#FF8F00'],
        modifiers: { coinMult: 1.45, scoreMult: 1.25 },
    },
    phoenix: {
        name: 'Феникс',
        rarity: 'legendary',
        price: 0,
        wheelOnly: true,
        pattern: 'phoenix',
        effect: 'fire',
        colors: ['#FFD60A', '#FFC300', '#FF9F1C', '#FF5400', '#D00000'],
        modifiers: { scoreMult: 1.40, xpMult: 1.35 },
    },
    chronos: {
        name: 'Хронос',
        rarity: 'legendary',
        price: 0,
        wheelOnly: true,
        pattern: 'chrono',
        effect: 'ice',
        colors: ['#CAF0F8', '#90E0EF', '#00B4D8', '#0077B6', '#03045E'],
        modifiers: { coinMult: 1.30, scoreMult: 1.30, speedMult: 0.85 },
    },
    astral: {
        name: 'Астрал',
        rarity: 'legendary',
        price: 0,
        wheelOnly: true,
        pattern: 'astral',
        effect: 'stars',
        colors: ['#10002B', '#5A189A', '#9D4EDD', '#FF4D6D', '#00F5D4'],
        modifiers: { coinMult: 1.35, scoreMult: 1.35, xpMult: 1.40 },
    },
    celestial_emperor: {
        name: 'Небесный император',
        rarity: 'legendary',
        price: 0,
        wheelOnly: true,
        pattern: 'celestial',
        effect: 'holographic',
        colors: ['#FFD700', '#FFF8DC', '#00E5FF', '#FFB300', '#FFFFFF'],
        modifiers: { coinMult: 1.40, scoreMult: 1.30, xpMult: 1.35 },
    },
    void_eclipse: {
        name: 'Затмение Бездны',
        rarity: 'legendary',
        price: 0,
        wheelOnly: true,
        pattern: 'eclipse',
        effect: 'fire',
        colors: ['#161A1D', '#FF4500', '#9D4EDD', '#FF9E00', '#240046'],
        modifiers: { coinMult: 1.35, scoreMult: 1.45, speedMult: 0.90 },
    },
    legend: {
        name: 'Легенда',
        rarity: 'legendary',
        price: 0,
        notBuyable: true,
        pattern: 'royal',
        effect: 'holographic',
        colors: ['#FFD700', '#FF2A85', '#00F5D4', '#9B5DE5', '#FFFFFF'],
        modifiers: { coinMult: 1.50, scoreMult: 1.50, xpMult: 1.50 },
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