// minigames.js — 6 мини-игр в стиле Neo-Glass Arcade

import { safeGetItem, safeSetItem } from './utils.js?v=43';
import { icon } from './icons.js?v=43';

const MG_STORAGE_KEY = 'towerMinigamesState';
const DAILY_LIMIT = 10;
const COOLDOWN_MS = 60 * 1000;

export const MINIGAMES = [
    {
        id: 'safe_crack',
        name: 'Взлом сейфа',
        desc: 'Попади маркером в золотую дугу 5 раз',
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
    {
        id: 'gold_rush',
        name: 'Охота за золотом',
        desc: 'Тапай по золоту и алмазам, не трогай бомбы',
        icon: 'coin',
        color: 'linear-gradient(135deg, rgba(245, 158, 11, 0.28), rgba(16, 19, 34, 0.9))',
        reward: { coins: 50, xp: 35 },
    },
    {
        id: 'timing_bar',
        name: 'Идеальный тайминг',
        desc: 'Останови луч в светящейся зоне 5 раз',
        icon: 'target',
        color: 'linear-gradient(135deg, rgba(16, 185, 129, 0.26), rgba(16, 19, 34, 0.9))',
        reward: { coins: 45, xp: 35 },
    },
    {
        id: 'simon_neon',
        name: 'Неоновый код',
        desc: 'Запомни и повтори 4 раунда вспышек',
        icon: 'zap',
        color: 'linear-gradient(135deg, rgba(244, 63, 94, 0.26), rgba(16, 19, 34, 0.9))',
        reward: { coins: 60, xp: 45 },
    },
];

function getState() {
    const today = new Date().toDateString();
    const raw = safeGetItem(MG_STORAGE_KEY, null);
    if (!raw || raw.date !== today) {
        return { date: today, playsToday: 0, lastPlayTs: 0 };
    }
    return {
        date: today,
        playsToday: Math.max(0, Number(raw.playsToday) || 0),
        lastPlayTs: Math.max(0, Number(raw.lastPlayTs) || 0),
    };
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
    const ratio = result.maxScore > 0
        ? Math.max(0.25, Math.min(1.5, result.score / result.maxScore))
        : (result.success ? 1 : 0.3);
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
    let speed = 2.3;
    let zoneStart = 0.8;
    let zoneSize = 0.8;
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

    const SIZE = 210;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = SIZE * dpr;
    canvas.height = SIZE * dpr;
    canvas.style.width = `${SIZE}px`;
    canvas.style.height = `${SIZE}px`;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    const cx = SIZE / 2, cy = SIZE / 2, r = 78;

    function norm(a) {
        const t = Math.PI * 2;
        return ((a % t) + t) % t;
    }

    function pickNextZone() {
        const offset = 0.95 + Math.random() * 2.4;
        zoneStart = norm(angle + offset);
    }

    pickNextZone();

    function draw() {
        ctx.clearRect(0, 0, SIZE, SIZE);

        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
        ctx.lineWidth = 16;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(cx, cy, r, zoneStart, zoneStart + zoneSize);
        ctx.strokeStyle = '#FBBF24';
        ctx.lineWidth = 16;
        ctx.lineCap = 'round';
        ctx.shadowColor = 'rgba(251, 191, 36, 0.75)';
        ctx.shadowBlur = 12;
        ctx.stroke();
        ctx.shadowBlur = 0;

        const mx = cx + Math.cos(angle) * r;
        const my = cy + Math.sin(angle) * r;
        ctx.beginPath();
        ctx.arc(mx, my, 9, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.shadowColor = '#38BDF8';
        ctx.shadowBlur = 14;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#38BDF8';
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(cx, cy, 44, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
        ctx.stroke();

        ctx.fillStyle = '#F8FAFC';
        ctx.font = '900 30px Rubik, sans-serif';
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
        const rel = norm(norm(angle) - norm(zoneStart));
        const hit = rel <= zoneSize + 0.09 || rel >= Math.PI * 2 - 0.09;

        attempts--;
        if (hit) {
            hits++;
            dir *= -1;
            speed = Math.min(4.2, speed + 0.32);
            zoneSize = Math.max(0.45, zoneSize - 0.05);
            pickNextZone();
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
    const timeouts = [];

    function schedule(fn, ms) {
        const id = setTimeout(() => { if (!ended) fn(); }, ms);
        timeouts.push(id);
    }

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
        timeouts.forEach(clearTimeout);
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
                    if (matchedCount >= 6) schedule(() => finish(true), 250);
                } else {
                    a.classList.add('wrong'); b.classList.add('wrong');
                    schedule(() => {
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
            timeouts.forEach(clearTimeout);
        },
    };
}

// ================= 3. ЗВЁЗДНЫЙ ДОЖДЬ =================
function initStarRain(container, onComplete) {
    const W = 260, H = 220;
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
        <div class="mg-hint">Води пальцем или мышью: лови кристаллы, избегай красных сфер</div>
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
        if (ended) return;
        const rect = canvas.getBoundingClientRect();
        if (!rect.width) return;
        const scaleX = W / rect.width;
        const rawX = e.clientX !== undefined ? (e.clientX - rect.left) * scaleX : paddleX;
        paddleX = Math.max(paddleW / 2, Math.min(W - paddleW / 2, rawX));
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

        const py = H - 20;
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

// ================= 4. ОХОТА ЗА ЗОЛОТОМ (3x3) =================
function initGoldRush(container, onComplete) {
    const TARGET = 12;
    let score = 0;
    let timeLeft = 15;
    let ended = false;
    const cellTimers = new Map();

    container.innerHTML = `
        <div class="mg-hud">
            <span class="mg-hud-pill">${icon('coin', 'ic-xs ic-gold')} <span id="mg-gold-score">0 / ${TARGET}</span></span>
            <span class="mg-hud-pill timer">${icon('clock', 'ic-xs')} <span id="mg-gold-time">${timeLeft}</span>с</span>
        </div>
        <div id="mg-whack-grid" class="mg-whack-grid"></div>
        <div class="mg-hint">Золото +1 · Алмаз +2 · Бомба -2</div>
    `;

    const grid = container.querySelector('#mg-whack-grid');
    const scoreEl = container.querySelector('#mg-gold-score');
    const timeEl = container.querySelector('#mg-gold-time');
    const cells = [];

    function clearCell(cell) {
        const t = cellTimers.get(cell);
        if (t) { clearTimeout(t); cellTimers.delete(cell); }
        cell.className = 'mg-hole';
        cell.dataset.kind = '';
        cell.innerHTML = '';
    }

    for (let i = 0; i < 9; i++) {
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'mg-hole';
        cell.addEventListener('pointerdown', (e) => {
            if (ended) return;
            e.preventDefault();
            const kind = cell.dataset.kind;
            if (!kind) return;
            if (kind === 'gold') score += 1;
            else if (kind === 'diamond') score += 2;
            else if (kind === 'bomb') score = Math.max(0, score - 2);
            if (scoreEl) scoreEl.textContent = `${score} / ${TARGET}`;
            clearCell(cell);
        });
        grid.appendChild(cell);
        cells.push(cell);
    }

    function spawnOne() {
        if (ended) return;
        const empty = cells.filter(c => !c.dataset.kind);
        if (empty.length === 0) return;
        const cell = empty[Math.floor(Math.random() * empty.length)];
        const r = Math.random();
        const kind = r < 0.24 ? 'bomb' : r < 0.42 ? 'diamond' : 'gold';
        const icName = kind === 'bomb' ? 'bomb' : kind === 'diamond' ? 'gem' : 'coin';
        cell.dataset.kind = kind;
        cell.classList.add(kind);
        cell.innerHTML = icon(icName, 'ic-lg');
        const ttl = kind === 'diamond' ? 760 : 980;
        cellTimers.set(cell, setTimeout(() => clearCell(cell), ttl));
    }

    const spawnId = setInterval(spawnOne, 480);
    spawnOne();

    const timerId = setInterval(() => {
        if (ended) return;
        timeLeft--;
        if (timeEl) timeEl.textContent = String(timeLeft);
        if (timeLeft <= 0) finish();
    }, 1000);

    function finish() {
        if (ended) return;
        ended = true;
        clearInterval(spawnId);
        clearInterval(timerId);
        cellTimers.forEach(t => clearTimeout(t));
        cellTimers.clear();
        onComplete({
            success: score >= TARGET,
            score,
            maxScore: TARGET,
            message: score >= TARGET ? `Отличная реакция! Собрано ${score} очк.` : `Собрано ${score} из ${TARGET} очк.`,
        });
    }

    return {
        destroy() {
            ended = true;
            clearInterval(spawnId);
            clearInterval(timerId);
            cellTimers.forEach(t => clearTimeout(t));
            cellTimers.clear();
        },
    };
}

// ================= 5. ИДЕАЛЬНЫЙ ТАЙМИНГ =================
function initTimingBar(container, onComplete) {
    const TARGET = 5;
    let hits = 0;
    let attempts = 8;
    let pos = 0;
    let dir = 1;
    let speed = 1.05;
    let zoneWidth = 0.28;
    let zoneLeft = 0.36;
    let ended = false;
    let rafId = null;
    let lastTs = performance.now();

    container.innerHTML = `
        <div class="mg-hud">
            <span class="mg-hud-pill">${icon('target', 'ic-xs ic-success')} <span id="mg-tm-hits">0 / ${TARGET}</span></span>
            <span class="mg-hud-pill timer">Попытки: <span id="mg-tm-att">${attempts}</span></span>
        </div>
        <div class="mg-timing-wrap">
            <div class="mg-timing-track">
                <div id="mg-tm-zone" class="mg-timing-zone"></div>
                <div id="mg-tm-cursor" class="mg-timing-cursor"></div>
            </div>
            <button id="mg-tm-btn" class="mg-timing-tap" type="button">СТОП</button>
        </div>
        <div class="mg-hint">Нажми «СТОП», когда белый луч окажется в золотой зоне</div>
    `;

    const hitsEl = container.querySelector('#mg-tm-hits');
    const attEl = container.querySelector('#mg-tm-att');
    const zoneEl = container.querySelector('#mg-tm-zone');
    const cursorEl = container.querySelector('#mg-tm-cursor');
    const tapBtn = container.querySelector('#mg-tm-btn');

    function syncZone() {
        zoneEl.style.left = `${zoneLeft * 100}%`;
        zoneEl.style.width = `${zoneWidth * 100}%`;
    }
    syncZone();

    function finish(success) {
        if (ended) return;
        ended = true;
        if (rafId) cancelAnimationFrame(rafId);
        onComplete({
            success,
            score: hits,
            maxScore: TARGET,
            message: success ? 'Ювелирная точность!' : `Попаданий: ${hits} из ${TARGET}`,
        });
    }

    function onTap(e) {
        if (ended) return;
        e.preventDefault();
        attempts--;
        const hit = pos >= zoneLeft - 0.015 && pos <= zoneLeft + zoneWidth + 0.015;
        if (hit) {
            hits++;
            speed = Math.min(2.1, speed + 0.2);
            zoneWidth = Math.max(0.14, zoneWidth - 0.03);
            zoneLeft = 0.1 + Math.random() * (0.8 - zoneWidth);
            syncZone();
        }
        if (hitsEl) hitsEl.textContent = `${hits} / ${TARGET}`;
        if (attEl) attEl.textContent = String(attempts);

        if (hits >= TARGET) finish(true);
        else if (attempts <= 0) finish(false);
    }

    tapBtn.addEventListener('pointerdown', onTap);

    function loop(now) {
        if (ended) return;
        const dt = Math.min(0.05, (now - lastTs) / 1000);
        lastTs = now;
        pos += speed * dir * dt;
        if (pos >= 1) { pos = 1; dir = -1; }
        else if (pos <= 0) { pos = 0; dir = 1; }
        cursorEl.style.left = `${pos * 100}%`;
        rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);

    return {
        destroy() {
            ended = true;
            if (rafId) cancelAnimationFrame(rafId);
            tapBtn.removeEventListener('pointerdown', onTap);
        },
    };
}

// ================= 6. НЕОНОВЫЙ КОД (САЙМОН) =================
function initSimonNeon(container, onComplete) {
    const TOTAL_ROUNDS = 4;
    const PAD_ICONS = ['zap', 'orbit', 'crown', 'flame'];
    let round = 1;
    let sequence = [];
    let inputIdx = 0;
    let accepting = false;
    let ended = false;
    const timeouts = [];

    function schedule(fn, ms) {
        const id = setTimeout(() => { if (!ended) fn(); }, ms);
        timeouts.push(id);
    }

    container.innerHTML = `
        <div class="mg-hud">
            <span class="mg-hud-pill">${icon('zap', 'ic-xs ic-danger')} Раунд: <span id="mg-sim-round">1 / ${TOTAL_ROUNDS}</span></span>
            <span class="mg-hud-pill timer" id="mg-sim-state">Смотри...</span>
        </div>
        <div id="mg-simon-grid" class="mg-simon-grid"></div>
        <div class="mg-hint">Запомни порядок вспышек и повтори его</div>
    `;

    const grid = container.querySelector('#mg-simon-grid');
    const roundEl = container.querySelector('#mg-sim-round');
    const stateEl = container.querySelector('#mg-sim-state');
    const pads = [];

    function flashPad(idx, ms = 360) {
        const pad = pads[idx];
        if (!pad) return;
        pad.classList.add('lit');
        schedule(() => pad.classList.remove('lit'), ms);
    }

    function playRound() {
        accepting = false;
        inputIdx = 0;
        const len = round + 2;
        sequence = Array.from({ length: len }, () => Math.floor(Math.random() * 4));
        if (roundEl) roundEl.textContent = `${round} / ${TOTAL_ROUNDS}`;
        if (stateEl) stateEl.textContent = 'Смотри...';

        sequence.forEach((padIdx, i) => {
            schedule(() => flashPad(padIdx, 340), 450 + i * 520);
        });
        schedule(() => {
            accepting = true;
            if (stateEl) stateEl.textContent = 'Твой ход!';
        }, 450 + sequence.length * 520);
    }

    function finish(success) {
        if (ended) return;
        ended = true;
        timeouts.forEach(clearTimeout);
        const passed = success ? TOTAL_ROUNDS : round - 1;
        onComplete({
            success,
            score: passed,
            maxScore: TOTAL_ROUNDS,
            message: success ? 'Все 4 неоновых кода взломаны!' : `Пройдено раундов: ${passed} из ${TOTAL_ROUNDS}`,
        });
    }

    PAD_ICONS.forEach((icName, idx) => {
        const pad = document.createElement('button');
        pad.type = 'button';
        pad.className = 'mg-simon-pad';
        pad.dataset.pad = String(idx);
        pad.innerHTML = icon(icName, 'ic-lg');
        pad.addEventListener('pointerdown', (e) => {
            if (ended || !accepting) return;
            e.preventDefault();
            flashPad(idx, 200);
            if (sequence[inputIdx] === idx) {
                inputIdx++;
                if (inputIdx >= sequence.length) {
                    accepting = false;
                    if (round >= TOTAL_ROUNDS) {
                        schedule(() => finish(true), 320);
                    } else {
                        round++;
                        if (stateEl) stateEl.textContent = 'Верно!';
                        schedule(playRound, 650);
                    }
                }
            } else {
                finish(false);
            }
        });
        grid.appendChild(pad);
        pads.push(pad);
    });

    playRound();

    return {
        destroy() {
            ended = true;
            timeouts.forEach(clearTimeout);
        },
    };
}

export function createMinigame(gameId, container, onComplete) {
    if (gameId === 'safe_crack') return initSafeCrack(container, onComplete);
    if (gameId === 'memory_pairs') return initMemoryPairs(container, onComplete);
    if (gameId === 'star_rain') return initStarRain(container, onComplete);
    if (gameId === 'gold_rush') return initGoldRush(container, onComplete);
    if (gameId === 'timing_bar') return initTimingBar(container, onComplete);
    return initSimonNeon(container, onComplete);
}
