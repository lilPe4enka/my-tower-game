// contracts.js — общие и режимные контракты (Классика, На время, Шторм, Зеркальный, Антигравитация)

export const CONTRACTS = [
    // ================= ОБЩИЕ =================
    {
        id: 'combo_6',
        modes: ['classic', 'time', 'storm', 'mirror', 'antigravity'],
        icon: 'flame',
        name: 'Горячая рука',
        desc: 'Собери серию комбо x6 подряд',
        metric: 'combo',
        target: 6,
        stake: 60,
        reward: 170,
        noPowerups: false,
    },
    {
        id: 'perfect_10',
        modes: ['classic', 'time', 'storm', 'mirror', 'antigravity'],
        icon: 'target',
        name: 'Десятка в яблочко',
        desc: 'Сделай 10 идеальных попаданий за забег',
        metric: 'runPerfects',
        target: 10,
        stake: 80,
        reward: 230,
        noPowerups: false,
    },
    {
        id: 'fury_twice',
        modes: ['classic', 'time', 'storm', 'mirror', 'antigravity'],
        icon: 'zap',
        name: 'Двойная ярость',
        desc: 'Активируй режим Ярости 2 раза за забег',
        metric: 'runFury',
        target: 2,
        stake: 150,
        reward: 460,
        noPowerups: false,
    },

    // ================= КЛАССИКА =================
    {
        id: 'classic_height_35',
        modes: ['classic'],
        icon: 'building',
        name: 'Высотный подряд',
        desc: 'Построй башню высотой 35 этажей',
        metric: 'floors',
        target: 35,
        stake: 100,
        reward: 290,
        noPowerups: false,
    },
    {
        id: 'classic_clean_45',
        modes: ['classic'],
        icon: 'shield',
        name: 'Чистый архитектор',
        desc: 'Набери 45 очков без бустов',
        metric: 'score',
        target: 45,
        stake: 140,
        reward: 420,
        noPowerups: true,
    },
    {
        id: 'classic_sniper_start',
        modes: ['classic'],
        icon: 'gem',
        name: 'Идеальный фундамент',
        desc: 'Сделай 8 идеалов подряд с самого старта',
        metric: 'startPerfects',
        target: 8,
        stake: 180,
        reward: 560,
        noPowerups: true,
    },
    {
        id: 'classic_skyscraper_90',
        modes: ['classic'],
        icon: 'crown',
        name: 'Небоскрёб',
        desc: 'Набери 90 очков за один забег',
        metric: 'score',
        target: 90,
        stake: 260,
        reward: 780,
        noPowerups: false,
    },

    // ================= НА ВРЕМЯ =================
    {
        id: 'time_sprint_35',
        modes: ['time'],
        icon: 'clock',
        name: 'Спринт на минуту',
        desc: 'Набери 35 очков в режиме «На время»',
        metric: 'score',
        target: 35,
        stake: 90,
        reward: 260,
        noPowerups: false,
    },
    {
        id: 'time_lord_12',
        modes: ['time'],
        icon: 'sparkles',
        name: 'Повелитель секунд',
        desc: 'Добудь +24 сек за идеалы (12 идеалов)',
        metric: 'runPerfects',
        target: 12,
        stake: 130,
        reward: 390,
        noPowerups: false,
    },
    {
        id: 'time_lightning_65',
        modes: ['time'],
        icon: 'zap',
        name: 'Молниеносный',
        desc: 'Набери 65 очков без бустов',
        metric: 'score',
        target: 65,
        stake: 220,
        reward: 680,
        noPowerups: true,
    },

    // ================= ШТОРМ =================
    {
        id: 'storm_hold_25',
        modes: ['storm'],
        icon: 'wind',
        name: 'Против урагана',
        desc: 'Удержи башню до 25 этажей в «Шторме»',
        metric: 'floors',
        target: 25,
        stake: 110,
        reward: 330,
        noPowerups: false,
    },
    {
        id: 'storm_calm_eye',
        modes: ['storm'],
        icon: 'target',
        name: 'Око бури',
        desc: 'Собери комбо x7 под порывами ветра',
        metric: 'combo',
        target: 7,
        stake: 160,
        reward: 490,
        noPowerups: false,
    },
    {
        id: 'storm_tamer_55',
        modes: ['storm'],
        icon: 'shield',
        name: 'Укротитель стихии',
        desc: 'Набери 55 очков в «Шторме» без бустов',
        metric: 'score',
        target: 55,
        stake: 240,
        reward: 740,
        noPowerups: true,
    },

    // ================= ЗЕРКАЛЬНЫЙ =================
    {
        id: 'mirror_reflex_25',
        modes: ['mirror'],
        icon: 'mirror',
        name: 'Обратный отсчёт',
        desc: 'Набери 25 очков в «Зеркальном»',
        metric: 'score',
        target: 25,
        stake: 100,
        reward: 300,
        noPowerups: false,
    },
    {
        id: 'mirror_rhythm_8',
        modes: ['mirror'],
        icon: 'sparkles',
        name: 'Зеркальный ритм',
        desc: 'Собери комбо x8 в «Зеркальном»',
        metric: 'combo',
        target: 8,
        stake: 170,
        reward: 520,
        noPowerups: false,
    },
    {
        id: 'mirror_pure_50',
        modes: ['mirror'],
        icon: 'crown',
        name: 'Властелин отражений',
        desc: 'Набери 50 очков в «Зеркальном» без бустов',
        metric: 'score',
        target: 50,
        stake: 230,
        reward: 710,
        noPowerups: true,
    },

    // ================= АНТИГРАВИТАЦИЯ =================
    {
        id: 'antigrav_orbit_2',
        modes: ['antigravity'],
        icon: 'orbit',
        name: 'Полный разворот',
        desc: 'Переживи 2 поворота камеры (30 этажей)',
        metric: 'rotations',
        target: 2,
        stake: 130,
        reward: 390,
        noPowerups: false,
    },
    {
        id: 'antigrav_zero_g',
        modes: ['antigravity'],
        icon: 'rocket',
        name: 'Снайпер невесомости',
        desc: 'Сделай 14 идеалов в «Антигравитации»',
        metric: 'runPerfects',
        target: 14,
        stake: 180,
        reward: 540,
        noPowerups: false,
    },
    {
        id: 'antigrav_cosmos_70',
        modes: ['antigravity'],
        icon: 'star',
        name: 'Космический подряд',
        desc: 'Набери 70 очков в «Антигравитации» без бустов',
        metric: 'score',
        target: 70,
        stake: 280,
        reward: 880,
        noPowerups: true,
    },
];

