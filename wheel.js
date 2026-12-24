// wheel.js — Колесо удачи (ежедневный бесплатный спин + бонусные спины из БП)

import { safeGetItem, safeSetItem } from './utils.js?v=43';

const WHEEL_STORAGE_KEY = 'towerWheelLastSpin';
const WHEEL_BONUS_SPINS_KEY = 'towerWheelBonusSpins';

// 13 секторов, сумма весов = 100. Легендарный облик остаётся главным джекпотом (2%)
export const WHEEL_SEGMENTS = [
    { label: '+25',      sub: 'монет',   type: 'coins',          value: 25,  weight: 17, color: '#3B82F6' },
    { label: '+40 XP',   sub: 'опыта',   type: 'xp',             value: 40,  weight: 10, color: '#06B6D4' },
    { label: '+60',      sub: 'монет',   type: 'coins',          value: 60,  weight: 15, color: '#8B5CF6' },
    { label: 'Буст',     sub: 'набор',   type: 'powerup',        value: 1,   weight: 9,  color: '#10B981' },
    { label: '+120',     sub: 'монет',   type: 'coins',          value: 120, weight: 8,  color: '#6366F1' },
    { label: 'Сундук',   sub: 'награда', type: 'chest',          value: 1,   weight: 8,  color: '#F59E0B' },
    { label: 'Осколок',  sub: 'облика',  type: 'shard',          value: 1,   weight: 7,  color: '#14B8A6' },
    { label: '+120 XP',  sub: 'опыта',   type: 'xp',             value: 120, weight: 5,  color: '#0EA5E9' },
    { label: 'Буст x2',  sub: 'набор',   type: 'powerup',        value: 2,   weight: 5,  color: '#22C55E' },
    { label: '+250',     sub: 'монет',   type: 'coins',          value: 250, weight: 5,  color: '#EC4899' },
    { label: 'Ещё спин', sub: 'бонус',   type: 'spin',           value: 1,   weight: 5,  color: '#A855F7' },
    { label: 'Редкий',   sub: 'сундук',  type: 'chest',          value: 1,   weight: 4,  color: '#EF4444', rare: true, jackpot: true },
    { label: 'ЛЕГЕНДА',  sub: 'облик',   type: 'legendary_skin', value: 1,   weight: 2,  color: '#D97706', rare: true, jackpot: true },
];

export function getBonusWheelSpins() {
    const val = Number(safeGetItem(WHEEL_BONUS_SPINS_KEY, 0));
    return Number.isFinite(val) && val > 0 ? Math.floor(val) : 0;
}

export function addBonusWheelSpins(count = 1) {
    const add = Math.max(0, Math.floor(Number(count) || 0));
    if (add <= 0) return getBonusWheelSpins();
    const next = getBonusWheelSpins() + add;
    safeSetItem(WHEEL_BONUS_SPINS_KEY, next);
    return next;
}

export function isDailyWheelSpinAvailable() {
    return safeGetItem(WHEEL_STORAGE_KEY, null) !== new Date().toDateString();
}

export function canSpinWheel() {
    return isDailyWheelSpinAvailable() || getBonusWheelSpins() > 0;
}

export function markWheelSpun() {
    if (isDailyWheelSpinAvailable()) {
        safeSetItem(WHEEL_STORAGE_KEY, new Date().toDateString());
        return;
    }
    const bonus = getBonusWheelSpins();
    if (bonus > 0) {
        safeSetItem(WHEEL_BONUS_SPINS_KEY, bonus - 1);
    }
}

export function getTimeUntilNextSpin() {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    const diff = Math.max(0, tomorrow - now);
    const h = String(Math.floor(diff / 3600000)).padStart(2, '0');
    const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
    const s = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
    return `${h}:${m}:${s}`;
}

function pickWeightedIndex() {
    const totalWeight = WHEEL_SEGMENTS.reduce((acc, seg) => acc + seg.weight, 0);
    let r = Math.random() * totalWeight;
    for (let i = 0; i < WHEEL_SEGMENTS.length; i++) {
        r -= WHEEL_SEGMENTS[i].weight;
        if (r <= 0) return i;
    }
    return 0;
}

