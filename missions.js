// missions.js — ежедневные миссии с таймером обновления и рероллом

import { safeGetItem, safeSetItem } from './utils.js?v=43';

const MISSIONS_STORAGE_KEY = 'towerDailyMissions';
const MISSIONS_REROLL_KEY = 'towerMissionsRerolls';

export const MISSION_TEMPLATES = [
    { type: 'perfect',       icon: 'target',  text: 'Сделай {target} идеальных попаданий',       targets: [8, 15, 25, 35],       rewards: [{ coins: 45, xp: 30 }, { coins: 80, xp: 55 }, { coins: 130, xp: 90 }, { coins: 180, xp: 120 }] },
    { type: 'combo',         icon: 'flame',   text: 'Достигни серии комбо x{target} за забег',     targets: [4, 6, 8, 12],         rewards: [{ coins: 50, xp: 35 }, { coins: 85, xp: 60 }, { coins: 135, xp: 95 }, { coins: 195, xp: 130 }] },
    { type: 'score',         icon: 'trophy',  text: 'Набери {target} очков за один забег',         targets: [25, 45, 70, 100],     rewards: [{ coins: 55, xp: 40 }, { coins: 95, xp: 65 }, { coins: 150, xp: 105 }, { coins: 210, xp: 145 }] },
    { type: 'games',         icon: 'gamepad', text: 'Сыграй {target} игр в любом режиме',          targets: [3, 5, 8, 12],         rewards: [{ coins: 40, xp: 30 }, { coins: 75, xp: 50 }, { coins: 120, xp: 85 }, { coins: 170, xp: 115 }] },
    { type: 'blocks',        icon: 'layers',  text: 'Поставь {target} блоков всего',               targets: [35, 75, 130, 200],    rewards: [{ coins: 45, xp: 35 }, { coins: 80, xp: 55 }, { coins: 130, xp: 90 }, { coins: 185, xp: 125 }] },
    { type: 'coins',         icon: 'coin',    text: 'Собери {target} монет',                       targets: [80, 180, 350, 600],   rewards: [{ coins: 50, xp: 30 }, { coins: 90, xp: 55 }, { coins: 145, xp: 90 }, { coins: 210, xp: 130 }] },
    { type: 'xp',            icon: 'sparkles',text: 'Получи {target} очков опыта',                 targets: [70, 150, 280, 450],   rewards: [{ coins: 45, xp: 40 }, { coins: 85, xp: 70 }, { coins: 135, xp: 110 }, { coins: 190, xp: 150 }] },
    { type: 'fury',          icon: 'zap',     text: 'Активируй режим Ярости {target} раз',        targets: [1, 2, 4, 6],          rewards: [{ coins: 55, xp: 40 }, { coins: 95, xp: 70 }, { coins: 155, xp: 110 }, { chest: true, rare: true }] },
    { type: 'golden',        icon: 'crown',   text: 'Сделай {target} золотых идеалов',             targets: [2, 4, 7, 10],         rewards: [{ coins: 60, xp: 45 }, { coins: 105, xp: 75 }, { coins: 160, xp: 115 }, { chest: true, rare: true }] },
    { type: 'bomb',          icon: 'bomb',    text: 'Идеально поставь {target} бомб',              targets: [1, 3, 5, 8],          rewards: [{ coins: 65, xp: 45 }, { coins: 115, xp: 80 }, { coins: 175, xp: 120 }, { chest: true, rare: true }] },
    { type: 'secret',        icon: 'star',    text: 'Поймай {target} секретных блоков',            targets: [1, 2, 4, 6],          rewards: [{ coins: 70, xp: 50 }, { coins: 125, xp: 85 }, { chest: true, rare: false }, { chest: true, rare: true }] },
    { type: 'cut',           icon: 'scissors',text: 'Выполни {target} срезов края блока',          targets: [10, 20, 35, 55],      rewards: [{ coins: 40, xp: 30 }, { coins: 75, xp: 50 }, { coins: 120, xp: 80 }, { coins: 170, xp: 110 }] },
    { type: 'clean_score',   icon: 'shield',  text: 'Набери {target} очков без бустов за забег',   targets: [20, 40, 65, 95],      rewards: [{ coins: 60, xp: 45 }, { coins: 105, xp: 75 }, { coins: 165, xp: 115 }, { coins: 225, xp: 150 }] },
    { type: 'time_score',    icon: 'clock',   text: 'Набери {target} очков в режиме «На время»',   targets: [20, 40, 65, 95],      rewards: [{ coins: 55, xp: 40 }, { coins: 100, xp: 70 }, { coins: 155, xp: 110 }, { coins: 215, xp: 145 }] },
    { type: 'storm_score',   icon: 'wind',    text: 'Набери {target} очков в режиме «Шторм»',     targets: [15, 30, 50, 75],      rewards: [{ coins: 65, xp: 45 }, { coins: 115, xp: 80 }, { coins: 170, xp: 120 }, { chest: true, rare: true }] },
    { type: 'mirror_score',  icon: 'mirror',  text: 'Набери {target} очков в «Зеркальном»',        targets: [15, 30, 50, 75],      rewards: [{ coins: 65, xp: 45 }, { coins: 115, xp: 80 }, { coins: 170, xp: 120 }, { chest: true, rare: true }] },
    { type: 'antigrav_score',icon: 'orbit',   text: 'Набери {target} очков в «Антигравитации»',  targets: [15, 35, 60, 90],      rewards: [{ coins: 70, xp: 50 }, { coins: 120, xp: 85 }, { coins: 180, xp: 125 }, { chest: true, rare: true }] },
    { type: 'antigrav_rot',  icon: 'orbit',   text: 'Соверши {target} поворотов камеры на 90°',    targets: [1, 2, 4, 6],          rewards: [{ coins: 60, xp: 45 }, { coins: 105, xp: 75 }, { coins: 160, xp: 115 }, { chest: true, rare: true }] },
    { type: 'perfect_start', icon: 'zap',     text: 'Сделай {target} идеалов со старта забега',     targets: [3, 5, 8, 12],         rewards: [{ coins: 60, xp: 45 }, { coins: 110, xp: 75 }, { coins: 165, xp: 115 }, { chest: true, rare: true }] },
    { type: 'width_grow',    icon: 'sparkles',text: 'Расширь башню серией комбо {target} раз',    targets: [1, 2, 4, 6],          rewards: [{ coins: 55, xp: 40 }, { coins: 95, xp: 65 }, { coins: 150, xp: 105 }, { coins: 205, xp: 140 }] },
    { type: 'powerup_use',   icon: 'zap',     text: 'Активируй {target} бустов перед забегами',   targets: [2, 4, 7, 10],         rewards: [{ coins: 45, xp: 30 }, { coins: 85, xp: 55 }, { coins: 135, xp: 90 }, { coins: 185, xp: 125 }] },
    { type: 'contract_win',  icon: 'scroll',  text: 'Выполни {target} контрактов за день',         targets: [1, 2, 4, 6],          rewards: [{ coins: 75, xp: 55 }, { coins: 130, xp: 90 }, { chest: true, rare: true }, { chest: true, rare: true }] },
    { type: 'minigame_play', icon: 'dice',    text: 'Сыграй {target} мини-игр',                    targets: [1, 3, 5, 8],          rewards: [{ coins: 50, xp: 35 }, { coins: 90, xp: 65 }, { coins: 140, xp: 100 }, { chest: true, rare: false }] },
    { type: 'daily_duel',    icon: 'swords', text: 'Пройди дневную дуэль {target} раз',            targets: [1, 1, 2, 3],          rewards: [{ coins: 90, xp: 60 }, { coins: 140, xp: 90 }, { coins: 220, xp: 150 }, { chest: true, rare: true }] },
    { type: 'crate_open',    icon: 'box',    text: 'Открой {target} контейнеров',                 targets: [1, 2, 3, 5],          rewards: [{ coins: 55, xp: 40 }, { coins: 100, xp: 70 }, { coins: 160, xp: 110 }, { chest: true, rare: true }] },
    { type: 'pet_equip',     icon: 'cpu',    text: 'Используй дрона-компаньона {target} раз',    targets: [1, 2, 3, 5],          rewards: [{ coins: 45, xp: 35 }, { coins: 85, xp: 60 }, { coins: 140, xp: 95 }, { coins: 190, xp: 130 }] },
    { type: 'effect_equip',  icon: 'sparkles',text:'Используй эффект попадания {target} раз',     targets: [1, 2, 3, 5],          rewards: [{ coins: 45, xp: 35 }, { coins: 85, xp: 60 }, { coins: 140, xp: 95 }, { coins: 190, xp: 130 }] },
    { type: 'biome_reach',   icon: 'orbit',  text: 'Достигни нового биома {target} раз',          targets: [1, 2, 3, 4],          rewards: [{ coins: 70, xp: 50 }, { coins: 120, xp: 85 }, { coins: 190, xp: 130 }, { chest: true, rare: true }] },
    { type: 'perfect_run',   icon: 'target',  text: 'Сделай {target} идеалов за один забег',       targets: [4, 7, 11, 16],        rewards: [{ coins: 55, xp: 40 }, { coins: 95, xp: 70 }, { coins: 150, xp: 110 }, { coins: 210, xp: 145 }] },
    { type: 'tight_perfect', icon: 'target',  text: 'Попади «в яблочко» {target} раз',             targets: [1, 2, 4, 7],          rewards: [{ coins: 70, xp: 50 }, { coins: 120, xp: 85 }, { coins: 180, xp: 125 }, { chest: true, rare: true }] },
    { type: 'blocks',        icon: 'layers',  text: 'Возведи башню из {target} блоков за день',    targets: [60, 110, 180, 280],   rewards: [{ coins: 55, xp: 40 }, { coins: 100, xp: 70 }, { coins: 155, xp: 110 }, { coins: 220, xp: 150 }] },
    { type: 'coins',         icon: 'coin',    text: 'Заработай {target} монет за день',            targets: [150, 300, 550, 900],  rewards: [{ coins: 55, xp: 35 }, { coins: 100, xp: 60 }, { coins: 160, xp: 100 }, { coins: 230, xp: 140 }] },
    { type: 'xp',            icon: 'sparkles',text: 'Набери {target} опыта за день',               targets: [120, 250, 420, 650],  rewards: [{ coins: 50, xp: 45 }, { coins: 95, xp: 80 }, { coins: 150, xp: 120 }, { coins: 210, xp: 160 }] },
    { type: 'games',         icon: 'gamepad', text: 'Проведи {target} игровых сессий',              targets: [4, 7, 10, 15],        rewards: [{ coins: 45, xp: 35 }, { coins: 85, xp: 55 }, { coins: 135, xp: 90 }, { coins: 190, xp: 125 }] },
    { type: 'combo',         icon: 'flame',   text: 'Удержи серию комбо x{target}',                targets: [5, 8, 10, 15],        rewards: [{ coins: 55, xp: 40 }, { coins: 100, xp: 70 }, { coins: 150, xp: 105 }, { chest: true, rare: true }] },
    { type: 'cut',           icon: 'scissors',text: 'Срежь край блока {target} раз',               targets: [15, 28, 45, 70],      rewards: [{ coins: 45, xp: 35 }, { coins: 85, xp: 55 }, { coins: 135, xp: 90 }, { coins: 190, xp: 125 }] },
    { type: 'fury',          icon: 'zap',     text: 'Пробуди Ярость {target} раза за день',        targets: [2, 3, 5, 8],          rewards: [{ coins: 60, xp: 45 }, { coins: 105, xp: 75 }, { coins: 165, xp: 115 }, { chest: true, rare: true }] },
    { type: 'golden',        icon: 'crown',   text: 'Собери {target} золотых блоков',              targets: [3, 5, 9, 14],         rewards: [{ coins: 65, xp: 45 }, { coins: 115, xp: 80 }, { coins: 170, xp: 120 }, { chest: true, rare: true }] },
    { type: 'secret',        icon: 'star',    text: 'Найди {target} секретных блока',              targets: [2, 3, 5, 8],          rewards: [{ coins: 75, xp: 55 }, { coins: 130, xp: 90 }, { chest: true, rare: false }, { chest: true, rare: true }] },
    { type: 'storm_score',   icon: 'wind',    text: 'Укроти Шторм: {target} очков',                targets: [20, 35, 60, 85],      rewards: [{ coins: 65, xp: 45 }, { coins: 115, xp: 80 }, { coins: 170, xp: 120 }, { chest: true, rare: true }] },
    { type: 'mirror_score',  icon: 'mirror',  text: 'Отрази удар: {target} очков в «Зеркальном»',  targets: [20, 35, 60, 85],      rewards: [{ coins: 65, xp: 45 }, { coins: 115, xp: 80 }, { coins: 170, xp: 120 }, { chest: true, rare: true }] },
    { type: 'time_score',    icon: 'clock',   text: 'Спеши: {target} очков в режиме «На время»',   targets: [25, 45, 70, 100],     rewards: [{ coins: 60, xp: 45 }, { coins: 105, xp: 75 }, { coins: 160, xp: 115 }, { coins: 220, xp: 150 }] },
    { type: 'clean_score',   icon: 'shield',  text: 'Чистая игра: {target} очков без бустов',     targets: [25, 45, 70, 100],     rewards: [{ coins: 65, xp: 45 }, { coins: 110, xp: 80 }, { coins: 170, xp: 120 }, { coins: 230, xp: 155 }] },
    { type: 'contract_win',  icon: 'scroll',  text: 'Закрой {target} контрактов',                  targets: [2, 3, 5, 8],          rewards: [{ coins: 80, xp: 55 }, { coins: 135, xp: 90 }, { chest: true, rare: true }, { chest: true, rare: true }] },
    { type: 'minigame_play', icon: 'dice',    text: 'Проведи {target} мини-игр',                   targets: [2, 4, 6, 10],         rewards: [{ coins: 55, xp: 40 }, { coins: 95, xp: 65 }, { coins: 150, xp: 105 }, { chest: true, rare: false }] },
    { type: 'daily_duel',    icon: 'swords',  text: 'Пройди дневную дуэль {target} раз',           targets: [1, 2, 3, 4],          rewards: [{ coins: 90, xp: 60 }, { coins: 145, xp: 95 }, { coins: 230, xp: 150 }, { chest: true, rare: true }] },
    { type: 'pet_equip',     icon: 'cpu',     text: 'Полетайте с дроном {target} раз',             targets: [2, 3, 4, 6],          rewards: [{ coins: 50, xp: 35 }, { coins: 90, xp: 60 }, { coins: 145, xp: 100 }, { coins: 200, xp: 135 }] },
    { type: 'effect_equip',  icon: 'sparkles',text: 'Покрой башню эффектом {target} раз',          targets: [2, 3, 4, 6],          rewards: [{ coins: 50, xp: 35 }, { coins: 90, xp: 60 }, { coins: 145, xp: 100 }, { coins: 200, xp: 135 }] },
    { type: 'powerup_use',   icon: 'zap',     text: 'Запусти {target} бустов перед забегами',      targets: [3, 5, 8, 12],         rewards: [{ coins: 50, xp: 35 }, { coins: 90, xp: 60 }, { coins: 140, xp: 95 }, { coins: 195, xp: 130 }] },
    { type: 'antigrav_score',icon: 'orbit',   text: 'Покори невесомость: {target} очков',          targets: [20, 40, 65, 95],      rewards: [{ coins: 70, xp: 50 }, { coins: 120, xp: 85 }, { coins: 180, xp: 125 }, { chest: true, rare: true }] },
];

