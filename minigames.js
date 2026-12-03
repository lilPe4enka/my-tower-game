// minigames.js — 3 мини-игры в стиле Neo-Glass Arcade (Взлом сейфа, Пары блоков, Звёздный дождь)

import { safeGetItem, safeSetItem } from './utils.js?v=18';
import { icon } from './icons.js?v=36';

const MG_STORAGE_KEY = 'towerMinigamesState';
const DAILY_LIMIT = 10;
const COOLDOWN_MS = 60 * 1000;

export const MINIGAMES = [
    {
        id: 'safe_crack',
        name: 'Взлом сейфа',
        desc: 'Попади стрелкой в золотую дугу 5 раз',
        icon: 'lock',
        color: 'linear-gradient(135deg, rgba(251, 191, 36, 0.26), rgba(16, 19, 34, 0.9))',
        reward: { coins: 45, xp: 30 },
    },
    {
        id: 'memory_pairs',
        name: 'Пары блоков',
        desc: 'Найди все 6 пар иконок за 30 секунд',
        icon: 'layers',
        color: 'linear-gradient(135deg, rgba(56, 189, 248, 0.26), rgba(16, 19, 34, 0.9))',
        reward: { coins: 50, xp: 35 },
    },
    {
        id: 'star_rain',
        name: 'Звёздный дождь',
        desc: 'Лови кристаллы платформой, избегай бомб',
        icon: 'sparkles',
        color: 'linear-gradient(135deg, rgba(168, 85, 247, 0.28), rgba(16, 19, 34, 0.9))',
        reward: { coins: 55, xp: 40 },
    },
];

function getState() {
    const today = new Date().toDateString();
    const raw = safeGetItem(MG_STORAGE_KEY, null);
    if (!raw || raw.date !== today) {
        return { date: today, playsToday: 0, lastPlayTs: 0 };
    }
    return raw;
}

function saveState(st) {
    safeSetItem(MG_STORAGE_KEY, st);
}

export function getRemainingDailyPlays() {
    return Math.max(0, DAILY_LIMIT - getState().playsToday);
}

export function getCooldownRemaining() {
    const left = (getState().lastPlayTs + COOLDOWN_MS) - Date.now();
    return Math.max(0, left);
}

export function canPlayMinigame() {
    if (getRemainingDailyPlays() <= 0) return { canPlay: false, reason: 'daily_limit' };
    if (getCooldownRemaining() > 0) return { canPlay: false, reason: 'cooldown' };
    return { canPlay: true };
}

export function recordMinigamePlay() {
    const st = getState();
    st.playsToday += 1;
    st.lastPlayTs = Date.now();
    saveState(st);
}

export function formatCooldown(ms) {
    const totalSec = Math.ceil(ms / 1000);
    const m = Math.floor(totalSec / 60);
    const s = String(totalSec % 60).padStart(2, '0');
    return `${m}:${s}`;
}

export function calculateMinigameReward(gameDef, result) {
    const ratio = result.maxScore > 0 ? Math.max(0.25, Math.min(1.5, result.score / result.maxScore)) : (result.success ? 1 : 0.3);
    const mult = result.success ? Math.max(1, ratio * 1.25) : ratio * 0.5;
    return {
        coins: Math.max(5, Math.round(gameDef.reward.coins * mult)),
        xp: Math.max(5, Math.round(gameDef.reward.xp * mult)),
    };
}

