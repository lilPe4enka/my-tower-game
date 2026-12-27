// game-data.js — скины (включая БП и эксклюзивы сундуков), питомцы, следы/эффекты, рамки, титулы, офлайн-стройка и квесты

export const BASE_COLORS = ['#FF6B9D', '#FF8E53', '#FFD93D', '#6BCB77', '#4D96FF', '#9B5DE5'];

export const BIOME_COLORS = [
    '#FFE5EC', // 0–9: Утреннее небо
    '#E0F7FA', // 10–19: Облака
    '#FFE0B2', // 20–29: Золотой закат
    '#D1C4E9', // 30–39: Сумерки
    '#1A237E', // 40–49: Ночное небо
    '#0D0628', // 50+: Глубокий космос
];

export const BIOME_DETAILS = [
    { name: 'Утреннее небо', subtitle: 'Начало постройки', accent: '#FF6B9D' },
    { name: 'Море облаков', subtitle: 'Башня входит в облака', accent: '#38BDF8' },
    { name: 'Золотой закат', subtitle: 'Тёплый ветер и дальние огни', accent: '#FBBF24' },
    { name: 'Сумеречный город', subtitle: 'Небоскрёб встречает ночь', accent: '#A855F7' },
    { name: 'Ночное небо', subtitle: 'Высота над огнями города', accent: '#818CF8' },
    { name: 'Край космоса', subtitle: 'Бесконечная орбита', accent: '#22D3EE' },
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
        evolution: { stages: ['Классика', 'Неоновая классика', 'Классика-сверхновая'], unlocks: ['Базовая форма', 'Усиленный контур', 'Сияние идеалов'] },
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

    // ================= РЕДКИЕ (1 500 – 7 800) =================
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

    // ================= ЭПИЧЕСКИЕ (8 500 – 26 500 + ЭКСКЛЮЗИВЫ СУНДУКОВ) =================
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
    crate_epic_chrono: {
        name: 'Хроно-призма',
        rarity: 'epic',
        price: 0,
        crateExclusive: 'epic',
        notBuyable: true,
        pattern: 'circuit',
        effect: 'neon',
        colors: ['#0F172A', '#38BDF8', '#818CF8', '#22D3EE', '#F8FAFC'],
        modifiers: { coinMult: 1.36, scoreMult: 1.34, xpMult: 1.34, speedMult: 0.89 },
    },
    crate_epic_ember: {
        name: 'Янтарный шторм',
        rarity: 'epic',
        price: 0,
        crateExclusive: 'epic',
        notBuyable: true,
        pattern: 'hex',
        effect: 'fire',
        colors: ['#451A03', '#D97706', '#F59E0B', '#FDE047', '#FB923C'],
        modifiers: { coinMult: 1.38, scoreMult: 1.33, xpMult: 1.32, speedMult: 0.89 },
    },
    crate_epic_lotus: {
        name: 'Неоновый лотос',
        rarity: 'epic',
        price: 0,
        crateExclusive: 'epic',
        notBuyable: true,
        pattern: 'sakura',
        effect: 'holographic',
        colors: ['#2E1065', '#EC4899', '#F472B6', '#38BDF8', '#FDE68A'],
        modifiers: { coinMult: 1.37, scoreMult: 1.36, xpMult: 1.35, speedMult: 0.88 },
    },

    // ================= ЛЕГЕНДАРНЫЕ (МАГАЗИН, КОЛЕСО, СУНДУКИ, ПЕРЕКОВКА) =================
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
    crate_leg_abyss: {
        name: 'Бездна Сверхновой',
        rarity: 'legendary',
        price: 0,
        crateExclusive: 'legendary',
        notBuyable: true,
        pattern: 'astral',
        effect: 'holographic',
        colors: ['#090D16', '#4F46E5', '#EC4899', '#22D3EE', '#FDE047'],
        modifiers: { coinMult: 1.72, scoreMult: 1.68, xpMult: 1.66, speedMult: 0.83 },
    },
    crate_leg_valkyrie: {
        name: 'Астральная Валькирия',
        rarity: 'legendary',
        price: 150000,
        crateExclusive: 'legendary',
        pattern: 'holo',
        effect: 'stars',
        colors: ['#1E1B4B', '#38BDF8', '#F472B6', '#FBBF24', '#FFFFFF'],
        modifiers: { coinMult: 1.70, scoreMult: 1.70, xpMult: 1.68, speedMult: 0.83 },
    },
    crate_leg_hyperion: {
        name: 'Гиперион Золота',
        rarity: 'legendary',
        price: 0,
        crateExclusive: 'legendary',
        notBuyable: true,
        pattern: 'royal',
        effect: 'fire',
        colors: ['#451A03', '#F59E0B', '#FDE047', '#38BDF8', '#FFFBEB'],
        modifiers: { coinMult: 1.76, scoreMult: 1.66, xpMult: 1.65, speedMult: 0.83 },
    },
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

    // ================= ЭКСКЛЮЗИВЫ БОЕВОГО ПРОПУСКА (12 СЕЗОНОВ) =================
    bp_s1_base: { name: 'Снежный кирпич', rarity: 'common', price: 0, bpOnly: true, pattern: 'bricks', colors: ['#CBD5E1', '#94A3B8', '#E2E8F0', '#64748B', '#F8FAFC'], modifiers: { coinMult: 1.04 } },
    bp_s1_prem: { name: 'Северный кристалл', rarity: 'epic', price: 0, bpOnly: true, pattern: 'frost', effect: 'ice', colors: ['#0284C7', '#38BDF8', '#E0F2FE', '#0369A1', '#7DD3FC'], modifiers: { coinMult: 1.24, scoreMult: 1.20, xpMult: 1.20 } },
    bp_s1_leg:  { name: 'Владыка Стужи', rarity: 'legendary', price: 0, bpOnly: true, pattern: 'gem', effect: 'ice', colors: ['#0C4A6E', '#0284C7', '#67E8F9', '#F0F9FF', '#38BDF8'], modifiers: { coinMult: 1.38, scoreMult: 1.34, xpMult: 1.32, speedMult: 0.90 } },

    bp_s2_base: { name: 'Неоновая сетка', rarity: 'common', price: 0, bpOnly: true, pattern: 'grid', colors: ['#3B82F6', '#60A5FA', '#1D4ED8', '#93C5FD', '#1E3A8A'], modifiers: { xpMult: 1.04 } },
    bp_s2_prem: { name: 'Кибер-импульс', rarity: 'epic', price: 0, bpOnly: true, pattern: 'circuit', effect: 'neon', colors: ['#7C3AED', '#EC4899', '#22D3EE', '#4C1D95', '#F472B6'], modifiers: { coinMult: 1.24, scoreMult: 1.22, xpMult: 1.18 } },
    bp_s2_leg:  { name: 'Архитектор Сети', rarity: 'legendary', price: 0, bpOnly: true, pattern: 'synth', effect: 'holographic', colors: ['#090D16', '#06B6D4', '#E879F9', '#FACC15', '#3B82F6'], modifiers: { coinMult: 1.38, scoreMult: 1.35, xpMult: 1.32, speedMult: 0.90 } },

    bp_s3_base: { name: 'Пепельный камень', rarity: 'common', price: 0, bpOnly: true, pattern: 'dots', colors: ['#57534E', '#78716C', '#A8A29E', '#44403C', '#D6D3D1'], modifiers: { scoreMult: 1.04 } },
    bp_s3_prem: { name: 'Лавовый поток', rarity: 'epic', price: 0, bpOnly: true, pattern: 'magma', effect: 'fire', colors: ['#7F1D1D', '#DC2626', '#F97316', '#FDE047', '#450A0A'], modifiers: { coinMult: 1.22, scoreMult: 1.24, xpMult: 1.18 } },
    bp_s3_leg:  { name: 'Сердце Вулкана', rarity: 'legendary', price: 0, bpOnly: true, pattern: 'runes', effect: 'fire', colors: ['#1C1917', '#EA580C', '#FACC15', '#EF4444', '#FFFBEB'], modifiers: { coinMult: 1.36, scoreMult: 1.38, xpMult: 1.32, speedMult: 0.90 } },

    bp_s4_base: { name: 'Весенний росток', rarity: 'common', price: 0, bpOnly: true, pattern: 'stripes', colors: ['#86EFAC', '#4ADE80', '#BBF7D0', '#22C55E', '#DCFCE7'], modifiers: { coinMult: 1.04 } },
    bp_s4_prem: { name: 'Цветущая сакура', rarity: 'epic', price: 0, bpOnly: true, pattern: 'sakura', effect: 'stars', colors: ['#F472B6', '#FBCFE8', '#FB7185', '#FDE68A', '#BE185D'], modifiers: { coinMult: 1.25, scoreMult: 1.20, xpMult: 1.22 } },
    bp_s4_leg:  { name: 'Дух Весны', rarity: 'legendary', price: 0, bpOnly: true, pattern: 'holo', effect: 'stars', colors: ['#10B981', '#F472B6', '#FDE047', '#A7F3D0', '#FFFFFF'], modifiers: { coinMult: 1.40, scoreMult: 1.33, xpMult: 1.35, speedMult: 0.90 } },

    bp_s5_base: { name: 'Лунная пыль', rarity: 'common', price: 0, bpOnly: true, pattern: 'dots', colors: ['#94A3B8', '#CBD5E1', '#64748B', '#E2E8F0', '#475569'], modifiers: { xpMult: 1.04 } },
    bp_s5_prem: { name: 'Туманность Ориона', rarity: 'epic', price: 0, bpOnly: true, pattern: 'stars', effect: 'stars', colors: ['#312E81', '#6D28D9', '#C084FC', '#38BDF8', '#1E1B4B'], modifiers: { coinMult: 1.22, scoreMult: 1.22, xpMult: 1.24 } },
    bp_s5_leg:  { name: 'Хранитель Орбит', rarity: 'legendary', price: 0, bpOnly: true, pattern: 'astral', effect: 'holographic', colors: ['#0F172A', '#6366F1', '#22D3EE', '#F472B6', '#FDE047'], modifiers: { coinMult: 1.37, scoreMult: 1.36, xpMult: 1.37, speedMult: 0.90 } },

    bp_s6_base: { name: 'Лесной мох', rarity: 'common', price: 0, bpOnly: true, pattern: 'bamboo', colors: ['#4D7C0F', '#65A30D', '#A3E635', '#3F6212', '#D9F99D'], modifiers: { coinMult: 1.04 } },
    bp_s6_prem: { name: 'Нефритовый узор', rarity: 'epic', price: 0, bpOnly: true, pattern: 'gem', effect: 'ice', colors: ['#047857', '#10B981', '#6EE7B7', '#064E3B', '#A7F3D0'], modifiers: { coinMult: 1.25, scoreMult: 1.21, xpMult: 1.21 } },
    bp_s6_leg:  { name: 'Изумрудный Голем', rarity: 'legendary', price: 0, bpOnly: true, pattern: 'runes', effect: 'holographic', colors: ['#022C22', '#059669', '#34D399', '#FBBF24', '#ECFDF5'], modifiers: { coinMult: 1.40, scoreMult: 1.35, xpMult: 1.34, speedMult: 0.90 } },

    bp_s7_base: { name: 'Янтарный песок', rarity: 'common', price: 0, bpOnly: true, pattern: 'waves', colors: ['#FCD34D', '#FBBF24', '#FDE68A', '#F59E0B', '#FEF3C7'], modifiers: { coinMult: 1.04 } },
    bp_s7_prem: { name: 'Солнечный диск', rarity: 'epic', price: 0, bpOnly: true, pattern: 'hex', effect: 'fire', colors: ['#B45309', '#F59E0B', '#FDE047', '#FB923C', '#78350F'], modifiers: { coinMult: 1.26, scoreMult: 1.22, xpMult: 1.20 } },
    bp_s7_leg:  { name: 'Аватар Солнца', rarity: 'legendary', price: 0, bpOnly: true, pattern: 'royal', effect: 'fire', colors: ['#78350F', '#F59E0B', '#FEF08A', '#FFFFFF', '#EA580C'], modifiers: { coinMult: 1.42, scoreMult: 1.35, xpMult: 1.33, speedMult: 0.90 } },

    bp_s8_base: { name: 'Морская галька', rarity: 'common', price: 0, bpOnly: true, pattern: 'waves', colors: ['#38BDF8', '#7DD3FC', '#0284C7', '#BAE6FD', '#0369A1'], modifiers: { scoreMult: 1.04 } },
    bp_s8_prem: { name: 'Коралловый риф', rarity: 'epic', price: 0, bpOnly: true, pattern: 'bio', effect: 'neon', colors: ['#0E7490', '#14B8A6', '#FB7185', '#22D3EE', '#164E63'], modifiers: { coinMult: 1.23, scoreMult: 1.24, xpMult: 1.21 } },
    bp_s8_leg:  { name: 'Повелитель Глубин', rarity: 'legendary', price: 0, bpOnly: true, pattern: 'plasma', effect: 'ice', colors: ['#082F49', '#0284C7', '#2DD4BF', '#A5F3FC', '#FDE047'], modifiers: { coinMult: 1.38, scoreMult: 1.37, xpMult: 1.35, speedMult: 0.90 } },

    bp_s9_base: { name: 'Грозовая туча', rarity: 'common', price: 0, bpOnly: true, pattern: 'stripes', colors: ['#475569', '#64748B', '#94A3B8', '#334155', '#CBD5E1'], modifiers: { xpMult: 1.04 } },
    bp_s9_prem: { name: 'Шаровая молния', rarity: 'epic', price: 0, bpOnly: true, pattern: 'plasma', effect: 'neon', colors: ['#1E3A8A', '#3B82F6', '#FACC15', '#38BDF8', '#172554'], modifiers: { coinMult: 1.23, scoreMult: 1.23, xpMult: 1.23 } },
    bp_s9_leg:  { name: 'Громовержец', rarity: 'legendary', price: 0, bpOnly: true, pattern: 'circuit', effect: 'holographic', colors: ['#0F172A', '#2563EB', '#FDE047', '#67E8F9', '#FFFFFF'], modifiers: { coinMult: 1.38, scoreMult: 1.38, xpMult: 1.35, speedMult: 0.90 } },

    bp_s10_base: { name: 'Осенний клён', rarity: 'common', price: 0, bpOnly: true, pattern: 'bricks', colors: ['#D97706', '#EA580C', '#F59E0B', '#B45309', '#FDBA74'], modifiers: { coinMult: 1.04 } },
    bp_s10_prem: { name: 'Янтарный лес', rarity: 'epic', price: 0, bpOnly: true, pattern: 'bamboo', effect: 'fire', colors: ['#92400E', '#D97706', '#FBBF24', '#DC2626', '#FEF3C7'], modifiers: { coinMult: 1.25, scoreMult: 1.22, xpMult: 1.22 } },
    bp_s10_leg:  { name: 'Хранитель Листопада', rarity: 'legendary', price: 0, bpOnly: true, pattern: 'royal', effect: 'stars', colors: ['#451A03', '#EA580C', '#FACC15', '#F43F5E', '#FFFBEB'], modifiers: { coinMult: 1.40, scoreMult: 1.36, xpMult: 1.35, speedMult: 0.90 } },

    bp_s11_base: { name: 'Сумеречный шифер', rarity: 'common', price: 0, bpOnly: true, pattern: 'blueprint', colors: ['#4C1D95', '#5B21B6', '#7C3AED', '#3B0764', '#A78BFA'], modifiers: { scoreMult: 1.04 } },
    bp_s11_prem: { name: 'Призрачный фонарь', rarity: 'epic', price: 0, bpOnly: true, pattern: 'runes', effect: 'holographic', colors: ['#2E1065', '#7E22CE', '#F97316', '#C084FC', '#1E1B4B'], modifiers: { coinMult: 1.24, scoreMult: 1.24, xpMult: 1.21 } },
    bp_s11_leg:  { name: 'Лорд Сумерек', rarity: 'legendary', price: 0, bpOnly: true, pattern: 'eclipse', effect: 'holographic', colors: ['#090D16', '#6D28D9', '#F97316', '#E879F9', '#FDE047'], modifiers: { coinMult: 1.39, scoreMult: 1.38, xpMult: 1.35, speedMult: 0.90 } },

    bp_s12_base: { name: 'Серебряный иней', rarity: 'common', price: 0, bpOnly: true, pattern: 'grid', colors: ['#94A3B8', '#CBD5E1', '#E2E8F0', '#64748B', '#F1F5F9'], modifiers: { coinMult: 1.04 } },
    bp_s12_prem: { name: 'Северное сияние', rarity: 'epic', price: 0, bpOnly: true, pattern: 'holo', effect: 'holographic', colors: ['#065F46', '#10B981', '#38BDF8', '#A855F7', '#FDE047'], modifiers: { coinMult: 1.26, scoreMult: 1.24, xpMult: 1.24 } },
    bp_s12_leg:  { name: 'Триумфатор Года', rarity: 'legendary', price: 0, bpOnly: true, pattern: 'celestial', effect: 'holographic', colors: ['#0F172A', '#38BDF8', '#C084FC', '#FBBF24', '#FFFFFF'], modifiers: { coinMult: 1.42, scoreMult: 1.38, xpMult: 1.38, speedMult: 0.90 } },
};

