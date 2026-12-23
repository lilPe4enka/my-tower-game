// gifts.js — персональные подарочные ссылки (startapp=gift_...) и проверка прав админа

import { safeGetItem, safeSetItem, validateArray } from './utils.js?v=43';

// ВПИШИ СЮДА СВОЙ TELEGRAM ID (можно несколько через запятую)
export const ADMIN_TG_IDS = [756722940];

// Придумай свою случайную строку-соль (после смены старые ссылки перестанут работать)
const GIFT_SALT = 'tower_hype_secret_2026_x9k';

export const CLAIMED_GIFTS_KEY = 'towerClaimedGifts';
const MAX_STORED_NONCES = 50;

export function getTelegramUserId(tg) {
    const id = Number(tg?.initDataUnsafe?.user?.id);
    return Number.isFinite(id) && id > 0 ? id : null;
}

export function isAdmin(tg) {
    const uid = getTelegramUserId(tg);
    return uid !== null && ADMIN_TG_IDS.includes(uid);
}

// Компактная подпись (FNV-1a 32-bit, два прохода -> 8 символов base36)
function computeSignature(payloadCore) {
    const str = `${payloadCore}|${GIFT_SALT}`;
    let h1 = 0x811c9dc5;
    let h2 = 0x9e3779b9;
    for (let i = 0; i < str.length; i++) {
        const c = str.charCodeAt(i);
        h1 ^= c;
        h1 = Math.imul(h1, 0x01000193);
        h2 ^= (c + i);
        h2 = Math.imul(h2, 0x85ebca6b);
    }
    const p1 = (h1 >>> 0).toString(36).padStart(4, '0').slice(-4);
    const p2 = (h2 >>> 0).toString(36).padStart(4, '0').slice(-4);
    return p1 + p2;
}

function generateNonce() {
    const t = Date.now().toString(36).slice(-3);
    const r = Math.floor(Math.random() * 1296).toString(36).padStart(2, '0');
    return (t + r).slice(0, 5);
}

/**
 * Генерирует персональную подарочную ссылку.
 * levelMode: 'none' | 'set' | 'add'
 */
export function buildGiftLink(appUrl, { tgId, coins = 0, levelMode = 'none', levelVal = 0 }) {
    const cleanId = Math.floor(Number(tgId));
    if (!Number.isFinite(cleanId) || cleanId <= 0) {
        throw new Error('Укажи корректный Telegram ID получателя');
    }

    const safeCoins = Math.max(0, Math.min(9999999, Math.floor(Number(coins) || 0)));
    const safeLvl = Math.max(0, Math.min(100, Math.floor(Number(levelVal) || 0)));

    let lvlToken = '0';
    if (safeLvl > 0 && levelMode === 'set') lvlToken = `s${safeLvl.toString(36)}`;
    else if (safeLvl > 0 && levelMode === 'add') lvlToken = `a${safeLvl.toString(36)}`;

    if (safeCoins === 0 && lvlToken === '0') {
        throw new Error('Укажи монеты или уровень для выдачи');
    }

    const idToken = cleanId.toString(36);
    const coinsToken = safeCoins.toString(36);
    const nonce = generateNonce();
    const core = `gift_${idToken}_${coinsToken}_${lvlToken}_${nonce}`;
    const sig = computeSignature(core);
    const payload = `${core}_${sig}`;

    const sep = appUrl.includes('?') ? '&' : '?';
    return `${appUrl}${sep}startapp=${payload}`;
}

export function parseGiftPayload(rawParam) {
    if (!rawParam || typeof rawParam !== 'string' || !rawParam.startsWith('gift_')) return null;
    const parts = rawParam.split('_');
    if (parts.length !== 6) return null;

    const [, idToken, coinsToken, lvlToken, nonce, sig] = parts;
    const core = `gift_${idToken}_${coinsToken}_${lvlToken}_${nonce}`;
    if (computeSignature(core) !== sig) {
        return { error: 'invalid_sig' };
    }

    const tgId = parseInt(idToken, 36);
    const coins = parseInt(coinsToken, 36);
    if (!Number.isFinite(tgId) || tgId <= 0 || !Number.isFinite(coins) || coins < 0) {
        return { error: 'invalid_data' };
    }

    let levelMode = 'none';
    let levelVal = 0;
    if (lvlToken.startsWith('s')) {
        levelMode = 'set';
        levelVal = parseInt(lvlToken.slice(1), 36) || 0;
    } else if (lvlToken.startsWith('a')) {
        levelMode = 'add';
        levelVal = parseInt(lvlToken.slice(1), 36) || 0;
    }

    return { tgId, coins, levelMode, levelVal, nonce };
}

export function getIncomingGift(tg) {
    const tgParam = tg?.initDataUnsafe?.start_param || '';
    if (tgParam.startsWith('gift_')) return parseGiftPayload(tgParam);
    try {
        const urlParam = new URLSearchParams(window.location.search).get('startapp') || '';
        if (urlParam.startsWith('gift_')) return parseGiftPayload(urlParam);
    } catch (e) {}
    return null;
}

export function isGiftAlreadyClaimed(nonce) {
    const list = validateArray(safeGetItem(CLAIMED_GIFTS_KEY, []), []);
    return list.includes(nonce);
}

export function markGiftClaimed(nonce) {
    const list = validateArray(safeGetItem(CLAIMED_GIFTS_KEY, []), []);
    if (!list.includes(nonce)) {
        list.push(nonce);
        safeSetItem(CLAIMED_GIFTS_KEY, list.slice(-MAX_STORED_NONCES));
    }
}