export function drawWheel(canvas, rotation = 0) {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssSize = canvas.clientWidth || 260;
    const targetPx = Math.round(cssSize * dpr);
    if (canvas.width !== targetPx || canvas.height !== targetPx) {
        canvas.width = targetPx;
        canvas.height = targetPx;
    }

    const ctx = canvas.getContext('2d');
    const size = canvas.width;
    const cx = size / 2;
    const cy = size / 2;
    const radius = size / 2 - 8 * dpr;
    const count = WHEEL_SEGMENTS.length;
    const arc = (Math.PI * 2) / count;

    ctx.clearRect(0, 0, size, size);

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 4 * dpr, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 4 * dpr;
    ctx.stroke();
    ctx.restore();

    const labelFont = count > 10 ? 11 : 13;
    const subFont = count > 10 ? 8 : 9;
    for (let i = 0; i < count; i++) {
        const seg = WHEEL_SEGMENTS[i];
        const start = rotation + i * arc;
        const end = start + arc;

        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, radius, start, end);
        ctx.closePath();
        ctx.fillStyle = seg.color;
        ctx.fill();

        ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
        ctx.lineWidth = 2 * dpr;
        ctx.stroke();

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(start + arc / 2);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `900 ${Math.round(labelFont * dpr)}px Rubik, sans-serif`;
        ctx.fillText(seg.label, radius - 14 * dpr, -2 * dpr);
        ctx.font = `600 ${Math.round(subFont * dpr)}px Rubik, sans-serif`;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.fillText(seg.sub, radius - 14 * dpr, 10 * dpr);
        ctx.restore();
    }

    ctx.beginPath();
    ctx.arc(cx, cy, 22 * dpr, 0, Math.PI * 2);
    ctx.fillStyle = '#0F172A';
    ctx.fill();
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 3 * dpr;
    ctx.stroke();
}

export function createWheelController(canvas, { onTick, onFinish } = {}) {
    let rotation = 0;
    let spinning = false;
    let rafId = null;

    drawWheel(canvas, rotation);

    function spin() {
        if (spinning || !canSpinWheel()) return false;
        spinning = true;
        markWheelSpun();

        const targetIndex = pickWeightedIndex();
        const count = WHEEL_SEGMENTS.length;
        const arc = (Math.PI * 2) / count;
        const pointerAngle = -Math.PI / 2;
        const segmentCenterOffset = targetIndex * arc + arc / 2;
        const jitter = (Math.random() - 0.5) * arc * 0.45;
        const desiredMod = ((pointerAngle - segmentCenterOffset + jitter) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);

        const currentMod = ((rotation % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const deltaToTarget = ((desiredMod - currentMod) + Math.PI * 2) % (Math.PI * 2);
        const extraSpins = (5 + Math.floor(Math.random() * 2)) * Math.PI * 2;
        const startRotation = rotation;
        const totalDelta = extraSpins + deltaToTarget;

        const duration = 3800;
        const startTime = performance.now();
        let lastSector = Math.floor(((rotation % (Math.PI * 2)) + Math.PI * 2) / arc);

        function step(now) {
            const elapsed = now - startTime;
            const t = Math.min(1, elapsed / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            rotation = startRotation + totalDelta * eased;

            const curSector = Math.floor(((rotation % (Math.PI * 2)) + Math.PI * 2) / arc);
            if (curSector !== lastSector) {
                lastSector = curSector;
                if (typeof onTick === 'function') onTick();
            }

            drawWheel(canvas, rotation);

            if (t < 1) {
                rafId = requestAnimationFrame(step);
            } else {
                spinning = false;
                rafId = null;
                if (typeof onFinish === 'function') onFinish(WHEEL_SEGMENTS[targetIndex]);
            }
        }

        rafId = requestAnimationFrame(step);
        return true;
    }

    function destroy() {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = null;
        spinning = false;
    }

    return {
        spin,
        isSpinning: () => spinning,
        draw: () => drawWheel(canvas, rotation),
        destroy,
    };
}