// ================= ПИТОМЦЫ / ДРОНЫ-КОМПАНЬОНЫ =================
export const PETS = {
    drone_scout: {
        id: 'drone_scout',
        name: 'Дрон «Искра»',
        desc: '+5% к монетам за забег',
        icon: 'zap',
        rarity: 'common',
        price: 1800,
        color: '#38BDF8',
        modifiers: { coinMult: 1.05 },
        evolution: { stages: ['Искра', 'Искра II', 'Искра-сверхновая'], unlocks: ['Базовый дрон', 'Усиленный контур', 'Сияющий эффект'] },
    },
    drone_orb: {
        id: 'drone_orb',
        name: 'Сфера «Астра»',
        desc: '+6% к получаемому опыту',
        icon: 'orbit',
        rarity: 'rare',
        price: 4800,
        color: '#A855F7',
        modifiers: { xpMult: 1.06 },
    },
    drone_forge: {
        id: 'drone_forge',
        name: 'Автомат «Вектор»',
        desc: '+7% к очкам и +5% к монетам',
        icon: 'target',
        rarity: 'rare',
        price: 7600,
        color: '#34D399',
        modifiers: { scoreMult: 1.07, coinMult: 1.05 },
    },
    drone_phoenix: {
        id: 'drone_phoenix',
        name: 'Ифрит-компаньон',
        desc: '+12% к монетам и +10% к опыту',
        icon: 'flame',
        rarity: 'epic',
        price: 16500,
        color: '#F97316',
        modifiers: { coinMult: 1.12, xpMult: 1.10 },
    },
    drone_chronos: {
        id: 'drone_chronos',
        name: 'Хроно-страж',
        desc: '+16% к очкам, +14% к монетам и +12% XP',
        icon: 'crown',
        rarity: 'legendary',
        price: 45000,
        color: '#FBBF24',
        modifiers: { scoreMult: 1.16, coinMult: 1.14, xpMult: 1.12 },
    },
};