function createMissionFromTemplate(tpl, diffIdx, salt = '') {
    const idx = Math.max(0, Math.min(tpl.targets.length - 1, diffIdx));
    const target = tpl.targets[idx];
    const reward = { ...tpl.rewards[idx] };
    return {
        id: `${tpl.type}_${idx}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}${salt}`,
        type: tpl.type,
        icon: tpl.icon,
        text: tpl.text.replace('{target}', String(target)),
        target,
        current: 0,
        reward,
        completed: false,
        claimed: false,
    };
}

export function generateDailyMissions() {
    const pool = [...MISSION_TEMPLATES];
    const picked = [];
    for (let i = 0; i < 5 && pool.length > 0; i++) {
        const randIdx = Math.floor(Math.random() * pool.length);
        const tpl = pool.splice(randIdx, 1)[0];
        const diffIdx = Math.min(3, Math.floor(Math.random() * 3) + (i >= 3 ? 1 : 0));
        picked.push(createMissionFromTemplate(tpl, diffIdx, `_${i}`));
    }
    return picked;
}

export function loadMissions() {
    const today = new Date().toDateString();
    const saved = safeGetItem(MISSIONS_STORAGE_KEY, null);
    if (saved && saved.date === today && Array.isArray(saved.missions) && saved.missions.length > 0) {
        return saved.missions;
    }
    const fresh = generateDailyMissions();
    saveMissions(fresh);
    return fresh;
}

