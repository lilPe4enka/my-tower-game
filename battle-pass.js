// battle-pass.js — 12 сезонов БП (с 01.12.2026), 50 уровней, базовая и премиум ветки, сезонные задачи

import { safeGetItem, safeSetItem } from './utils.js?v=18';
import { SKINS, POWERUP_DEFS } from './game-data.js?v=40';

export const BP_MAX_LEVEL = 50;
export const BP_XP_PER_LEVEL = 100;
export const BP_PREMIUM_PRICE = 75000;
export const BP_STARS_PER_PERFECT = 3;

const BP_STORAGE_PREFIX = 'towerBP_v1_';

export const BP_SEASONS = [
    { id: 1,  start: '2026-12-01', end: '2026-12-31', name: 'Ледяная цитадель',    icon: 'snowflake', color: '#38BDF8', baseSkin: 'bp_s1_base',  premSkin: 'bp_s1_prem',  legSkin: 'bp_s1_leg' },
    { id: 2,  start: '2027-01-01', end: '2027-01-31', name: 'Неоновый мегаполис',  icon: 'zap',       color: '#A855F7', baseSkin: 'bp_s2_base',  premSkin: 'bp_s2_prem',  legSkin: 'bp_s2_leg' },
    { id: 3,  start: '2027-02-01', end: '2027-02-28', name: 'Вулканический разлом', icon: 'flame',     color: '#F97316', baseSkin: 'bp_s3_base',  premSkin: 'bp_s3_prem',  legSkin: 'bp_s3_leg' },
    { id: 4,  start: '2027-03-01', end: '2027-03-31', name: 'Цветущий рассвет',    icon: 'flower',    color: '#F472B6', baseSkin: 'bp_s4_base',  premSkin: 'bp_s4_prem',  legSkin: 'bp_s4_leg' },
    { id: 5,  start: '2027-04-01', end: '2027-04-30', name: 'Звёздная обсерватория',icon: 'orbit',   color: '#6366F1', baseSkin: 'bp_s5_base',  premSkin: 'bp_s5_prem',  legSkin: 'bp_s5_leg' },
    { id: 6,  start: '2027-05-01', end: '2027-05-31', name: 'Изумрудная долина',   icon: 'leaf',      color: '#10B981', baseSkin: 'bp_s6_base',  premSkin: 'bp_s6_prem',  legSkin: 'bp_s6_leg' },
    { id: 7,  start: '2027-06-01', end: '2027-06-30', name: 'Солнечный зенит',     icon: 'sun',       color: '#FBBF24', baseSkin: 'bp_s7_base',  premSkin: 'bp_s7_prem',  legSkin: 'bp_s7_leg' },
    { id: 8,  start: '2027-07-01', end: '2027-07-31', name: 'Океанская бездна',    icon: 'waves',     color: '#06B6D4', baseSkin: 'bp_s8_base',  premSkin: 'bp_s8_prem',  legSkin: 'bp_s8_leg' },
    { id: 9,  start: '2027-08-01', end: '2027-08-31', name: 'Грозовой фронт',      icon: 'zap',       color: '#3B82F6', baseSkin: 'bp_s9_base',  premSkin: 'bp_s9_prem',  legSkin: 'bp_s9_leg' },
    { id: 10, start: '2027-09-01', end: '2027-09-30', name: 'Золотой листопад',    icon: 'sparkles',  color: '#D97706', baseSkin: 'bp_s10_base', premSkin: 'bp_s10_prem', legSkin: 'bp_s10_leg' },
    { id: 11, start: '2027-10-01', end: '2027-10-31', name: 'Сумеречный замок',    icon: 'crown',     color: '#8B5CF6', baseSkin: 'bp_s11_base', premSkin: 'bp_s11_prem', legSkin: 'bp_s11_leg' },
    { id: 12, start: '2027-11-01', end: '2027-11-30', name: 'Звёздный финал',      icon: 'star',      color: '#EC4899', baseSkin: 'bp_s12_base', premSkin: 'bp_s12_prem', legSkin: 'bp_s12_leg' },
];

