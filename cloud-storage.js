// cloud-storage.js — синхронизация с Telegram.WebApp.CloudStorage и встроенный глобальный вайп

import { safeGetItem, safeSetItem } from './utils.js?v=43';
import { STORAGE_KEYS } from './constants.js?v=43';

export const WIPE_VERSION = '2026_11_first_wipe_v1';
const WIPE_LOCAL_KEY = 'towerWipeVersion';
const CLOUD_WIPE_KEY = 'tower_wipe_ver';
const CLOUD_SNAPSHOT_KEY = 'tower_save_v2';
const CLOUD_SNAPSHOT_COUNT_KEY = 'tower_save_v2_count';
const CLOUD_SNAPSHOT_CHUNK_PREFIX = 'tower_save_v2_chunk_';
const CLOUD_SNAPSHOT_CHUNK_SIZE = 3500;

// Дедлайн выдачи эксклюзивного скина: 27.11.2026 23:59:59 МСК (UTC+3)
const FIRST_WIPE_SKIN_ID = 'first_wipe_leg';
const FIRST_WIPE_COMPENSATION_COINS = 500;
const FIRST_WIPE_DEADLINE_MS = new Date('2026-11-27T23:59:59+03:00').getTime();

// Все ключи localStorage, которые входят в облачное сохранение
const SYNCED_KEYS = [
    STORAGE_KEYS.COINS,
    STORAGE_KEYS.HIGH_SCORE,
    STORAGE_KEYS.SKIN,
    STORAGE_KEYS.SKINS,
    STORAGE_KEYS.FEATURES,
    STORAGE_KEYS.SETTINGS,
    STORAGE_KEYS.STATS,
    STORAGE_KEYS.ACHIEVEMENTS,
    STORAGE_KEYS.XP,
    STORAGE_KEYS.LEVEL,
    STORAGE_KEYS.STREAK,
    STORAGE_KEYS.LAST_VISIT,
    STORAGE_KEYS.POWERUPS,
    STORAGE_KEYS.CHESTS,
    STORAGE_KEYS.TOTAL_SCORE,
    'towerBestHeight',
    'towerUpgrades',
    'towerPrestigeCount',
    'towerPrestigeBonus',
    'towerLastWheelSpinDate',
    'towerEquippedTitle',
    'towerClaimedGifts',
    'towerHypeSave',
    'towerCurrentPet',
    'towerCurrentHitEffect',
    'towerLeaderboard',
    'towerDailyMissions',
    'towerMissionsRerolls',
    'towerMinigamesState',
    'towerEventRewardsClaimed',
];

let saveTimer = null;
let cloudStatusText = 'Не доступно';
let pendingCloudWipe = false;

function getCloudStorage() {
    const tg = window.Telegram?.WebApp;
    if (tg?.CloudStorage && tg.isVersionAtLeast('6.9')) return tg.CloudStorage;
    return null;
}

export function isCloudStorageAvailable() {
    return Boolean(getCloudStorage());
}

export function getCloudStatus() {
    return cloudStatusText;
}

/**
 * Запускается синхронно в самом начале game.js ДО чтения прогресса.
 * Полностью очищает localStorage, выдаёт 500 монет и (до 27.11.2026 23:59 МСК) скин «Первый вайп».
 */
export function runGlobalWipeIfNeeded() {
    if (safeGetItem(WIPE_LOCAL_KEY, '') === WIPE_VERSION) {
        return { wiped: false, gotSkin: false, coins: 0 };
    }

    try {
        localStorage.clear();
    } catch (e) {}

    safeSetItem(WIPE_LOCAL_KEY, WIPE_VERSION);
    safeSetItem(STORAGE_KEYS.COINS, FIRST_WIPE_COMPENSATION_COINS);

    const gotSkin = Date.now() <= FIRST_WIPE_DEADLINE_MS;
    if (gotSkin) {
        safeSetItem(STORAGE_KEYS.SKINS, ['default', FIRST_WIPE_SKIN_ID]);
        safeSetItem(STORAGE_KEYS.SKIN, FIRST_WIPE_SKIN_ID);
    } else {
        safeSetItem(STORAGE_KEYS.SKINS, ['default']);
        safeSetItem(STORAGE_KEYS.SKIN, 'default');
    }

    pendingCloudWipe = true;
    return { wiped: true, gotSkin, coins: FIRST_WIPE_COMPENSATION_COINS };
}

function buildLocalSnapshot() {
    const data = {};
    const keys = new Set(SYNCED_KEYS);
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('towerBP_v1_')) keys.add(key);
    }
    for (const key of keys) {
        if (!key) continue;
        const raw = localStorage.getItem(key);
        if (raw !== null) data[key] = raw;
    }
    return JSON.stringify(data);
}

function applyCloudSnapshot(jsonStr) {
    if (!jsonStr) return false;
    try {
        const parsed = JSON.parse(jsonStr);
        if (!parsed || typeof parsed !== 'object') return false;
        for (const [key, val] of Object.entries(parsed)) {
            if (typeof val === 'string') localStorage.setItem(key, val);
        }
        safeSetItem(WIPE_LOCAL_KEY, WIPE_VERSION);
        return true;
    } catch (e) {
        return false;
    }
}

function cloudGetItems(cs, keys) {
    return new Promise((resolve) => {
        cs.getItems(keys, (err, values) => resolve(err ? null : values));
    });
}

function cloudGetKeys(cs) {
    return new Promise((resolve) => {
        cs.getKeys((err, keys) => resolve(err ? [] : (Array.isArray(keys) ? keys : [])));
    });
}

function cloudRemoveItems(cs, keys) {
    if (!keys || keys.length === 0) return Promise.resolve();
    return new Promise((resolve) => {
        cs.removeItems(keys, () => resolve());
    });
}

