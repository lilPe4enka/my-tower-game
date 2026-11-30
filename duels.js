// duels.js — асинхронные PvP-дуэли по ссылке Telegram (startapp) с детерминированным генератором (PRNG)

const MODE_TO_CODE = {
    classic: 'c',
    time: 't',
    precision: 'p',
    storm: 's',
    endless: 'e',
    mirror: 'm',
    antigravity: 'a',
};

const CODE_TO_MODE = Object.fromEntries(
    Object.entries(MODE_TO_CODE).map(([k, v]) => [v, k])
);

const MODE_LABELS = {
    classic: 'Классика',
    time: 'На время',
    precision: 'Точность',
    storm: 'Шторм',
    endless: 'Бесконечный',
    mirror: 'Зеркальный',
    antigravity: 'Антигравитация',
};

/**
 * Mulberry32 — быстрый детерминированный PRNG (0..1)
 */
export function createSeededRng(seed) {
    let a = (Number(seed) >>> 0) || 1;
    return function nextRandom() {
        a |= 0;
        a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

export function generateRunSeed() {
    return (Math.floor(Math.random() * 0x7FFFFFFF) + 1) >>> 0;
}

function encodeNameBase64Url(name) {
    try {
        const clean = String(name || 'Игрок').trim().slice(0, 12);
        const bytes = new TextEncoder().encode(clean);
        let bin = '';
        for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
    } catch (e) {
        return '';
    }
}

function decodeNameBase64Url(str) {
    if (!str) return 'Соперник';
    try {
        let b64 = str.replace(/-/g, '+').replace(/_/g, '/');
        while (b64.length % 4) b64 += '=';
        const bin = atob(b64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        const decoded = new TextDecoder().decode(bytes).trim();
        return decoded || 'Соперник';
    } catch (e) {
        return 'Соперник';
    }
}

/**
 * Кодирует дуэль в безопасный для Telegram startapp параметр (до 64 символов: A-Za-z0-9_-)
 * Формат: duel_<modeCode>_<seed36>_<score>_<floors>_<nameB64Url>
 */
export function encodeDuelPayload({ mode, seed, score, floors, name }) {
    const mCode = MODE_TO_CODE[mode] || 'c';
    const seedStr = (Number(seed) >>> 0).toString(36);
    const safeScore = Math.max(1, Math.floor(Number(score) || 1));
    const safeFloors = Math.max(1, Math.floor(Number(floors) || 1));
    const prefix = `duel_${mCode}_${seedStr}_${safeScore}_${safeFloors}`;
    const namePart = encodeNameBase64Url(name);
    if (namePart && prefix.length + 1 + namePart.length <= 64) {
        return `${prefix}_${namePart}`;
    }
    return prefix;
}

export function parseDuelPayload(rawParam) {
    if (!rawParam || typeof rawParam !== 'string' || !rawParam.startsWith('duel_')) return null;
    const parts = rawParam.split('_');
    if (parts.length < 5) return null;

    const mode = CODE_TO_MODE[parts[1]];
    const seed = parseInt(parts[2], 36);
    const targetScore = parseInt(parts[3], 10);
    const targetFloors = parseInt(parts[4], 10);
    if (!mode || !Number.isFinite(seed) || seed <= 0 || !Number.isFinite(targetScore) || targetScore <= 0) {
        return null;
    }

    const namePart = parts.slice(5).join('_');
    return {
        mode,
        modeLabel: MODE_LABELS[mode] || 'Классика',
        seed: seed >>> 0,
        targetScore,
        targetFloors: Number.isFinite(targetFloors) && targetFloors > 0 ? targetFloors : targetScore,
        challenger: decodeNameBase64Url(namePart),
    };
}

/**
 * Читает входящую дуэль из Telegram WebApp start_param или из ?startapp=... в URL
 */
export function getIncomingDuel(tg) {
    const tgParam = tg?.initDataUnsafe?.start_param || '';
    if (tgParam) {
        const parsed = parseDuelPayload(tgParam);
        if (parsed) return parsed;
    }
    try {
        const urlParam = new URLSearchParams(window.location.search).get('startapp') || '';
        return parseDuelPayload(urlParam);
    } catch (e) {
        return null;
    }
}

export function buildDuelShareUrl(appUrl, duelData) {
    const payload = encodeDuelPayload(duelData);
    const sep = appUrl.includes('?') ? '&' : '?';
    return `${appUrl}${sep}startapp=${payload}`;
}

export function getPlayerDisplayName(tg) {
    const user = tg?.initDataUnsafe?.user;
    if (!user) return 'Игрок';
    return (user.first_name || user.username || 'Игрок').trim().slice(0, 12);
}

export function formatDuelHUD(duel, currentScore) {
    if (!duel) return '';
    if (currentScore > duel.targetScore) {
        return `⚔️ ${duel.challenger} повержен! (${currentScore} > ${duel.targetScore})`;
    }
    return `⚔️ vs ${duel.challenger}: ${currentScore} / ${duel.targetScore}`;
}