export function saveMissions(missions) {
    safeSetItem(MISSIONS_STORAGE_KEY, {
        date: new Date().toDateString(),
        missions,
    });
}

function getRerollState() {
    const today = new Date().toDateString();
    const raw = safeGetItem(MISSIONS_REROLL_KEY, null);
    if (raw && raw.date === today) {
        return { date: today, count: Math.max(0, Number(raw.count) || 0) };
    }
    return { date: today, count: 0 };
}

export function getMissionRerollCost() {
    const st = getRerollState();
    return 40 + st.count * 25;
}

export function rerollDailyMissions() {
    const st = getRerollState();
    st.count += 1;
    safeSetItem(MISSIONS_REROLL_KEY, st);
    const fresh = generateDailyMissions();
    saveMissions(fresh);
    return fresh;
}

export function updateMissionProgress(missions, type, amount, isMax = false) {
    if (!Array.isArray(missions)) return false;
    let changed = false;
    for (const m of missions) {
        if (m.type !== type || m.claimed) continue;
        const prev = m.current || 0;
        if (isMax) {
            m.current = Math.max(prev, Math.min(m.target, Number(amount) || 0));
        } else {
            m.current = Math.min(m.target, prev + (Number(amount) || 0));
        }
        if (m.current >= m.target) {
            m.completed = true;
        }
        if (m.current !== prev || m.completed) changed = true;
    }
    if (changed) saveMissions(missions);
    return changed;
}