export const SEASONAL_CONTRACTS = [
    { id: 'season_height_60', modes: ['classic'], icon: 'tower', name: 'Зимняя высота', desc: 'Построй башню на 60 этажей за сезон', metric: 'floors', target: 60, stake: 500, reward: 2200, seasonal: true },
    { id: 'season_perfect_30', modes: ['classic','time','storm','mirror','antigravity'], icon: 'target', name: 'Идеальная серия', desc: 'Собери серию из 30 идеалов', metric: 'runPerfects', target: 30, stake: 650, reward: 2600, seasonal: true },
    { id: 'season_combo_25', modes: ['classic','time','storm','mirror','antigravity'], icon: 'zap', name: 'Гроза комбо', desc: 'Достигни комбо x25', metric: 'combo', target: 25, stake: 700, reward: 2800, seasonal: true },
    { id: 'season_score_120', modes: ['classic','time','storm','mirror','antigravity'], icon: 'trophy', name: 'Сезонный рекорд', desc: 'Набери 120 очков в одном забеге', metric: 'score', target: 120, stake: 900, reward: 3800, seasonal: true },
    { id: 'season_fury_3', modes: ['classic','time','storm','mirror','antigravity'], icon: 'flame', name: 'Три вспышки ярости', desc: 'Активируй Ярость 3 раза', metric: 'runFury', target: 3, stake: 750, reward: 3200, seasonal: true },
];