// ================= СЛЕДЫ И ЭФФЕКТЫ ПОПАДАНИЯ =================
export const HIT_EFFECTS = {
    none: {
        id: 'none',
        name: 'Стандартный импульс',
        desc: 'Классическая вспышка при установке блока',
        icon: 'sparkles',
        rarity: 'common',
        price: 0,
        color: '#E2E8F0',
        trailStyle: 'classic',
    },
    neon_ring: {
        id: 'neon_ring',
        name: 'Неоновые кольца',
        desc: 'Расходящиеся неоновые волны при идеале',
        icon: 'orbit',
        rarity: 'rare',
        price: 2600,
        color: '#22D3EE',
        trailStyle: 'ring',
    },
    ember_spark: {
        id: 'ember_spark',
        name: 'Огненный шлейф',
        desc: 'Искры пламени и горячий след среза',
        icon: 'flame',
        rarity: 'rare',
        price: 4900,
        color: '#F97316',
        trailStyle: 'ember',
    },
    frost_nova: {
        id: 'frost_nova',
        name: 'Кристальный всплеск',
        desc: 'Ледяные осколки и сияющий контур',
        icon: 'gem',
        rarity: 'epic',
        price: 11500,
        color: '#67E8F9',
        trailStyle: 'frost',
    },
    hyper_nova: {
        id: 'hyper_nova',
        name: 'Гипер-сверхновая',
        desc: 'Золотые лучи, вспышка и звёздный след',
        icon: 'zap',
        rarity: 'legendary',
        price: 28000,
        color: '#FBBF24',
        trailStyle: 'nova',
    },
};