// ================= 1. ВЗЛОМ СЕЙФА =================
function initSafeCrack(container, onComplete) {
    const TARGET_HITS = 5;
    let hits = 0;
    let attempts = 8;
    let angle = 0;
    let dir = 1;
    let speed = 2.4;
    let zoneStart = Math.random() * Math.PI * 2;
    let zoneSize = 0.78;
    let ended = false;
    let rafId = null;
    let lastTs = performance.now();

    container.innerHTML = `
        <div class="mg-hud">
            <span class="mg-hud-pill">${icon('lock', 'ic-xs ic-gold')} <span id="mg-safe-hits">0 / ${TARGET_HITS}</span></span>
            <span class="mg-hud-pill timer">Попытки: <span id="mg-safe-att">${attempts}</span></span>
        </div>
        <canvas id="mg-safe-canvas" class="mg-canvas circle"></canvas>
        <div class="mg-hint">Тапни по кругу, когда маркер окажется в золотой дуге</div>
    `;

    const canvas = container.querySelector('#mg-safe-canvas');
    const hitsEl = container.querySelector('#mg-safe-hits');
    const attEl = container.querySelector('#mg-safe-att');

    const SIZE = 220;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = SIZE * dpr;
    canvas.height = SIZE * dpr;
    canvas.style.width = `${SIZE}px`;
    canvas.style.height = `${SIZE}px`;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    const cx = SIZE / 2, cy = SIZE / 2, r = 82;

    function norm(a) {
        const t = Math.PI * 2;
        return ((a % t) + t) % t;
    }

    function draw() {
        ctx.clearRect(0, 0, SIZE, SIZE);

        // Внешний тёмный круг
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
        ctx.lineWidth = 18;
        ctx.stroke();

        // Золотая целевая дуга
        ctx.beginPath();
        ctx.arc(cx, cy, r, zoneStart, zoneStart + zoneSize);
        ctx.strokeStyle = '#FBBF24';
        ctx.lineWidth = 18;
        ctx.lineCap = 'round';
        ctx.shadowColor = 'rgba(251, 191, 36, 0.75)';
        ctx.shadowBlur = 12;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Движущийся неоновый маркер
        const mx = cx + Math.cos(angle) * r;
        const my = cy + Math.sin(angle) * r;
        ctx.beginPath();
        ctx.arc(mx, my, 10, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.shadowColor = '#38BDF8';
        ctx.shadowBlur = 14;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#38BDF8';
        ctx.stroke();

        // Центральный счётчик оставшихся замков
        ctx.beginPath();
        ctx.arc(cx, cy, 46, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
        ctx.stroke();

        ctx.fillStyle = '#F8FAFC';
        ctx.font = '900 32px Rubik, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(TARGET_HITS - hits), cx, cy + 2);
    }

    function finish(success) {
        if (ended) return;
        ended = true;
        if (rafId) cancelAnimationFrame(rafId);
        onComplete({
            success,
            score: hits,
            maxScore: TARGET_HITS,
            message: success ? 'Сейф успешно взломан!' : `Открыто замков: ${hits} из ${TARGET_HITS}`,
        });
    }

    function onTap(e) {
        if (ended) return;
        e.preventDefault();
        const a = norm(angle);
        const s = norm(zoneStart);
        const diff = norm(a - s);
        const hit = diff <= zoneSize + 0.08;

        attempts--;
        if (hit) {
            hits++;
            dir *= -1;
            speed = Math.min(4.4, speed + 0.35);
            zoneSize = Math.max(0.42, zoneSize - 0.06);
            zoneStart = norm(angle + Math.PI * (0.6 + Math.random() * 0.8));
        }

        if (hitsEl) hitsEl.textContent = `${hits} / ${TARGET_HITS}`;
        if (attEl) attEl.textContent = String(attempts);

        if (hits >= TARGET_HITS) finish(true);
        else if (attempts <= 0) finish(false);
    }

    canvas.addEventListener('pointerdown', onTap);

    function loop(now) {
        if (ended) return;
        const dt = Math.min(0.05, (now - lastTs) / 1000);
        lastTs = now;
        angle += speed * dir * dt;
        draw();
        rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);

    return {
        destroy() {
            ended = true;
            if (rafId) cancelAnimationFrame(rafId);
            canvas.removeEventListener('pointerdown', onTap);
        },
    };
}

// ================= 2. ПАРЫ БЛОКОВ =================
function initMemoryPairs(container, onComplete) {
    const ICONS = ['gem', 'crown', 'flame', 'zap', 'orbit', 'shield'];
    const deck = [...ICONS, ...ICONS].sort(() => Math.random() - 0.5);
    let flipped = [];
    let matchedCount = 0;
    let timeLeft = 30;
    let locked = false;
    let ended = false;

    container.innerHTML = `
        <div class="mg-hud">
            <span class="mg-hud-pill">${icon('layers', 'ic-xs ic-accent')} Пар: <span id="mg-mem-pairs">0 / 6</span></span>
            <span class="mg-hud-pill timer">${icon('clock', 'ic-xs')} <span id="mg-mem-time">${timeLeft}</span>с</span>
        </div>
        <div id="mg-mem-grid" class="mg-memory-grid"></div>
    `;

    const grid = container.querySelector('#mg-mem-grid');
    const pairsEl = container.querySelector('#mg-mem-pairs');
    const timeEl = container.querySelector('#mg-mem-time');

    const timerId = setInterval(() => {
        if (ended) return;
        timeLeft--;
        if (timeEl) timeEl.textContent = String(timeLeft);
        if (timeLeft <= 0) finish(false);
    }, 1000);

    function finish(success) {
        if (ended) return;
        ended = true;
        clearInterval(timerId);
        onComplete({
            success,
            score: matchedCount,
            maxScore: 6,
            message: success ? `Все пары найдены! Осталось ${timeLeft} сек` : `Найдено пар: ${matchedCount} из 6`,
        });
    }

    deck.forEach((icName, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'mg-card';
        btn.textContent = '?';
        btn.dataset.iconName = icName;
        btn.dataset.idx = String(idx);

        btn.addEventListener('click', () => {
            if (ended || locked || btn.classList.contains('flipped') || btn.classList.contains('matched')) return;
            btn.classList.add('flipped');
            btn.innerHTML = icon(icName, 'ic-md');
            flipped.push(btn);

            if (flipped.length === 2) {
                locked = true;
                const [a, b] = flipped;
                if (a.dataset.iconName === b.dataset.iconName) {
                    a.classList.remove('flipped'); b.classList.remove('flipped');
                    a.classList.add('matched'); b.classList.add('matched');
                    matchedCount++;
                    if (pairsEl) pairsEl.textContent = `${matchedCount} / 6`;
                    flipped = [];
                    locked = false;
                    if (matchedCount >= 6) setTimeout(() => finish(true), 250);
                } else {
                    a.classList.add('wrong'); b.classList.add('wrong');
                    setTimeout(() => {
                        a.classList.remove('flipped', 'wrong'); b.classList.remove('flipped', 'wrong');
                        a.textContent = '?'; b.textContent = '?';
                        flipped = [];
                        locked = false;
                    }, 520);
                }
            }
        });
        grid.appendChild(btn);
    });

    return {
        destroy() {
            ended = true;
            clearInterval(timerId);
        },
    };
}

// ================= 3. ЗВЁЗДНЫЙ ДОЖДЬ =================
function initStarRain(container, onComplete) {
    const W = 260, H = 240;
    const TARGET = 12;
    let score = 0;
    let timeLeft = 16;
    let paddleX = W / 2;
    const paddleW = 68;
    const items = [];
    let spawnAcc = 0;
    let ended = false;
    let rafId = null;
    let lastTs = performance.now();

    container.innerHTML = `
        <div class="mg-hud">
            <span class="mg-hud-pill">${icon('sparkles', 'ic-xs ic-gold')} <span id="mg-rain-score">0 / ${TARGET}</span></span>
            <span class="mg-hud-pill timer">${icon('clock', 'ic-xs')} <span id="mg-rain-time">${timeLeft}</span>с</span>
        </div>
        <canvas id="mg-rain-canvas" class="mg-canvas"></canvas>
        <div class="mg-hint">Води пальцем по экрану: лови золото и кристаллы, избегай красных сфер</div>
    `;

    const canvas = container.querySelector('#mg-rain-canvas');
    const scoreEl = container.querySelector('#mg-rain-score');
    const timeEl = container.querySelector('#mg-rain-time');

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    const timerId = setInterval(() => {
        if (ended) return;
        timeLeft--;
        if (timeEl) timeEl.textContent = String(timeLeft);
        if (timeLeft <= 0) finish();
    }, 1000);

    function finish() {
        if (ended) return;
        ended = true;
        clearInterval(timerId);
        if (rafId) cancelAnimationFrame(rafId);
        onComplete({
            success: score >= TARGET,
            score,
            maxScore: TARGET,
            message: score >= TARGET ? `Поймано ${score} кристаллов!` : `Поймано ${score} из ${TARGET}`,
        });
    }

    function movePaddle(e) {
        const rect = canvas.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        paddleX = Math.max(paddleW / 2, Math.min(W - paddleW / 2, clientX - rect.left));
    }

    canvas.addEventListener('pointermove', movePaddle);
    canvas.addEventListener('pointerdown', movePaddle);

    function loop(now) {
        if (ended) return;
        const dt = Math.min(0.05, (now - lastTs) / 1000);
        lastTs = now;

        spawnAcc += dt;
        if (spawnAcc >= 0.42) {
            spawnAcc = 0;
            const isBomb = Math.random() < 0.24;
            items.push({
                x: 16 + Math.random() * (W - 32),
                y: -12,
                vy: 110 + Math.random() * 75,
                r: isBomb ? 9 : 8,
                isBomb,
                color: isBomb ? '#F43F5E' : (Math.random() < 0.5 ? '#FBBF24' : '#38BDF8'),
            });
        }

        ctx.clearRect(0, 0, W, H);

        // Платформа
        const py = H - 22;
        const pGrad = ctx.createLinearGradient(paddleX - paddleW / 2, py, paddleX + paddleW / 2, py);
        pGrad.addColorStop(0, '#8B5CF6');
        pGrad.addColorStop(1, '#06B6D4');
        ctx.fillStyle = pGrad;
        ctx.beginPath();
        ctx.roundRect(paddleX - paddleW / 2, py, paddleW, 10, 5);
        ctx.fill();

        for (let i = items.length - 1; i >= 0; i--) {
            const it = items[i];
            it.y += it.vy * dt;

            // Отрисовка
            ctx.beginPath();
            if (it.isBomb) {
                ctx.arc(it.x, it.y, it.r, 0, Math.PI * 2);
            } else {
                ctx.moveTo(it.x, it.y - it.r);
                ctx.lineTo(it.x + it.r, it.y);
                ctx.lineTo(it.x, it.y + it.r);
                ctx.lineTo(it.x - it.r, it.y);
                ctx.closePath();
            }
            ctx.fillStyle = it.color;
            ctx.shadowColor = it.color;
            ctx.shadowBlur = 10;
            ctx.fill();
            ctx.shadowBlur = 0;

            // Столкновение с платформой
            if (it.y + it.r >= py && it.y - it.r <= py + 12 && Math.abs(it.x - paddleX) <= paddleW / 2 + it.r) {
                score = Math.max(0, score + (it.isBomb ? -2 : 1));
                if (scoreEl) scoreEl.textContent = `${score} / ${TARGET}`;
                items.splice(i, 1);
                continue;
            }
            if (it.y > H + 16) items.splice(i, 1);
        }

        rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);

    return {
        destroy() {
            ended = true;
            clearInterval(timerId);
            if (rafId) cancelAnimationFrame(rafId);
            canvas.removeEventListener('pointermove', movePaddle);
            canvas.removeEventListener('pointerdown', movePaddle);
        },
    };
}

export function createMinigame(gameId, container, onComplete) {
    if (gameId === 'safe_crack') return initSafeCrack(container, onComplete);
    if (gameId === 'memory_pairs') return initMemoryPairs(container, onComplete);
    return initStarRain(container, onComplete);
}