const SEASON_TASK_TEMPLATES = [
    { key: 'perfects',   icon: 'target',  text: 'Сделай {target} идеальных попаданий за сезон',      targets: [90, 110, 130, 150], stars: 240 },
    { key: 'scoreSum',   icon: 'trophy',  text: 'Набери суммарно {target} очков во всех режимах',   targets: [800, 1000, 1200, 1500], stars: 260 },
    { key: 'maxCombo',   icon: 'flame',   text: 'Достигни серии комбо x{target} за один забег',     targets: [7, 9, 11, 13], stars: 220 },
    { key: 'gamesPlayed',icon: 'gamepad', text: 'Сыграй {target} забегов в любом режиме',          targets: [18, 22, 26, 30], stars: 200 },
    { key: 'duelsWon',   icon: 'swords',  text: 'Выиграй {target} дуэлей или закрой {target} контрактов', targets: [2, 3, 4, 5], stars: 300 },
    { key: 'furyCount',  icon: 'zap',     text: 'Активируй режим Ярости {target} раз за сезон',    targets: [5, 7, 9, 12], stars: 250 },
];

const POWERUP_KEYS = Object.keys(POWERUP_DEFS);

function parseLocalDate(str) {
    const [y, m, d] = String(str || '').split('-').map(Number);
    return new Date(y || 2026, (m || 12) - 1, d || 1, 0, 0, 0, 0);
}

export function getActiveBPSeason(nowDate = new Date()) {
    const t = new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate()).getTime();
    for (let i = 0; i < BP_SEASONS.length; i++) {
        const s = BP_SEASONS[i];
        const startMs = parseLocalDate(s.start).getTime();
        const endMs = parseLocalDate(s.end).getTime() + 86399999;
        if (t >= startMs && t <= endMs) {
            const daysLeft = Math.max(1, Math.ceil((endMs - Date.now()) / 86400000));
            return { ...s, index: i, daysLeft };
        }
    }
    const firstStart = parseLocalDate(BP_SEASONS[0].start).getTime();
    if (t < firstStart) {
        return { ...BP_SEASONS[0], index: 0, daysLeft: 31 };
    }
    const last = BP_SEASONS[BP_SEASONS.length - 1];
    return { ...last, index: BP_SEASONS.length - 1, daysLeft: 1 };
}

export function buildSeasonRewards(season) {
    const powerupCycle = POWERUP_KEYS.length > 0 ? POWERUP_KEYS : ['focus', 'multiplier', 'foundation', 'luck'];
    const levels = [];

    for (let lvl = 1; lvl <= BP_MAX_LEVEL; lvl++) {
        // Базовая ветка
        let baseReward;
        if (lvl === 10 || lvl === 25 || lvl === 40) {
            baseReward = { type: 'skin', skinId: season.baseSkin };
        } else if (lvl === 20 || lvl === 40) {
            baseReward = { type: 'chest', rare: true };
        } else if (lvl % 5 === 0) {
            baseReward = { type: 'chest', rare: false };
        } else if (lvl % 3 === 0) {
            const puKey = powerupCycle[(lvl + season.id) % powerupCycle.length];
            baseReward = { type: 'powerup', powerup: puKey, count: lvl >= 30 ? 2 : 1 };
        } else {
            const coinsAmt = 90 + lvl * 4;
            baseReward = { type: 'coins', amount: coinsAmt };
        }

        // Премиум ветка
        let premReward;
        if (lvl === BP_MAX_LEVEL) {
            premReward = { type: 'skin', skinId: season.legSkin, wheelSpins: 2 };
        } else if (lvl === 15 || lvl === 35) {
            premReward = { type: 'skin', skinId: season.premSkin };
        } else if (lvl % 10 === 0) {
            premReward = { type: 'wheel_spin', spins: lvl >= 30 ? 2 : 1 };
        } else if (lvl % 4 === 0) {
            const puKey = powerupCycle[(lvl * 2 + season.id) % powerupCycle.length];
            premReward = { type: 'powerup', powerup: puKey, count: lvl >= 24 ? 3 : 2 };
        } else {
            const coinsAmt = 360 + lvl * 14;
            premReward = { type: 'coins', amount: coinsAmt };
        }

        levels.push({
            level: lvl,
            requiredStars: lvl * BP_XP_PER_LEVEL,
            base: baseReward,
            premium: premReward,
        });
    }

    return levels;
}

