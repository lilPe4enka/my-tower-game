// wheel.js — Колесо удачи в стиле Neo-Glass Arcade (Retina Canvas, 2% Легендарный облик)

import { safeGetItem, safeSetItem } from './utils.js?v=18';

const WHEEL_LAST_SPIN_KEY = 'towerWheelLastSpinDate';

const SEGMENTS = [
    { label: '+40',      sub: 'МОНЕТ',   type: 'coins',          value: 40,  weight: 24, bg: '#1E293B', accent: '#94A3B8', text: '#F8FAFC' },
    { label: '+100',     sub: 'ОПЫТА',   type: 'xp',             value: 100, weight: 18, bg: '#0E3A4D', accent: '#22D3EE', text: '#CFFAFE' },
    { label: '+80',      sub: 'МОНЕТ',   type: 'coins',          value: 80,  weight: 18, bg: '#1E1B4B', accent: '#818CF8', text: '#E0E7FF' },
    { label: 'БУСТ',     sub: 'x1',      type: 'powerup',        value: 1,   weight: 12, bg: '#3B185F', accent: '#C084FC', text: '#F3E8FF' },
    { label: '+150',     sub: 'МОНЕТ',   type: 'coins',          value: 150, weight: 12, bg: '#064E3B', accent: '#34D399', text: '#D1FAE5' },
    { label: 'СУНДУК',   sub: 'НАГРАДА', type: 'chest',          value: 1,   weight: 9,  bg: '#1D4ED8', accent: '#60A5FA', text: '#DBEAFE', rare: false },
    { label: 'РЕДКИЙ',   sub: 'СУНДУК',  type: 'chest',          value: 1,   weight: 5,  bg: '#701A75', accent: '#F472B6', text: '#FCE7F3', rare: true },
    { label: 'ЛЕГЕНДА',  sub: '2%',      type: 'legendary_skin', value: 1,   weight: 2,  bg: '#B45309', accent: '#FDE047', text: '#FEF9C3', jackpot: true },
];

export function canSpinWheel() {
    const last = safeGetItem(WHEEL_LAST_SPIN_KEY, '');
    return last !== new Date().toDateString();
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
    const total = SEGMENTS.reduce((sum, s) => sum + s.weight, 0);
    let r = Math.random() * total;
    for (let i = 0; i < SEGMENTS.length; i++) {
        r -= SEGMENTS[i].weight;
        if (r <= 0) return i;
    }
    return 0;
}