export function claimMissionReward(missionId, missions, addCoins, addXP, addChest) {
    if (!Array.isArray(missions)) return { success: false };
    const m = missions.find(item => item.id === missionId);
    if (!m || m.claimed || (!m.completed && m.current < m.target)) {
        return { success: false };
    }
    m.completed = true;
    m.claimed = true;
    const r = m.reward || {};
    if (r.coins && typeof addCoins === 'function') addCoins(r.coins);
    if (r.xp && typeof addXP === 'function') addXP(r.xp);
    if (r.chest && typeof addChest === 'function') addChest('mission', { rare: Boolean(r.rare) });
    saveMissions(missions);
    return { success: true, mission: m };
}

export function getMissionsStats(missions) {
    const list = Array.isArray(missions) ? missions : [];
    const total = list.length;
    const completed = list.filter(m => m.completed || m.current >= m.target).length;
    const available = list.filter(m => (m.completed || m.current >= m.target) && !m.claimed).length;
    return { total, completed, available };
}

export function formatMissionReward(reward) {
    if (!reward) return '';
    if (reward.chest) return reward.rare ? 'Редкий сундук' : 'Сундук';
    const parts = [];
    if (reward.coins) parts.push(`+${reward.coins} монет`);
    if (reward.xp) parts.push(`+${reward.xp} XP`);
    return parts.join(' · ');
}

export function getMissionProgress(mission) {
    if (!mission || !mission.target) return 0;
    return Math.min(100, Math.round(((mission.current || 0) / mission.target) * 100));
}