export function formatBPRewardLabel(reward) {
    if (!reward) return '';
    if (reward.type === 'coins') return `+${reward.amount} монет`;
    if (reward.type === 'powerup') {
        const def = POWERUP_DEFS[reward.powerup];
        return `${def ? def.name : 'Буст'} x${reward.count || 1}`;
    }
    if (reward.type === 'chest') return reward.rare ? 'Редкий сундук' : 'Сундук';
    if (reward.type === 'wheel_spin') return `+${reward.spins || 1} спин Колеса`;
    if (reward.type === 'skin') {
        const sk = SKINS[reward.skinId];
        return `Облик «${sk ? sk.name : reward.skinId}»`;
    }
    return '';
}

function createInitialTasks(seasonId) {
    return SEASON_TASK_TEMPLATES.map((tpl, idx) => {
        const target = tpl.targets[(seasonId + idx) % tpl.targets.length];
        return {
            id: `s${seasonId}_${tpl.key}_${idx}`,
            key: tpl.key,
            icon: tpl.icon,
            text: tpl.text.replaceAll('{target}', String(target)),
            target,
            current: 0,
            stars: tpl.stars,
            claimed: false,
        };
    });
}

function createDefaultBPState(seasonId) {
    return {
        seasonId,
        stars: 0,
        premiumUnlocked: false,
        claimedBase: [],
        claimedPremium: [],
        tasks: createInitialTasks(seasonId),
    };
}

export function loadBPState(seasonId) {
    const key = `${BP_STORAGE_PREFIX}${seasonId}`;
    const raw = safeGetItem(key, null);
    const def = createDefaultBPState(seasonId);
    if (!raw || typeof raw !== 'object') return def;

    const claimedBase = Array.isArray(raw.claimedBase)
        ? raw.claimedBase.map(Number).filter(n => Number.isInteger(n) && n >= 1 && n <= BP_MAX_LEVEL)
        : [];
    const claimedPremium = Array.isArray(raw.claimedPremium)
        ? raw.claimedPremium.map(Number).filter(n => Number.isInteger(n) && n >= 1 && n <= BP_MAX_LEVEL)
        : [];

    const tasks = Array.isArray(raw.tasks) && raw.tasks.length === def.tasks.length
        ? def.tasks.map((dTask, i) => {
            const saved = raw.tasks[i] || {};
            const cur = Math.max(0, Math.min(dTask.target, Number(saved.current) || 0));
            const claimed = Boolean(saved.claimed) && cur >= dTask.target;
            return { ...dTask, current: cur, claimed };
        })
        : def.tasks;

    return {
        seasonId,
        stars: Math.max(0, Math.min(BP_MAX_LEVEL * BP_XP_PER_LEVEL, Number(raw.stars) || 0)),
        premiumUnlocked: Boolean(raw.premiumUnlocked),
        claimedBase,
        claimedPremium,
        tasks,
    };
}

export function saveBPState(state) {
    if (!state || !state.seasonId) return false;
    return safeSetItem(`${BP_STORAGE_PREFIX}${state.seasonId}`, state);
}

export function getBPLevelInfo(stars) {
    const safeStars = Math.max(0, Number(stars) || 0);
    const maxStars = BP_MAX_LEVEL * BP_XP_PER_LEVEL;
    const clamped = Math.min(maxStars, safeStars);
    const level = Math.min(BP_MAX_LEVEL, Math.floor(clamped / BP_XP_PER_LEVEL));
    const intoLevel = clamped >= maxStars ? BP_XP_PER_LEVEL : (clamped % BP_XP_PER_LEVEL);
    return {
        level,
        stars: clamped,
        maxStars,
        intoLevel,
        neededForNext: clamped >= maxStars ? 0 : BP_XP_PER_LEVEL,
        progressPct: clamped >= maxStars ? 100 : Math.round((intoLevel / BP_XP_PER_LEVEL) * 100),
    };
}

export function addBPStars(state, amount) {
    if (!state) return 0;
    const add = Math.max(0, Math.round(Number(amount) || 0));
    if (add <= 0) return 0;
    const maxStars = BP_MAX_LEVEL * BP_XP_PER_LEVEL;
    const before = state.stars || 0;
    state.stars = Math.min(maxStars, before + add);
    saveBPState(state);
    return state.stars - before;
}

