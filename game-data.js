// game-data.js — статический контент игры (скины, палитры, фоны, испытания, квесты)

import { PRESTIGE_SKINS } from './prestige.js?v=18';
import { EVENT_SKINS } from './seasonal-events.js?v=18';

export const BASE_COLORS = [
    '#FF1744', '#F50057', '#D500F9', '#651FFF', '#2979FF', '#00B0FF',
    '#00E5FF', '#1DE9B6', '#00E676', '#FFEA00', '#FF9100', '#FF3D00'
];

export const SKIN_RARITIES = {
    common:    { label: 'Обычный',     color: '#78909C', bg: '#ECEFF1', order: 0 },
    rare:      { label: 'Редкий',      color: '#1E88E5', bg: '#E3F2FD', order: 1 },
    epic:      { label: 'Эпический',   color: '#8E24AA', bg: '#F3E5F5', order: 2 },
    legendary: { label: 'Легендарный', color: '#E65100', bg: '#FFF8E1', order: 3 },
};

export const SKINS = {
    // === ОБЫЧНЫЕ (без текстур и бафов, только цвета) ===
    default:      { name: 'Классика',  rarity: 'common', price: 0,    pattern: 'none', colors: BASE_COLORS },
    pastel_basic: { name: 'Пастель',   rarity: 'common', price: 200,  pattern: 'none', colors: ['#FFB3BA', '#FFDFBA', '#FFFFBA', '#BAFFC9', '#BAE1FF', '#E0BBE4'] },
    forest_basic: { name: 'Хвоя',      rarity: 'common', price: 350,  pattern: 'none', colors: ['#2E7D32', '#43A047', '#66BB6A', '#81C784', '#558B2F', '#33691E'] },
    sunset_basic: { name: 'Закат',     rarity: 'common', price: 500,  pattern: 'none', colors: ['#FF6B6B', '#FF8E53', '#FFB74D', '#FFD54F', '#FF7043', '#D84315'] },
    berry_basic:  { name: 'Ягода',     rarity: 'common', price: 650,  pattern: 'none', colors: ['#AD1457', '#D81B60', '#EC407A', '#F48FB1', '#880E4F', '#C2185B'] },
    mono_basic:   { name: 'Графит',    rarity: 'common', price: 800,  pattern: 'none', colors: ['#ECEFF1', '#CFD8DC', '#90A4AE', '#607D8B', '#455A64', '#263238'] },
    acid_basic:   { name: 'Кислота',   rarity: 'common', price: 1000, pattern: 'none', colors: ['#CCFF00', '#00FF9D', '#00E5FF', '#FF00AA', '#FFE600', '#7B2CBF'] },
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

    // === РЕДКИЕ (простые текстуры + лёгкие бафы) ===
    polka_rare:   { name: 'Горошек',   rarity: 'rare', price: 1500, pattern: 'dots',    colors: ['#FF4081', '#FF80AB', '#F50057', '#AB47BC', '#CE93D8'], modifiers: { coinMult: 1.04 } },
    stripe_rare:  { name: 'Полосы',    rarity: 'rare', price: 2200, pattern: 'stripes', colors: ['#2979FF', '#448AFF', '#00B0FF', '#40C4FF', '#536DFE'], modifiers: { xpMult: 1.05 } },
    brick_rare:   { name: 'Кирпич',    rarity: 'rare', price: 3000, pattern: 'bricks',  colors: ['#8D6E63', '#795548', '#6D4C41', '#A1887F', '#5D4037'], modifiers: { scoreMult: 1.05 } },
    wave_rare:    { name: 'Прибой',    rarity: 'rare', price: 4000, pattern: 'waves',   colors: ['#0288D1', '#03A9F4', '#26C6DA', '#00ACC1', '#00838F'], modifiers: { coinMult: 1.06, xpMult: 1.04 } },
    grid_rare:    { name: 'Пиксель',   rarity: 'rare', price: 5000, pattern: 'grid',    colors: ['#00E676', '#00C853', '#69F0AE', '#1DE9B6', '#00BFA5'], modifiers: { scoreMult: 1.06, coinMult: 1.04 } },
    frost_rare:   { name: 'Иней',      rarity: 'rare', price: 6000, pattern: 'frost',   colors: ['#E0F7FA', '#B2EBF2', '#80DEEA', '#4DD0E1', '#26C6DA'], modifiers: { speedMult: 0.95, xpMult: 1.08 } },
    bamboo: {
        name: 'Бамбук',
        rarity: 'rare',
        price: 2800,
        pattern: 'bamboo',
        colors: ['#52B788', '#74C69D', '#95D5B2', '#40916C', '#2D6A4F'],
        modifiers: { xpMult: 1.06, coinMult: 1.04 },
    },
    honeycomb: {
        name: 'Медовые соты',
        rarity: 'rare',
        price: 3800,
        pattern: 'hex',
        colors: ['#FFB703', '#FB8500', '#FFD166', '#F4A261', '#E9C46A'],
        modifiers: { coinMult: 1.08, scoreMult: 1.04 },
    },
    blueprint: {
        name: 'Чертёж',
        rarity: 'rare',
        price: 5500,
        pattern: 'blueprint',
        colors: ['#023E8A', '#0077B6', '#0096C7', '#00B4D8', '#48CAE4'],
        modifiers: { scoreMult: 1.08, speedMult: 0.96 },
    },

    // === ЭПИЧЕСКИЕ (сложные текстуры + ~20% бафы) ===
    emerald_epic: { name: 'Изумруд',   rarity: 'epic', price: 8000,  pattern: 'gem',     effect: 'ice',         colors: ['#004D40', '#00695C', '#00897B', '#26A69A', '#4DB6AC'], modifiers: { coinMult: 1.18, xpMult: 1.10 } },
    magma_epic:   { name: 'Магма',     rarity: 'epic', price: 9500,  pattern: 'magma',   effect: 'fire',        colors: ['#3E0000', '#8E0000', '#D50000', '#FF3D00', '#FF9100'], modifiers: { scoreMult: 1.20, coinMult: 1.10 } },
    cyber_epic:   { name: 'Киберпанк', rarity: 'epic', price: 11500, pattern: 'circuit', effect: 'neon',        colors: ['#F72585', '#B5179E', '#7209B7', '#4361EE', '#4CC9F0'], modifiers: { coinMult: 1.22, xpMult: 1.15 } },
    galaxy_epic:  { name: 'Галактика', rarity: 'epic', price: 13000, pattern: 'stars',   effect: 'stars',       colors: ['#10002B', '#240046', '#3C096C', '#7B2CBF', '#C77DFF'], modifiers: { xpMult: 1.25, scoreMult: 1.15 } },
    aurora_epic:  { name: 'Сияние',    rarity: 'epic', price: 15000, pattern: 'holo',    effect: 'holographic', colors: ['#00F5D4', '#00BBF9', '#9B5DE5', '#F15BB5', '#FEE440'], modifiers: { coinMult: 1.22, scoreMult: 1.18, xpMult: 1.15 } },
    synthwave: {
        name: 'Синтвейв',
        rarity: 'epic',
        price: 8800,
        pattern: 'synth',
        effect: 'neon',
        colors: ['#FF007F', '#7928CA', '#00F0FF', '#FF4D6D', '#3A0CA3'],
        modifiers: { coinMult: 1.16, scoreMult: 1.14 },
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
    sakura_gold: {
        name: 'Сакура и золото',
        rarity: 'epic',
        price: 12000,
        pattern: 'sakura',
        effect: 'stars',
        colors: ['#FFB7C5', '#FF8FAB', '#FFD700', '#FFC2D1', '#FB6F92'],
        modifiers: { coinMult: 1.24, xpMult: 1.16 },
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
    plasma_core: {
        name: 'Плазма',
        rarity: 'epic',
        price: 16000,
        pattern: 'plasma',
        effect: 'holographic',
        colors: ['#00F5D4', '#00BBF9', '#9B5DE5', '#F15BB5', '#FEE440'],
        modifiers: { coinMult: 1.25, scoreMult: 1.20, xpMult: 1.18 },
    },

    // === ЛЕГЕНДАРНЫЕ (только Колесо удачи — 2% шанс) ===
    first_wipe_leg: {name: 'Первый вайп', rarity: 'legendary', price: 0, notBuyable: true, exclusiveOnly: true, pattern: 'first_wipe', effect: 'holographic', colors: ['#1A0B2E', '#2D1457', '#FFB300', '#00F5D4', '#FF2A85', '#FFD700'], modifiers: { coinMult: 1.05, xpMult: 1.05 } },
    midas_leg:    { name: 'Король Мидас', rarity: 'legendary', price: 0, notBuyable: true, wheelOnly: true, pattern: 'royal',   effect: 'holographic', colors: ['#FFF3B0', '#FFE066', '#FFD700', '#FFB703', '#FB8500'], modifiers: { coinMult: 1.45, scoreMult: 1.25 } },
    phoenix_leg:  { name: 'Феникс',       rarity: 'legendary', price: 0, notBuyable: true, wheelOnly: true, pattern: 'phoenix', effect: 'fire',        colors: ['#FFD600', '#FFAB00', '#FF6D00', '#DD2C00', '#B71C1C'], modifiers: { scoreMult: 1.40, xpMult: 1.35 } },
    chrono_leg:   { name: 'Хронос',       rarity: 'legendary', price: 0, notBuyable: true, wheelOnly: true, pattern: 'chrono',  effect: 'ice',         colors: ['#E0F7FA', '#80DEEA', '#00E5FF', '#00B0FF', '#2962FF'], modifiers: { speedMult: 0.85, scoreMult: 1.30, coinMult: 1.30 } },
    astral_leg:   { name: 'Астрал',       rarity: 'legendary', price: 0, notBuyable: true, wheelOnly: true, pattern: 'astral',  effect: 'stars',       colors: ['#1A0033', '#4A0080', '#7B2CBF', '#E0AAFF', '#00F5D4'], modifiers: { coinMult: 1.35, scoreMult: 1.35, xpMult: 1.40 } },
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

    // Наградной скин за коллекцию + престиж и события
    legend: { name: 'Легенда', rarity: 'legendary', price: 999999, notBuyable: true, pattern: 'royal', effect: 'holographic', colors: ['#FFD700', '#FFA000', '#FF6F00', '#F57C00', '#FFEB3B'], modifiers: { coinMult: 1.40, scoreMult: 1.40, xpMult: 1.40 } },
    ...PRESTIGE_SKINS,
    ...EVENT_SKINS,
    
};

export const BIOME_COLORS = [
    '#FFE5EC', // 0–9: Утреннее небо
    '#E0F7FA', // 10–19: Облака
    '#FFE0B2', // 20–29: Золотой закат
    '#D1C4E9', // 30–39: Сумерки
    '#1A237E', // 40–49: Ночное небо
    '#0D0628', // 50+: Глубокий космос
];

export const SEASONS = [
    { months: [12, 1, 2], name: 'Зима', icon: '❄️', coinMult: 1.2, xpMult: 1.0 },
    { months: [3, 4, 5], name: 'Весна', icon: '🌸', coinMult: 1.0, xpMult: 1.15 },
    { months: [6, 7, 8], name: 'Лето', icon: '☀️', coinMult: 1.1, xpMult: 1.1 },
    { months: [9, 10, 11], name: 'Осень', icon: '🍂', coinMult: 1.15, xpMult: 1.0 },
];

export const DAILY_CHALLENGES = [
    { id: 'golden_only', name: 'Золотой дождь', desc: 'Только золотые блоки', icon: '👑', modifiers: { onlyType: 'golden' } },
    { id: 'bomb_only', name: 'Минное поле', desc: 'Только бомбы', icon: '💣', modifiers: { onlyType: 'bomb' } },
    { id: 'rainbow_only', name: 'Радуга', desc: 'Только радужные', icon: '🌈', modifiers: { onlyType: 'rainbow' } },
    { id: 'normal_only', name: 'Обыденность', desc: 'Только обычные', icon: '🍕', modifiers: { onlyType: 'normal' } },
    { id: 'fast_1_5', name: 'Турбо', desc: 'Скорость x1.5', icon: '⚡', modifiers: { speedMult: 1.5 } },
    { id: 'fast_2', name: 'Гипер-турбо', desc: 'Скорость x2', icon: '💨', modifiers: { speedMult: 2.0 } },
    { id: 'slow_0_7', name: 'Медитация', desc: 'Скорость x0.7', icon: '🧘', modifiers: { speedMult: 0.7 } },
    { id: 'rocket_start', name: 'Ракета', desc: 'Быстрый старт', icon: '🎯', modifiers: { startSpeed: 0.3 } },
    { id: 'lazy_start', name: 'Ленивый', desc: 'Медленный старт', icon: '🐌', modifiers: { startSpeed: 0.08 } },
    { id: 'double_score', name: 'x2 очки', desc: 'Все очки удвоены', icon: '✨', modifiers: { scoreMult: 2 } },
    { id: 'half_score', name: 'x0.5 очки', desc: 'Все очки пополам', icon: '📉', modifiers: { scoreMult: 0.5 } },
    { id: 'triple_score', name: 'x3 очки', desc: 'Все очки утроены', icon: '🌟', modifiers: { scoreMult: 3 } },
    { id: 'double_coins', name: 'x2 монеты', desc: 'Монеты удвоены', icon: '💰', modifiers: { coinMult: 2 } },
    { id: 'triple_coins', name: 'x3 монеты', desc: 'Монеты утроены', icon: '💎', modifiers: { coinMult: 3 } },
    { id: 'double_xp', name: 'x2 опыт', desc: 'Опыт удвоен', icon: '⭐', modifiers: { xpMult: 2 } },
    { id: 'small_start', name: 'Малыш', desc: 'Маленький стартовый блок', icon: '🐜', modifiers: { baseSize: 2.5 } },
    { id: 'big_start', name: 'Гигант', desc: 'Огромный стартовый блок', icon: '🐘', modifiers: { baseSize: 6 } },
    { id: 'one_shot', name: 'Один шанс', desc: 'Промах = конец', icon: '💀', modifiers: { noCut: true } },
    { id: 'no_fury', name: 'Без ярости', desc: 'Ярость не активируется', icon: '😴', modifiers: { noFury: true } },
    { id: 'fast_accel', name: 'Разгон', desc: 'Ускорение x2', icon: '🚀', modifiers: { accelMult: 2 } },
    { id: 'slow_accel', name: 'Плавный', desc: 'Ускорение x0.5', icon: '🌊', modifiers: { accelMult: 0.5 } },
    { id: 'time_30', name: 'Спринт', desc: 'Таймер 30 сек', icon: '⏱', modifiers: { timeLimit: 30 } },
    { id: 'time_90', name: 'Марафон', desc: 'Таймер 90 сек', icon: '🕐', modifiers: { timeLimit: 90 } },
    { id: 'glass_cannon', name: 'Стекл. пушка', desc: 'x3 очки, но 1 промах', icon: '🔮', modifiers: { scoreMult: 3, noCut: true } },
    { id: 'hardcore', name: 'Хардкор', desc: 'Быстро + 1 промах', icon: '☠️', modifiers: { speedMult: 1.5, noCut: true } },
    { id: 'rush', name: 'Спешка', desc: 'Быстро + x2 очки', icon: '🔥', modifiers: { speedMult: 1.3, scoreMult: 2 } },
    { id: 'rich', name: 'Богатый день', desc: 'x3 монеты + x2 очки', icon: '🤑', modifiers: { coinMult: 3, scoreMult: 2 } },
    { id: 'no_bombs', name: 'Без бомб', desc: 'Бомбы не выпадают', icon: '🚫', modifiers: { noBombs: true } },
    { id: 'no_golden', name: 'Без золота', desc: 'Золотые не выпадают', icon: '💤', modifiers: { noGolden: true } },
    { id: 'no_specials', name: 'Только база', desc: 'Только обычные блоки', icon: '⬜', modifiers: { noSpecials: true } },
    { id: 'no_combo', name: 'Без серии', desc: 'Серия не увеличивается', icon: '🧊', modifiers: { noCombo: true } },
    { id: 'time_20', name: 'Спринт-20', desc: 'Таймер 20 сек', icon: '⏱', modifiers: { timeLimit: 20 } },
    { id: 'time_45', name: 'Быстрый', desc: 'Таймер 45 сек', icon: '🕐', modifiers: { timeLimit: 45 } },
    { id: 'time_120', name: 'Долгий', desc: 'Таймер 120 сек', icon: '⏳', modifiers: { timeLimit: 120 } },
    { id: 'score_x5', name: 'x5 очки', desc: 'Все очки x5', icon: '💥', modifiers: { scoreMult: 5 } },
    { id: 'score_x10', name: 'x10 очки', desc: 'Все очки x10', icon: '🌟', modifiers: { scoreMult: 10 } },
    { id: 'coin_x5', name: 'x5 монеты', desc: 'Монеты x5', icon: '💰', modifiers: { coinMult: 5 } },
    { id: 'xp_x3', name: 'x3 опыт', desc: 'Опыт x3', icon: '📈', modifiers: { xpMult: 3 } },
    { id: 'tiny_blocks', name: 'Крохи', desc: 'Блоки 1.5', icon: '🐜', modifiers: { baseSize: 1.5 } },
    { id: 'huge_blocks', name: 'Мастодонт', desc: 'Блоки 8', icon: '🐘', modifiers: { baseSize: 8 } },
    { id: 'turbo_1_8', name: 'Форсаж', desc: 'Скорость x1.8', icon: '🏎️', modifiers: { speedMult: 1.8 } },
    { id: 'tight_perfect', name: 'Строгий идеал', desc: 'Идеал 0.05 вместо 0.15', icon: '🔍', modifiers: { tightThreshold: 0.05 } },
    { id: 'ultra_soft', name: 'Прощает', desc: 'Идеал 0.4 (легче)', icon: '🎈', modifiers: { tightThreshold: 0.4 } },
    { id: 'speed_accel_x4', name: 'Гипер-разгон', desc: 'Ускорение x4', icon: '🚀', modifiers: { accelMult: 4 } },
];

export const POWERUP_DEFS = {
    foundation: { icon: '🧱', name: 'Фундамент',   desc: 'Стартовый блок шире на 35%',    price: 120 },
    focus:      { icon: '🎯', name: 'Точный глаз', desc: 'Зона идеала в 3.5 раза шире',   price: 150 },
    luck:       { icon: '🍀', name: 'Удача',       desc: 'x2 редких, без бомб', price: 180 },
    multiplier: { icon: '💰', name: 'Множитель',   desc: 'x2 монет за всю игру',          price: 200 }
};

export const QUESTS_POOL = [
    // Точность и серии
    { type: 'perfect', target: 3,  text: '🎯 Идеал x3',        reward: 15 },
    { type: 'perfect', target: 5,  text: '🎯 Идеал x5',        reward: 25 },
    { type: 'perfect', target: 8,  text: '🎯 Идеал x8',        reward: 35 },
    { type: 'perfect', target: 12, text: '🎯 Идеал x12',       reward: 50 },
    { type: 'perfect', target: 20, text: '🎯 Идеал x20',       reward: 80 },
    { type: 'perfect_run', target: 5,  text: '🏹 5 идеалов за игру',  reward: 35 },
    { type: 'perfect_run', target: 10, text: '🏹 10 идеалов за игру', reward: 70 },
    { type: 'perfect_start', target: 3, text: '🚀 Старт: 3 идеала',   reward: 35 },
    { type: 'perfect_start', target: 5, text: '☄️ Старт: 5 идеалов',  reward: 65 },
    { type: 'combo', target: 2, text: '🔥 Серия x2',           reward: 15 },
    { type: 'combo', target: 3, text: '🔥 Серия x3',           reward: 25 },
    { type: 'combo', target: 5, text: '🔥 Серия x5',           reward: 45 },
    { type: 'combo', target: 7, text: '🔥 Серия x7',           reward: 70 },
    { type: 'combo', target: 10, text: '⚡ Серия x10',         reward: 100 },

    // Высота и очки за забег
    { type: 'stack', target: 10, text: '🏗️ Высота 10',         reward: 25 },
    { type: 'stack', target: 15, text: '🏗️ Высота 15',         reward: 35 },
    { type: 'stack', target: 20, text: '🏗️ Высота 20',         reward: 50 },
    { type: 'stack', target: 25, text: '🏗️ Высота 25',         reward: 70 },
    { type: 'stack', target: 35, text: '🗼 Высота 35',         reward: 100 },
    { type: 'score_run', target: 30, text: '🏆 30 очк. за игру', reward: 40 },
    { type: 'score_run', target: 60, text: '👑 60 очк. за игру', reward: 85 },
    { type: 'clean_score', target: 15, text: '🧘 15 без бустов', reward: 30 },
    { type: 'clean_score', target: 30, text: '🥋 30 без бустов', reward: 65 },

    // Особые блоки и механики
    { type: 'cut', target: 5,  text: '✂️ 5 срезов',            reward: 15 },
    { type: 'cut', target: 10, text: '✂️ 10 срезов',           reward: 30 },
    { type: 'cut', target: 20, text: '✂️ 20 срезов',           reward: 60 },
    { type: 'golden', target: 1, text: '👑 1 золотой',         reward: 20 },
    { type: 'golden', target: 3, text: '👑 3 золотых',         reward: 50 },
    { type: 'bomb', target: 1,   text: '💣 1 бомба',           reward: 25 },
    { type: 'bomb', target: 3,   text: '💣 3 бомбы',           reward: 65 },
    { type: 'width_grow', target: 1,  text: '✨ Расширь блок',    reward: 40 },
    { type: 'width_grow', target: 2,  text: '✨ Расширь блок x2', reward: 75 },
    { type: 'fury', target: 1,   text: '💥 1 ярость',          reward: 40 },
    { type: 'fury', target: 2,   text: '👹 2 ярости',          reward: 80 },
    { type: 'secret', target: 1, text: '🌟 1 секретный',       reward: 35 },
    { type: 'secret', target: 3, text: '🔮 3 секретных',       reward: 90 },

    // Режимы, бусты и контракты
    { type: 'games', target: 2, text: '🎮 2 игры',             reward: 15 },
    { type: 'games', target: 5, text: '🎮 5 игр',              reward: 35 },
    { type: 'time_game', target: 1,       text: '⏱️ 1 на время',       reward: 25 },
    { type: 'storm_score', target: 15,    text: '🌪️ 15 в Шторме',      reward: 50 },
    { type: 'mirror_score', target: 15,   text: '🪞 15 в Зеркальном',  reward: 50 },
    { type: 'antigrav_rot', target: 1,    text: '🪐 Поворот 90°',      reward: 55 },
    { type: 'powerup_use', target: 1,     text: '⚡ Запусти буст',      reward: 30 },
    { type: 'contract_win', target: 1,    text: '📜 Выполни контракт', reward: 60 },
];

export const HEIGHT_LANDMARKS = [
    { m: 3, text: 'Выше жирафа 🦒' },
    { m: 10, text: 'Как 3-этажный дом 🏠' },
    { m: 20, text: 'Как Статуя Свободы (постамент) 🗽' },
    { m: 35, text: 'Выше 10-этажки 🏢' },
    { m: 55, text: 'Как Пизанская башня 🗼' },
    { m: 90, text: 'Как Биг-Бен 🕰️' },
    { m: 140, text: 'Как Пирамида Хеопса 🔺' },
    { m: 220, text: 'Почти Эйфелева башня 🗼' },
    { m: 320, text: 'Выше Эйфелевой башни ✨' },
];

export function getHeightComparison(meters) {
    let label = 'Хорошее начало! 🌱';
    for (const lm of HEIGHT_LANDMARKS) {
        if (meters >= lm.m) label = lm.text;
    }
    return label;
}