// ================= КОНТРАКТ ДНЯ =================
// Бесплатный ежедневный контракт с гарантированной наградой: выбирается детерминированно по дате,
// выполняется один раз в день. Даёт причину заходить в игру ежедневно.
export const DAILY_CONTRACTS = [
    { id: 'daily_score_30', modes: ['classic', 'time', 'storm', 'mirror', 'antigravity'], icon: 'tower', name: 'Ежедневный рывок', desc: 'Набери 30 очков за один забег', metric: 'score', target: 30, stake: 0, reward: 200, daily: true },
    { id: 'daily_combo_10', modes: ['classic', 'time', 'storm', 'mirror', 'antigravity'], icon: 'flame', name: 'Ежедневная серия', desc: 'Собери серию комбо x10', metric: 'combo', target: 10, stake: 0, reward: 220, daily: true },
    { id: 'daily_perfect_12', modes: ['classic', 'time', 'storm', 'mirror', 'antigravity'], icon: 'target', name: 'Ежедневный снайпер', desc: 'Сделай 12 идеальных попаданий', metric: 'runPerfects', target: 12, stake: 0, reward: 240, daily: true },
    { id: 'daily_floors_25', modes: ['classic', 'time', 'storm', 'mirror', 'antigravity'], icon: 'building', name: 'Ежедневная высота', desc: 'Построй башню на 25 этажей', metric: 'floors', target: 25, stake: 0, reward: 210, daily: true },
];

export function getDailyContractId(date = new Date()) {
    const dayIndex = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
    return DAILY_CONTRACTS[dayIndex % DAILY_CONTRACTS.length].id;
}

export function getDailyContract(date = new Date()) {
    const id = getDailyContractId(date);
    return DAILY_CONTRACTS.find(c => c.id === id) || DAILY_CONTRACTS[0];
}

export function getContractById(id) {
    if (!id) return null;
    return [...CONTRACTS, ...SEASONAL_CONTRACTS, ...DAILY_CONTRACTS].find(c => c.id === id) || null;
}

export function getContractsForMode(mode) {
    const all = [...CONTRACTS, ...SEASONAL_CONTRACTS];
    const specific = all.filter(c => c.modes.includes(mode) && c.modes.length === 1);
    const shared = all.filter(c => c.modes.includes(mode) && c.modes.length > 1);
    return [...specific, ...shared];
}

export function getContractReward(contract, rewardMult = 0) {
    if (!contract) return 0;
    return Math.round(contract.reward * (1 + Math.max(0, rewardMult)));
}

export function createContractTracker(contract, rewardMult = 0) {
    return {
        contract,
        current: 0,
        completed: false,
        finalReward: getContractReward(contract, rewardMult),
    };
}

export function updateContractTracker(tracker, state = {}) {
    if (!tracker || tracker.completed) return { justCompleted: false, reward: 0 };
    const { metric, target } = tracker.contract;

    let value = 0;
    if (metric === 'score') value = state.score || 0;
    else if (metric === 'combo') value = state.combo || 0;
    else if (metric === 'runPerfects') value = state.runPerfects || 0;
    else if (metric === 'floors') value = state.floors || 0;
    else if (metric === 'startPerfects') value = state.runStartPerfects || 0;
    else if (metric === 'runFury') value = state.runFury || 0;
    else if (metric === 'rotations') value = state.rotations || 0;

    if (value > tracker.current) {
        tracker.current = Math.min(target, value);
    }

    if (tracker.current >= target) {
        tracker.completed = true;
        return { justCompleted: true, reward: tracker.finalReward };
    }
    return { justCompleted: false, reward: 0 };
}

export function formatContractHUD(tracker) {
    if (!tracker) return '';
    const { name, target } = tracker.contract;
    if (tracker.completed) {
        return `${name}: ВЫПОЛНЕНО (+${tracker.finalReward})`;
    }
    return `${name}: ${tracker.current}/${target}`;
}