// ================= РАМКИ ПРОФИЛЯ =================
export const PROFILE_FRAMES = {
    // ── Обычные ──────────────────────────────────────────────
    frame_default: {
        id: 'frame_default', name: 'Базовая рамка', desc: 'Аккуратный контур профиля',
        icon: 'shield', rarity: 'common', price: 0,
        borderColor: 'rgba(255, 255, 255, 0.22)', glowColor: 'transparent',
        pattern: 'solid', color2: 'rgba(255, 255, 255, 0.22)', shimmer: 'rgba(255, 255, 255, 0.10)',
    },
    frame_slate: {
        id: 'frame_slate', name: 'Сланцевый кант', desc: 'Строгий серый обод из сланца',
        icon: 'layers', rarity: 'common', price: 450,
        borderColor: '#94A3B8', glowColor: 'rgba(148, 163, 184, 0.28)',
        pattern: 'double', color2: '#64748B', shimmer: 'rgba(148, 163, 184, 0.16)',
    },
    frame_sand: {
        id: 'frame_sand', name: 'Песчаный обод', desc: 'Тёплый пустынный контур',
        icon: 'sun', rarity: 'common', price: 750,
        borderColor: '#E7C88A', glowColor: 'rgba(231, 200, 138, 0.30)',
        pattern: 'dashed', color2: '#D6A75C', shimmer: 'rgba(231, 200, 138, 0.18)',
    },
    frame_moss: {
        id: 'frame_moss', name: 'Мшистая рамка', desc: 'Свежая зелень в ободке',
        icon: 'leaf', rarity: 'common', price: 1050,
        borderColor: '#4ADE80', glowColor: 'rgba(74, 222, 128, 0.30)',
        pattern: 'solid', color2: '#22C55E', shimmer: 'rgba(74, 222, 128, 0.16)',
    },
    frame_copper: {
        id: 'frame_copper', name: 'Медный контур', desc: 'Тёплый металл с отблеском',
        icon: 'coin', rarity: 'common', price: 1400,
        borderColor: '#D98E5F', glowColor: 'rgba(217, 142, 95, 0.32)',
        pattern: 'shift', color2: '#B87333', shimmer: 'rgba(217, 142, 95, 0.18)',
    },
    frame_ash: {
        id: 'frame_ash', name: 'Пепельная кайма', desc: 'Тихий серый перелив по краю',
        icon: 'waves', rarity: 'common', price: 1800,
        borderColor: '#CBD5E1', glowColor: 'rgba(203, 213, 225, 0.25)',
        pattern: 'shimmer', color2: '#94A3B8', shimmer: 'rgba(203, 213, 225, 0.20)',
    },
    // ── Редкие ────────────────────────────────────────────────
    frame_cyan: {
        id: 'frame_cyan', name: 'Кибер-обод', desc: 'Холодная неоновая окантовка',
        icon: 'orbit', rarity: 'rare', price: 3500,
        borderColor: '#22D3EE', glowColor: 'rgba(34, 211, 238, 0.35)',
        pattern: 'neon', color2: '#0EA5E9', shimmer: 'rgba(34, 211, 238, 0.20)',
    },
    frame_ocean: {
        id: 'frame_ocean', name: 'Океанская волна', desc: 'Глубина и прибой в рамке',
        icon: 'waves', rarity: 'rare', price: 4200,
        borderColor: '#38BDF8', glowColor: 'rgba(56, 189, 248, 0.35)',
        pattern: 'shift', color2: '#2DD4BF', shimmer: 'rgba(56, 189, 248, 0.20)',
    },
    frame_emerald: {
        id: 'frame_emerald', name: 'Изумрудный неон', desc: 'Дорогой зелёный свет',
        icon: 'gem', rarity: 'rare', price: 5000,
        borderColor: '#34D399', glowColor: 'rgba(52, 211, 153, 0.38)',
        pattern: 'neon', color2: '#10B981', shimmer: 'rgba(52, 211, 153, 0.22)',
    },
    frame_ruby: {
        id: 'frame_ruby', name: 'Рубиновый кант', desc: 'Огненный красный контур',
        icon: 'heart', rarity: 'rare', price: 5800,
        borderColor: '#F87171', glowColor: 'rgba(248, 113, 113, 0.38)',
        pattern: 'neon', color2: '#EF4444', shimmer: 'rgba(248, 113, 113, 0.22)',
    },
    frame_amber: {
        id: 'frame_amber', name: 'Янтарная рамка', desc: 'Медовое свечение по краю',
        icon: 'sun', rarity: 'rare', price: 6500,
        borderColor: '#FBBF24', glowColor: 'rgba(251, 191, 36, 0.32)',
        pattern: 'shimmer', color2: '#F59E0B', shimmer: 'rgba(251, 191, 36, 0.20)',
    },
    frame_sapphire: {
        id: 'frame_sapphire', name: 'Сапфировый лёд', desc: 'Хрустальная синяя кромка',
        icon: 'snowflake', rarity: 'rare', price: 7200,
        borderColor: '#60A5FA', glowColor: 'rgba(96, 165, 250, 0.35)',
        pattern: 'ice', color2: '#3B82F6', shimmer: 'rgba(96, 165, 250, 0.20)',
    },
    // ── Эпические ─────────────────────────────────────────────
    frame_violet: {
        id: 'frame_violet', name: 'Астральный контур', desc: 'Фиолетовое свечение и акцент',
        icon: 'sparkles', rarity: 'epic', price: 12000,
        borderColor: '#A855F7', glowColor: 'rgba(168, 85, 247, 0.42)',
        pattern: 'neon', color2: '#7C3AED', shimmer: 'rgba(168, 85, 247, 0.24)',
    },
    frame_aurora: {
        id: 'frame_aurora', name: 'Полярное сияние', desc: 'Северное зрение в ободке',
        icon: 'orbit', rarity: 'epic', price: 13500,
        borderColor: '#34D399', glowColor: 'rgba(167, 139, 250, 0.38)',
        pattern: 'shimmer', color2: '#A78BFA', shimmer: 'rgba(167, 139, 250, 0.22)',
    },
    frame_plasma: {
        id: 'frame_plasma', name: 'Плазменный разряд', desc: 'Электрический перелив рамки',
        icon: 'zap', rarity: 'epic', price: 15000,
        borderColor: '#E879F9', glowColor: 'rgba(232, 121, 249, 0.42)',
        pattern: 'plasma', color2: '#22D3EE', shimmer: 'rgba(232, 121, 249, 0.24)',
    },
    frame_obsidian: {
        id: 'frame_obsidian', name: 'Обсидиановая бездна', desc: 'Тёмный камень и пурпурный свет',
        icon: 'orbit', rarity: 'epic', price: 16500,
        borderColor: '#6D28D9', glowColor: 'rgba(109, 40, 217, 0.45)',
        pattern: 'void', color2: '#4C1D95', shimmer: 'rgba(109, 40, 217, 0.22)',
    },
    frame_solaris: {
        id: 'frame_solaris', name: 'Солнечная корона', desc: 'Жаркое золотое пламя',
        icon: 'sun', rarity: 'epic', price: 18000,
        borderColor: '#FB923C', glowColor: 'rgba(251, 146, 60, 0.45)',
        pattern: 'flame', color2: '#FBBF24', shimmer: 'rgba(251, 146, 60, 0.24)',
    },
    frame_nebula: {
        id: 'frame_nebula', name: 'Туманность', desc: 'Звёздная пыль по периметру',
        icon: 'star', rarity: 'epic', price: 19500,
        borderColor: '#C084FC', glowColor: 'rgba(192, 132, 252, 0.40)',
        pattern: 'sparkle', color2: '#F472B6', shimmer: 'rgba(192, 132, 252, 0.22)',
    },
    // ── Легендарные ───────────────────────────────────────────
    frame_gold: {
        id: 'frame_gold', name: 'Корона Хайпа', desc: 'Золотой венец для топ-строителей',
        icon: 'crown', rarity: 'legendary', price: 32000,
        borderColor: '#FBBF24', glowColor: 'rgba(251, 191, 36, 0.48)',
        pattern: 'royal', color2: '#F59E0B', shimmer: 'rgba(251, 191, 36, 0.26)',
    },
    frame_rainbow: {
        id: 'frame_rainbow', name: 'Радужный венец', desc: 'Все цвета сразу',
        icon: 'palette', rarity: 'legendary', price: 40000,
        borderColor: '#F87171', glowColor: 'rgba(248, 113, 113, 0.40)',
        pattern: 'rainbow', color2: '#A78BFA', shimmer: 'rgba(255, 255, 255, 0.24)',
    },
    frame_phoenix: {
        id: 'frame_phoenix', name: 'Перо феникса', desc: 'Возрождение в огне',
        icon: 'flame', rarity: 'legendary', price: 48000,
        borderColor: '#F97316', glowColor: 'rgba(249, 115, 22, 0.50)',
        pattern: 'flame', color2: '#EF4444', shimmer: 'rgba(249, 115, 22, 0.26)',
    },
    frame_frost: {
        id: 'frame_frost', name: 'Ледяной венец', desc: 'Вечная мерзлота в обрамлении',
        icon: 'snowflake', rarity: 'legendary', price: 56000,
        borderColor: '#7DD3FC', glowColor: 'rgba(125, 211, 252, 0.45)',
        pattern: 'ice', color2: '#38BDF8', shimmer: 'rgba(125, 211, 252, 0.26)',
    },
    frame_void: {
        id: 'frame_void', name: 'Владыка пустоты', desc: 'Тьма и фиолетовая аура',
        icon: 'orbit', rarity: 'legendary', price: 64000,
        borderColor: '#7C3AED', glowColor: 'rgba(124, 58, 237, 0.50)',
        pattern: 'void', color2: '#5B21B6', shimmer: 'rgba(124, 58, 237, 0.26)',
    },
    frame_celestial: {
        id: 'frame_celestial', name: 'Небесный трон', desc: 'Звёзды и золото нации',
        icon: 'crown', rarity: 'legendary', price: 72000,
        borderColor: '#FDE68A', glowColor: 'rgba(251, 191, 36, 0.55)',
        pattern: 'celestial', color2: '#FBBF24', shimmer: 'rgba(253, 230, 138, 0.28)',
    },
};