function cloudSetItem(cs, key, value) {
    return new Promise((resolve) => {
        cs.setItem(key, String(value), (err) => resolve(!err));
    });
}

export async function flushCloudSave() {
    if (saveTimer) {
        clearTimeout(saveTimer);
        saveTimer = null;
    }
    const cs = getCloudStorage();
    if (!cs) {
        cloudStatusText = 'Локально (без Telegram)';
        return false;
    }
    try {
        const oldCountItems = await cloudGetItems(cs, [CLOUD_SNAPSHOT_COUNT_KEY]);
        const oldCount = Math.max(0, parseInt(oldCountItems?.[CLOUD_SNAPSHOT_COUNT_KEY] || '0', 10) || 0);
        const payload = buildLocalSnapshot();
        const chunks = [];
        for (let i = 0; i < payload.length; i += CLOUD_SNAPSHOT_CHUNK_SIZE) {
            chunks.push(payload.slice(i, i + CLOUD_SNAPSHOT_CHUNK_SIZE));
        }
        if (chunks.length === 0) chunks.push('');

        const ok1 = await cloudSetItem(cs, CLOUD_WIPE_KEY, WIPE_VERSION);
        const chunkResults = await Promise.all(chunks.map((chunk, i) =>
            cloudSetItem(cs, `${CLOUD_SNAPSHOT_CHUNK_PREFIX}${i}`, chunk)
        ));
        const okCount = await cloudSetItem(cs, CLOUD_SNAPSHOT_COUNT_KEY, String(chunks.length));
        const obsolete = [];
        for (let i = chunks.length; i < oldCount; i++) obsolete.push(`${CLOUD_SNAPSHOT_CHUNK_PREFIX}${i}`);
        await cloudRemoveItems(cs, obsolete);
        if (ok1 && okCount && chunkResults.every(Boolean)) {
            await cloudRemoveItems(cs, [CLOUD_SNAPSHOT_KEY]);
            const t = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
            cloudStatusText = `Сохранено в ${t}`;
            return true;
        }
        cloudStatusText = 'Ошибка сохранения';
        return false;
    } catch (e) {
        cloudStatusText = 'Ошибка облака';
        return false;
    }
}

// Полная очистка облака (используется при полном сбросе аккаунта игроком)
export async function wipeCloudStorage() {
    if (saveTimer) {
        clearTimeout(saveTimer);
        saveTimer = null;
    }
    const cs = getCloudStorage();
    if (!cs) return false;
    try {
        const allKeys = await cloudGetKeys(cs);
        if (allKeys.length > 0) await cloudRemoveItems(cs, allKeys);
        pendingCloudWipe = false;
        cloudStatusText = 'Облако очищено';
        return true;
    } catch (e) {
        return false;
    }
}

export function scheduleCloudSave() {
    if (!isCloudStorageAvailable()) return;
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
        saveTimer = null;
        flushCloudSave();
    }, 1500);
}

export async function initCloudSync(onMerge) {
    const cs = getCloudStorage();
    if (!cs) {
        cloudStatusText = 'Локально (без Telegram)';
        return;
    }

    cloudStatusText = 'Синхронизация...';
    const items = await cloudGetItems(cs, [CLOUD_WIPE_KEY, CLOUD_SNAPSHOT_KEY, CLOUD_SNAPSHOT_COUNT_KEY]);
    const cloudWipeVer = items?.[CLOUD_WIPE_KEY] || '';
    const chunkCount = Math.max(0, parseInt(items?.[CLOUD_SNAPSHOT_COUNT_KEY] || '0', 10) || 0);
    let cloudSnap = '';
    if (chunkCount > 0) {
        const chunkKeys = Array.from({ length: chunkCount }, (_, i) => `${CLOUD_SNAPSHOT_CHUNK_PREFIX}${i}`);
        const chunkItems = await cloudGetItems(cs, chunkKeys);
        const missingChunk = chunkKeys.some(key => !Object.prototype.hasOwnProperty.call(chunkItems || {}, key));
        if (!missingChunk) cloudSnap = chunkKeys.map(key => chunkItems[key] || '').join('');
    } else {
        cloudSnap = items?.[CLOUD_SNAPSHOT_KEY] || '';
    }

    // В облаке старые данные (до вайпа) — вычищаем все ключи и пишем чистый профиль
    if (cloudWipeVer !== WIPE_VERSION) {
        const allKeys = await cloudGetKeys(cs);
        if (allKeys.length > 0) {
            await cloudRemoveItems(cs, allKeys);
        }
        pendingCloudWipe = false;
        await flushCloudSave();
        return;
    }

    // В облаке уже есть актуальный профиль после вайпа (например, со второго устройства)
    if (cloudSnap) {
        const localScore = parseInt(localStorage.getItem(STORAGE_KEYS.HIGH_SCORE) || '0', 10) || 0;
        const localLevel = parseInt(localStorage.getItem(STORAGE_KEYS.LEVEL) || '1', 10) || 1;
        let cloudScore = 0;
        let cloudLevel = 1;
        try {
            const parsed = JSON.parse(cloudSnap);
            cloudScore = parseInt(parsed[STORAGE_KEYS.HIGH_SCORE] || '0', 10) || 0;
            cloudLevel = parseInt(parsed[STORAGE_KEYS.LEVEL] || '1', 10) || 1;
        } catch (e) {}

        if (pendingCloudWipe || cloudLevel > localLevel || cloudScore > localScore) {
            applyCloudSnapshot(cloudSnap);
            pendingCloudWipe = false;
            if (typeof onMerge === 'function') onMerge();
            cloudStatusText = 'Загружено из облака';
            return;
        }
    }

    pendingCloudWipe = false;
    await flushCloudSave();
}