export function createWheelController(canvas, { onTick, onFinish } = {}) {
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const CSS_SIZE = 268;
    canvas.width = CSS_SIZE * dpr;
    canvas.height = CSS_SIZE * dpr;
    ctx.scale(dpr, dpr);

    const cx = CSS_SIZE / 2;
    const cy = CSS_SIZE / 2;
    const outerR = CSS_SIZE / 2 - 6;
    const wheelR = outerR - 10;
    const arc = (Math.PI * 2) / SEGMENTS.length;

    let currentAngle = -Math.PI / 2;
    let spinning = false;
    let lastTickSector = -1;

    function draw() {
        ctx.clearRect(0, 0, CSS_SIZE, CSS_SIZE);

        // Внешний тёмный металлический обод
        const rimGrad = ctx.createLinearGradient(0, 0, CSS_SIZE, CSS_SIZE);
        rimGrad.addColorStop(0, '#334155');
        rimGrad.addColorStop(0.5, '#0F172A');
        rimGrad.addColorStop(1, '#475569');
        ctx.beginPath();
        ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
        ctx.fillStyle = rimGrad;
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.stroke();

        // Сектора
        for (let i = 0; i < SEGMENTS.length; i++) {
            const seg = SEGMENTS[i];
            const start = currentAngle + i * arc;
            const end = start + arc;

            const segGrad = ctx.createRadialGradient(cx, cy, 18, cx, cy, wheelR);
            segGrad.addColorStop(0, '#0F172A');
            segGrad.addColorStop(0.35, seg.bg);
            segGrad.addColorStop(1, seg.jackpot ? '#D97706' : seg.bg);

            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.arc(cx, cy, wheelR, start, end);
            ctx.closePath();
            ctx.fillStyle = segGrad;
            ctx.fill();

            // Тонкая неоновая дуга по краю сектора
            ctx.beginPath();
            ctx.arc(cx, cy, wheelR - 2, start + 0.02, end - 0.02);
            ctx.strokeStyle = seg.accent;
            ctx.lineWidth = 3;
            ctx.stroke();

            // Разделитель секторов
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + Math.cos(start) * wheelR, cy + Math.sin(start) * wheelR);
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
            ctx.lineWidth = 1.2;
            ctx.stroke();

            // Текст сектора
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(start + arc / 2);
            ctx.textAlign = 'right';
            ctx.textBaseline = 'middle';

            ctx.fillStyle = seg.text;
            ctx.font = '900 13px Rubik, sans-serif';
            ctx.fillText(seg.label, wheelR - 14, -5);

            ctx.fillStyle = seg.accent;
            ctx.font = '800 9px Rubik, sans-serif';
            ctx.fillText(seg.sub, wheelR - 14, 8);
            ctx.restore();
        }

        // Светящиеся точки-диоды по ободу
        const pegCount = SEGMENTS.length * 2;
        for (let i = 0; i < pegCount; i++) {
            const a = currentAngle + (i * Math.PI * 2) / pegCount;
            const px = cx + Math.cos(a) * (outerR - 5);
            const py = cy + Math.sin(a) * (outerR - 5);
            ctx.beginPath();
            ctx.arc(px, py, i % 2 === 0 ? 2.4 : 1.5, 0, Math.PI * 2);
            ctx.fillStyle = i % 2 === 0 ? '#FDE047' : 'rgba(255, 255, 255, 0.45)';
            ctx.fill();
        }

        // Центральная стеклянная ступица
        ctx.beginPath();
        ctx.arc(cx, cy, 24, 0, Math.PI * 2);
        const hubGrad = ctx.createRadialGradient(cx - 5, cy - 5, 2, cx, cy, 24);
        hubGrad.addColorStop(0, '#312E81');
        hubGrad.addColorStop(1, '#0B0D17');
        ctx.fillStyle = hubGrad;
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = 'rgba(167, 139, 250, 0.85)';
        ctx.stroke();

        // Внутренняя звезда/точка ступицы
        ctx.beginPath();
        ctx.arc(cx, cy, 6, 0, Math.PI * 2);
        ctx.fillStyle = '#FBBF24';
        ctx.fill();
    }

    function spin() {
        if (spinning || !canSpinWheel()) return;
        spinning = true;
        safeSetItem(WHEEL_LAST_SPIN_KEY, new Date().toDateString());

        const winIndex = pickWeightedIndex();
        const jitter = (Math.random() - 0.5) * arc * 0.62;
        const targetMod = (-Math.PI / 2 - (winIndex + 0.5) * arc + jitter);
        const twoPi = Math.PI * 2;
        const normCurrent = ((currentAngle % twoPi) + twoPi) % twoPi;
        const normTarget = ((targetMod % twoPi) + twoPi) % twoPi;
        let delta = normTarget - normCurrent;
        if (delta <= 0) delta += twoPi;

        const startAngle = currentAngle;
        const totalDelta = delta + 6 * twoPi;
        const duration = 4200;
        const startTime = performance.now();

        function frame(now) {
            const t = Math.min(1, (now - startTime) / duration);
            const eased = 1 - Math.pow(1 - t, 4);
            currentAngle = startAngle + totalDelta * eased;

            const pointerAngle = (((-Math.PI / 2 - currentAngle) % twoPi) + twoPi) % twoPi;
            const sector = Math.floor(pointerAngle / arc) % SEGMENTS.length;
            if (sector !== lastTickSector) {
                lastTickSector = sector;
                if (typeof onTick === 'function') onTick();
            }

            draw();

            if (t < 1) {
                requestAnimationFrame(frame);
            } else {
                spinning = false;
                if (typeof onFinish === 'function') onFinish(SEGMENTS[winIndex]);
            }
        }

        requestAnimationFrame(frame);
    }

    draw();
    return {
        draw,
        spin,
        isSpinning: () => spinning,
    };
}