// ================= ТИТУЛЫ ПРОФИЛЯ =================
export const PROFILE_TITLES = {
    title_builder: {
        id: 'title_builder',
        name: 'Строитель',
        desc: 'Стартовый титул архитектора',
        icon: 'building',
        rarity: 'common',
        price: 0,
        badgeColor: '#94A3B8',
    },
    title_sniper: {
        id: 'title_sniper',
        name: 'Мастер Идеала',
        desc: 'Для тех, кто бьёт точно в центр',
        icon: 'target',
        rarity: 'rare',
        price: 4000,
        badgeColor: '#38BDF8',
    },
    title_storm: {
        id: 'title_storm',
        name: 'Повелитель Шторма',
        desc: 'Не боится скорости и турбулентности',
        icon: 'zap',
        rarity: 'epic',
        price: 14500,
        badgeColor: '#C084FC',
    },
    title_overlord: {
        id: 'title_overlord',
        name: 'Легенда Башни',
        desc: 'Высший статус в рейтинге',
        icon: 'crown',
        rarity: 'legendary',
        price: 38000,
        badgeColor: '#FBBF24',
    },
};

// ================= КОНТЕЙНЕРЫ ЗА МОНЕТЫ =================
export const COIN_CRATES = {
    common: {
        id: 'common',
        name: 'Обычный контейнер',
        desc: 'Скины, монеты, XP и осколки перековки',
        icon: 'box',
        price: 600,
        accent: '#94A3B8',
    },
    rare: {
        id: 'rare',
        name: 'Редкий контейнер',
        desc: 'Повышенный шанс редких предметов и осколков',
        icon: 'gem',
        price: 2400,
        accent: '#38BDF8',
    },
    epic: {
        id: 'epic',
        name: 'Эпический контейнер',
        desc: 'Шанс на 3 эксклюзивных эпических скина',
        icon: 'sparkles',
        price: 8500,
        accent: '#C084FC',
    },
    legendary: {
        id: 'legendary',
        name: 'Легендарный контейнер',
        desc: 'Шанс на 3 эксклюзивных легендарных скина',
        icon: 'crown',
        price: 24000,
        accent: '#FBBF24',
    },
};