export function updateBPSeasonTasks(state, eventType, value = 1, isMax = false) {
    if (!state || !Array.isArray(state.tasks)) return false;
    let changed = false;
    for (const task of state.tasks) {
        if (task.key !== eventType || task.claimed) continue;
        const prev = task.current;
        if (isMax) {
            task.current = Math.max(prev, Math.min(task.target, Number(value) || 0));
        } else {
            task.current = Math.min(task.target, prev + (Number(value) || 0));
        }
        if (task.current !== prev) changed = true;
    }
    if (changed) saveBPState(state);
    return changed;
}

export function claimBPSeasonTask(state, taskId) {
    if (!state || !Array.isArray(state.tasks)) return { success: false, starsAdded: 0 };
    const task = state.tasks.find(t => t.id === taskId);
    if (!task || task.claimed || task.current < task.target) {
        return { success: false, starsAdded: 0 };
    }
    task.claimed = true;
    const added = addBPStars(state, task.stars);
    saveBPState(state);
    return { success: true, starsAdded: added, task };
}

export function getBPClaimableCount(state) {
    if (!state) return 0;
    const info = getBPLevelInfo(state.stars);
    let count = 0;

    for (let lvl = 1; lvl <= info.level; lvl++) {
        if (!state.claimedBase.includes(lvl)) count++;
        if (state.premiumUnlocked && !state.claimedPremium.includes(lvl)) count++;
    }
    if (Array.isArray(state.tasks)) {
        for (const t of state.tasks) {
            if (!t.claimed && t.current >= t.target) count++;
        }
    }
    return count;
}

function grantSingleReward(reward, callbacks) {
    if (!reward || !callbacks) return;
    if (reward.type === 'coins' && typeof callbacks.addCoins === 'function') {
        callbacks.addCoins(reward.amount, { raw: true });
    } else if (reward.type === 'powerup' && typeof callbacks.addPowerup === 'function') {
        callbacks.addPowerup(reward.powerup, reward.count || 1);
    } else if (reward.type === 'chest' && typeof callbacks.addChest === 'function') {
        callbacks.addChest('bp', { rare: Boolean(reward.rare) });
    } else if (reward.type === 'wheel_spin' && typeof callbacks.addWheelSpins === 'function') {
        callbacks.addWheelSpins(reward.spins || 1);
    } else if (reward.type === 'skin' && typeof callbacks.addSkin === 'function') {
        callbacks.addSkin(reward.skinId);
    }
    if (reward.wheelSpins && typeof callbacks.addWheelSpins === 'function') {
        callbacks.addWheelSpins(reward.wheelSpins);
    }
}

export function claimBPLevelReward(state, season, levelNum, track, callbacks) {
    const info = getBPLevelInfo(state.stars);
    if (levelNum < 1 || levelNum > info.level) return { success: false };

    const rewardsList = buildSeasonRewards(season);
    const entry = rewardsList[levelNum - 1];
    if (!entry) return { success: false };

    if (track === 'base') {
        if (state.claimedBase.includes(levelNum)) return { success: false };
        state.claimedBase.push(levelNum);
        grantSingleReward(entry.base, callbacks);
        saveBPState(state);
        return { success: true, label: formatBPRewardLabel(entry.base) };
    }

    if (track === 'premium') {
        if (!state.premiumUnlocked || state.claimedPremium.includes(levelNum)) return { success: false };
        state.claimedPremium.push(levelNum);
        grantSingleReward(entry.premium, callbacks);
        saveBPState(state);
        return { success: true, label: formatBPRewardLabel(entry.premium) };
    }

    return { success: false };
}

export function claimAllAvailableBPRewards(state, season, callbacks) {
    const info = getBPLevelInfo(state.stars);
    const rewardsList = buildSeasonRewards(season);
    let claimedCount = 0;

    for (let lvl = 1; lvl <= info.level; lvl++) {
        const entry = rewardsList[lvl - 1];
        if (!entry) continue;

        if (!state.claimedBase.includes(lvl)) {
            state.claimedBase.push(lvl);
            grantSingleReward(entry.base, callbacks);
            claimedCount++;
        }
        if (state.premiumUnlocked && !state.claimedPremium.includes(lvl)) {
            state.claimedPremium.push(lvl);
            grantSingleReward(entry.premium, callbacks);
            claimedCount++;
        }
    }

    if (claimedCount > 0) saveBPState(state);
    return claimedCount;
}