// ================= ОФЛАЙН-СТРОЙКА (БАЗОВЫЙ ЛИМИТ 1 ЧАС) =================
export const OFFLINE_CONFIG = {
    baseCapMinutes: 60,        // 1 час по умолчанию
    capStepMinutes: 30,        // +30 мин за уровень хранилища
    maxCapLevel: 10,           // до 6 часов при макс. уровне
    baseCoinsPerHour: 120,     // базовая скорость в час
    incomeStepCoinsPerHour: 45,
    maxIncomeLevel: 10,
};

export function getOfflineCapMinutes(capLevel = 0) {
    const lvl = Math.max(0, Math.min(OFFLINE_CONFIG.maxCapLevel, Number(capLevel) || 0));
    return OFFLINE_CONFIG.baseCapMinutes + lvl * OFFLINE_CONFIG.capStepMinutes;
}

export function getOfflineCapUpgradeCost(capLevel = 0) {
    const lvl = Math.max(0, Number(capLevel) || 0);
    return Math.round(1200 * Math.pow(1.45, lvl));
}

export function getOfflineRatePerHour(incomeLevel = 0) {
    const lvl = Math.max(0, Math.min(OFFLINE_CONFIG.maxIncomeLevel, Number(incomeLevel) || 0));
    return OFFLINE_CONFIG.baseCoinsPerHour + lvl * OFFLINE_CONFIG.incomeStepCoinsPerHour;
}

export function getOfflineRateUpgradeCost(incomeLevel = 0) {
    const lvl = Math.max(0, Number(incomeLevel) || 0);
    return Math.round(1500 * Math.pow(1.48, lvl));
}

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
    { type: 'perfect',       text: 'Идеалов',             target: 5,  reward: 25 },
    { type: 'perfect',       text: 'Идеалов',             target: 12, reward: 50 },
    { type: 'perfect',       text: 'Снайперская серия',   target: 20, reward: 85 },
    { type: 'combo',         text: 'Серия комбо',         target: 4,  reward: 35 },
    { type: 'combo',         text: 'Серия комбо',         target: 7,  reward: 65 },
    { type: 'combo',         text: 'Ритм-машина',         target: 11, reward: 110 },
    { type: 'stack',         text: 'Этажей за игру',      target: 20, reward: 35 },
    { type: 'stack',         text: 'Этажей за игру',      target: 40, reward: 70 },
    { type: 'stack',         text: 'Высотная башня',      target: 65, reward: 115 },
    { type: 'score_run',     text: 'Очков за забег',      target: 35, reward: 40 },
    { type: 'score_run',     text: 'Рекордный рывок',     target: 75, reward: 85 },
    { type: 'games',         text: 'Сыграй игр',          target: 3,  reward: 30 },
    { type: 'games',         text: 'Марафон строек',      target: 6,  reward: 65 },
    { type: 'fury',          text: 'Активируй Ярость',    target: 1,  reward: 40 },
    { type: 'fury',          text: 'Двойная Ярость',      target: 2,  reward: 85 },
    { type: 'golden',        text: 'Золотых идеалов',     target: 2,  reward: 45 },
    { type: 'golden',        text: 'Охота за золотом',    target: 5,  reward: 95 },
    { type: 'bomb',          text: 'Бомб идеально',       target: 1,  reward: 50 },
    { type: 'bomb',          text: 'Хладнокровный сапёр', target: 3,  reward: 110 },
    { type: 'cut',           text: 'Срезов блока',        target: 8,  reward: 25 },
    { type: 'cut',           text: 'Точный срез края',    target: 16, reward: 55 },
    { type: 'clean_score',   text: 'Очков без бустов',    target: 25, reward: 45 },
    { type: 'clean_score',   text: 'Чистое мастерство',   target: 55, reward: 95 },
    { type: 'time_game',     text: 'Игр «На время»',      target: 1,  reward: 35 },
    { type: 'storm_score',   text: 'Очков в «Шторме»',    target: 20, reward: 50 },
    { type: 'storm_score',   text: 'Буря очков',          target: 45, reward: 100 },
    { type: 'mirror_score',  text: 'Очков в «Зеркале»',   target: 20, reward: 50 },
    { type: 'mirror_score',  text: 'Мастер отражений',    target: 45, reward: 100 },
    { type: 'antigrav_rot',  text: 'Поворотов камеры',    target: 1,  reward: 45 },
    { type: 'antigrav_rot',  text: 'Орбитальный вираж',   target: 3,  reward: 105 },
    { type: 'powerup_use',   text: 'Используй буст',      target: 1,  reward: 30 },
    { type: 'contract_win',  text: 'Выполни контракт',    target: 1,  reward: 60 },
    { type: 'perfect_start', text: 'Идеалов со старта',   target: 4,  reward: 45 },
    { type: 'width_grow',    text: 'Расширь башню',       target: 1,  reward: 40 },
    { type: 'perfect',       text: 'Точная серия',        target: 30, reward: 120 },
    { type: 'perfect_run',   text: 'Идеалов за забег',    target: 8,  reward: 55 },
    { type: 'perfect_run',   text: 'Безупречный забег',   target: 14, reward: 105 },
    { type: 'tight_perfect', text: 'Попаданий «в яблочко»', target: 3, reward: 60 },
    { type: 'tight_perfect', text: 'Ювелирный удар',      target: 6,  reward: 120 },
    { type: 'combo',         text: 'Комбо-шторм',         target: 15, reward: 135 },
    { type: 'stack',         text: 'Небоскрёб за игру',   target: 80, reward: 135 },
    { type: 'score_run',     text: 'Мощный забег',        target: 120, reward: 120 },
    { type: 'games',         text: 'Игровой марафон',     target: 10, reward: 95 },
    { type: 'fury',          text: 'Тройная Ярость',      target: 3,  reward: 115 },
    { type: 'golden',        text: 'Золотая коллекция',   target: 8,  reward: 130 },
    { type: 'bomb',          text: 'Мастер сапёр',        target: 5,  reward: 150 },
    { type: 'secret',        text: 'Охотник за тайнами',  target: 3,  reward: 85 },
    { type: 'secret',        text: 'Коллекционер тайн',   target: 5,  reward: 140 },
    { type: 'cut',           text: 'Ювелирный срез',      target: 28, reward: 90 },
    { type: 'clean_score',   text: 'Идеально чисто',      target: 85, reward: 130 },
    { type: 'time_game',     text: 'Гонка со временем',   target: 3,  reward: 85 },
    { type: 'storm_score',   text: 'Сердце бури',         target: 70, reward: 135 },
    { type: 'mirror_score',  text: 'Зеркальный зал',      target: 70, reward: 135 },
    { type: 'antigrav_rot',  text: 'Космический пируэт',  target: 5,  reward: 135 },
    { type: 'powerup_use',   text: 'Бустер-мания',        target: 5,  reward: 70 },
    { type: 'contract_win',  text: 'Двойной контракт',    target: 2,  reward: 110 },
    { type: 'contract_win',  text: 'Контрактный король',  target: 3,  reward: 160 },
    { type: 'perfect_start', text: 'Разгон со старта',    target: 7,  reward: 95 },
    { type: 'width_grow',    text: 'Широкий размах',      target: 3,  reward: 90 },
    { type: 'width_grow',    text: 'Империя ширины',      target: 5,  reward: 135 },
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