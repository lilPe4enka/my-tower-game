// storage.js — сохранение состояния, питомцы, эффекты, рамки, титулы, контейнеры, перековка и офлайн-стройка

import { safeGetItem, safeSetItem } from './utils.js?v=18';
import {
    SKINS,
    PETS,
    HIT_EFFECTS,
    PROFILE_FRAMES,
    PROFILE_TITLES,
    COIN_CRATES,
    getOfflineCapMinutes,
    getOfflineCapUpgradeCost,
    getOfflineRatePerHour,
    getOfflineRateUpgradeCost,
} from './game-data.js?v=43';

const STORAGE_KEY = 'towerHypeSave';
export const FORGE_SHARDS_NEEDED = 5;
export const FORGE_COINS_COST = 15000;

export const DEFAULT_SAVE = {
    coins: 0,
    xp: 0,
    level: 1,
    highScore: 0,
    modeHighScores: {
        classic: 0,
        time: 0,
        storm: 0,
        mirror: 0,
        antigrav: 0,
    },
    currentSkin: 'default',
    ownedSkins: ['default'],

    // Питомцы / дроны-компаньоны
    currentPet: null,
    ownedPets: [],

    // Следы и эффекты попадания
    currentHitEffect: 'none',
    ownedHitEffects: ['none'],

    // Рамки и титулы профиля
    currentFrame: 'frame_default',
    ownedFrames: ['frame_default'],
    currentTitle: 'title_builder',
    ownedTitles: ['title_builder'],

    // Контейнеры и перековка дубликатов
    shards: 0,
    cratesOpened: 0,
    forgedCount: 0,

    // Офлайн-стройка (базовый лимит 60 мин = 1 час)
    offlineCapLevel: 0,
    offlineIncomeLevel: 0,
    offlineStoredCoins: 0,
    lastSeenTs: Date.now(),

    gamesPlayed: 0,
    totalBlocks: 0,
    perfectCount: 0,
    bestCombo: 0,
    achievements: [],
    claimedAchievements: [],
    dailyStreak: 0,
    lastClaimDate: null,
    soundEnabled: true,
    vibrationEnabled: true,
    bpXP: 0,
    bpClaimed: [],
    bpPremium: false,
    bpSeason: 1,
};

export function normalizeSave(raw) {
    const base = {
        ...DEFAULT_SAVE,
        ...(raw && typeof raw === 'object' ? raw : {}),
    };

    base.coins = Math.max(0, Math.floor(Number(base.coins) || 0));
    base.xp = Math.max(0, Math.floor(Number(base.xp) || 0));
    base.level = Math.max(1, Math.floor(Number(base.level) || 1));
    base.highScore = Math.max(0, Math.floor(Number(base.highScore) || 0));

    base.modeHighScores = {
        classic: 0,
        time: 0,
        storm: 0,
        mirror: 0,
        antigrav: 0,
        ...(base.modeHighScores && typeof base.modeHighScores === 'object' ? base.modeHighScores : {}),
    };
    for (const k of Object.keys(base.modeHighScores)) {
        base.modeHighScores[k] = Math.max(0, Math.floor(Number(base.modeHighScores[k]) || 0));
    }

    base.ownedSkins = Array.from(new Set([
        'default',
        ...(Array.isArray(base.ownedSkins) ? base.ownedSkins : []),
    ])).filter(id => Boolean(SKINS[id]));
    if (!SKINS[base.currentSkin] || !base.ownedSkins.includes(base.currentSkin)) {
        base.currentSkin = 'default';
    }

    base.ownedPets = Array.from(new Set(
        Array.isArray(base.ownedPets) ? base.ownedPets : []
    )).filter(id => Boolean(PETS[id]));
    if (base.currentPet && !base.ownedPets.includes(base.currentPet)) {
        base.currentPet = base.ownedPets[0] || null;
    }

    base.ownedHitEffects = Array.from(new Set([
        'none',
        ...(Array.isArray(base.ownedHitEffects) ? base.ownedHitEffects : []),
    ])).filter(id => Boolean(HIT_EFFECTS[id]));
    if (!HIT_EFFECTS[base.currentHitEffect] || !base.ownedHitEffects.includes(base.currentHitEffect)) {
        base.currentHitEffect = 'none';
    }

    base.ownedFrames = Array.from(new Set([
        'frame_default',
        ...(Array.isArray(base.ownedFrames) ? base.ownedFrames : []),
    ])).filter(id => Boolean(PROFILE_FRAMES[id]));
    if (!PROFILE_FRAMES[base.currentFrame] || !base.ownedFrames.includes(base.currentFrame)) {
        base.currentFrame = 'frame_default';
    }

    base.ownedTitles = Array.from(new Set([
        'title_builder',
        ...(Array.isArray(base.ownedTitles) ? base.ownedTitles : []),
    ])).filter(id => Boolean(PROFILE_TITLES[id]));
    if (!PROFILE_TITLES[base.currentTitle] || !base.ownedTitles.includes(base.currentTitle)) {
        base.currentTitle = 'title_builder';
    }

    base.shards = Math.max(0, Math.floor(Number(base.shards) || 0));
    base.cratesOpened = Math.max(0, Math.floor(Number(base.cratesOpened) || 0));
    base.forgedCount = Math.max(0, Math.floor(Number(base.forgedCount) || 0));

    base.offlineCapLevel = Math.max(0, Math.min(10, Math.floor(Number(base.offlineCapLevel) || 0)));
    base.offlineIncomeLevel = Math.max(0, Math.min(10, Math.floor(Number(base.offlineIncomeLevel) || 0)));
    base.offlineStoredCoins = Math.max(0, Math.floor(Number(base.offlineStoredCoins) || 0));
    base.lastSeenTs = Number(base.lastSeenTs) > 0 ? Number(base.lastSeenTs) : Date.now();

    base.gamesPlayed = Math.max(0, Math.floor(Number(base.gamesPlayed) || 0));
    base.totalBlocks = Math.max(0, Math.floor(Number(base.totalBlocks) || 0));
    base.perfectCount = Math.max(0, Math.floor(Number(base.perfectCount) || 0));
    base.bestCombo = Math.max(0, Math.floor(Number(base.bestCombo) || 0));
    base.achievements = Array.isArray(base.achievements) ? Array.from(new Set(base.achievements)) : [];
    base.claimedAchievements = Array.isArray(base.claimedAchievements) ? Array.from(new Set(base.claimedAchievements)) : [];
    base.dailyStreak = Math.max(0, Math.floor(Number(base.dailyStreak) || 0));
    base.soundEnabled = base.soundEnabled !== false;
    base.vibrationEnabled = base.vibrationEnabled !== false;
    base.bpXP = Math.max(0, Math.floor(Number(base.bpXP) || 0));
    base.bpClaimed = Array.isArray(base.bpClaimed) ? Array.from(new Set(base.bpClaimed)) : [];
    base.bpPremium = Boolean(base.bpPremium);
    base.bpSeason = Math.max(1, Math.min(12, Math.floor(Number(base.bpSeason) || 1)));

    return base;
}

export function loadGame() {
    const raw = safeGetItem(STORAGE_KEY, null);
    const data = normalizeSave(raw);
    syncOfflineProgress(data, Date.now());
    return data;
}

export function saveGame(data) {
    const normalized = normalizeSave({
        ...data,
        lastSeenTs: Date.now(),
    });
    safeSetItem(STORAGE_KEY, normalized);
    return normalized;
}

export function resetGame() {
    const fresh = normalizeSave({
        ...DEFAULT_SAVE,
        lastSeenTs: Date.now(),
    });
    safeSetItem(STORAGE_KEY, fresh);
    return fresh;
}

// ================= ОФЛАЙН-СТРОЙКА (ЛИМИТ 1 ЧАС ПО УМОЛЧАНИЮ) =================
export function syncOfflineProgress(data, nowTs = Date.now()) {
    const normalized = normalizeSave(data);
    const prevTs = normalized.lastSeenTs > 0 ? normalized.lastSeenTs : nowTs;
    const elapsedMs = Math.max(0, nowTs - prevTs);
    const elapsedMinutes = elapsedMs / 60000;

    const capMinutes = getOfflineCapMinutes(normalized.offlineCapLevel);
    const effectiveMinutes = Math.min(capMinutes, elapsedMinutes);
    const ratePerHour = getOfflineRatePerHour(normalized.offlineIncomeLevel);
    const accrued = Math.floor((effectiveMinutes / 60) * ratePerHour);

    const maxStoredCoins = Math.round((capMinutes / 60) * ratePerHour);
    normalized.offlineStoredCoins = Math.min(
        maxStoredCoins,
        normalized.offlineStoredCoins + accrued
    );
    normalized.lastSeenTs = nowTs;

    if (data && typeof data === 'object') {
        Object.assign(data, normalized);
    }
    return {
        accrued,
        storedCoins: normalized.offlineStoredCoins,
        maxStoredCoins,
        capMinutes,
        elapsedMinutes: Math.min(capMinutes, Math.floor(elapsedMinutes)),
    };
}

export function collectOfflineCoins(data) {
    syncOfflineProgress(data, Date.now());
    const amount = Math.max(0, Math.floor(Number(data.offlineStoredCoins) || 0));
    if (amount <= 0) return 0;
    data.coins += amount;
    data.offlineStoredCoins = 0;
    saveGame(data);
    return amount;
}

export function upgradeOfflineStorage(data) {
    const cost = getOfflineCapUpgradeCost(data.offlineCapLevel);
    if (data.offlineCapLevel >= 10) return { ok: false, reason: 'max_level' };
    if (data.coins < cost) return { ok: false, reason: 'no_coins', cost };
    data.coins -= cost;
    data.offlineCapLevel += 1;
    syncOfflineProgress(data, Date.now());
    saveGame(data);
    return { ok: true, level: data.offlineCapLevel, cost };
}

export function upgradeOfflineIncome(data) {
    const cost = getOfflineRateUpgradeCost(data.offlineIncomeLevel);
    if (data.offlineIncomeLevel >= 10) return { ok: false, reason: 'max_level' };
    if (data.coins < cost) return { ok: false, reason: 'no_coins', cost };
    data.coins -= cost;
    data.offlineIncomeLevel += 1;
    syncOfflineProgress(data, Date.now());
    saveGame(data);
    return { ok: true, level: data.offlineIncomeLevel, cost };
}

// ================= КОНТЕЙНЕРЫ И ПЕРЕКОВКА ДУБЛИКАТОВ =================
function getSkinPoolForCrate(crateTier) {
    const allEntries = Object.entries(SKINS);
    if (crateTier === 'common') {
        return allEntries.filter(([, s]) => !s.bpOnly && !s.wheelOnly && !s.exclusiveOnly && !s.forgeOnly && !s.crateExclusive && s.rarity === 'common');
    }
    if (crateTier === 'rare') {
        return allEntries.filter(([, s]) => !s.bpOnly && !s.wheelOnly && !s.exclusiveOnly && !s.forgeOnly && !s.crateExclusive && s.rarity === 'rare');
    }
    if (crateTier === 'epic') {
        const exclusives = allEntries.filter(([, s]) => s.crateExclusive === 'epic');
        const epics = allEntries.filter(([, s]) => !s.bpOnly && !s.wheelOnly && !s.exclusiveOnly && !s.forgeOnly && !s.crateExclusive && s.rarity === 'epic');
        return [...exclusives, ...exclusives, ...epics];
    }
    const exclusives = allEntries.filter(([, s]) => s.crateExclusive === 'legendary');
    const legs = allEntries.filter(([, s]) => !s.bpOnly && !s.wheelOnly && !s.exclusiveOnly && !s.forgeOnly && !s.crateExclusive && s.rarity === 'legendary');
    return [...exclusives, ...exclusives, ...legs];
}

function getDuplicateShardsValue(rarity) {
    if (rarity === 'legendary') return 4;
    if (rarity === 'epic') return 3;
    if (rarity === 'rare') return 2;
    return 1;
}

export function openCoinCrate(data, crateId) {
    const crate = COIN_CRATES[crateId];
    if (!crate) return { ok: false, reason: 'unknown_crate' };
    if (data.coins < crate.price) return { ok: false, reason: 'no_coins', cost: crate.price };

    data.coins -= crate.price;
    data.cratesOpened += 1;

    const pool = getSkinPoolForCrate(crateId);
    const [skinId, skinDef] = pool[Math.floor(Math.random() * pool.length)];

    const isDuplicate = data.ownedSkins.includes(skinId);
    let shardsEarned = 0;
    let bonusCoins = 0;

    if (!isDuplicate) {
        data.ownedSkins.push(skinId);
    } else {
        shardsEarned = getDuplicateShardsValue(skinDef.rarity);
        data.shards += shardsEarned;
        bonusCoins = Math.round(crate.price * 0.25);
        data.coins += bonusCoins;
    }

    saveGame(data);
    return {
        ok: true,
        crate,
        skinId,
        skinDef,
        isDuplicate,
        shardsEarned,
        bonusCoins,
    };
}

export function canForgeMythic(data) {
    return (
        !data.ownedSkins.includes('forged_mythic') &&
        data.shards >= FORGE_SHARDS_NEEDED &&
        data.coins >= FORGE_COINS_COST
    );
}

export function forgeMythicSkin(data) {
    if (data.ownedSkins.includes('forged_mythic')) {
        return { ok: false, reason: 'already_owned' };
    }
    if (data.shards < FORGE_SHARDS_NEEDED) {
        return { ok: false, reason: 'no_shards', needed: FORGE_SHARDS_NEEDED, current: data.shards };
    }
    if (data.coins < FORGE_COINS_COST) {
        return { ok: false, reason: 'no_coins', cost: FORGE_COINS_COST };
    }

    data.shards -= FORGE_SHARDS_NEEDED;
    data.coins -= FORGE_COINS_COST;
    data.ownedSkins.push('forged_mythic');
    data.currentSkin = 'forged_mythic';
    data.forgedCount += 1;
    saveGame(data);

    return { ok: true, skinId: 'forged_mythic', skinDef: SKINS.forged_mythic };
}

// ================= ПОКУПКА И ЭКИПИРОВКА КОСМЕТИКИ =================
export function buyOrEquipPet(data, petId) {
    const pet = PETS[petId];
    if (!pet) return { ok: false };
    if (data.ownedPets.includes(petId)) {
        data.currentPet = data.currentPet === petId ? null : petId;
        saveGame(data);
        return { ok: true, action: 'toggled', currentPet: data.currentPet };
    }
    if (data.coins < pet.price) return { ok: false, reason: 'no_coins' };
    data.coins -= pet.price;
    data.ownedPets.push(petId);
    data.currentPet = petId;
    saveGame(data);
    return { ok: true, action: 'bought', currentPet: data.currentPet };
}

export function buyOrEquipHitEffect(data, effectId) {
    const eff = HIT_EFFECTS[effectId];
    if (!eff) return { ok: false };
    if (data.ownedHitEffects.includes(effectId)) {
        data.currentHitEffect = effectId;
        saveGame(data);
        return { ok: true, action: 'equipped', currentHitEffect: data.currentHitEffect };
    }
    if (data.coins < eff.price) return { ok: false, reason: 'no_coins' };
    data.coins -= eff.price;
    data.ownedHitEffects.push(effectId);
    data.currentHitEffect = effectId;
    saveGame(data);
    return { ok: true, action: 'bought', currentHitEffect: data.currentHitEffect };
}

export function buyOrEquipFrame(data, frameId) {
    const frame = PROFILE_FRAMES[frameId];
    if (!frame) return { ok: false };
    if (data.ownedFrames.includes(frameId)) {
        data.currentFrame = frameId;
        saveGame(data);
        return { ok: true, action: 'equipped', currentFrame: data.currentFrame };
    }
    if (data.coins < frame.price) return { ok: false, reason: 'no_coins' };
    data.coins -= frame.price;
    data.ownedFrames.push(frameId);
    data.currentFrame = frameId;
    saveGame(data);
    return { ok: true, action: 'bought', currentFrame: data.currentFrame };
}

export function buyOrEquipTitle(data, titleId) {
    const title = PROFILE_TITLES[titleId];
    if (!title) return { ok: false };
    if (data.ownedTitles.includes(titleId)) {
        data.currentTitle = titleId;
        saveGame(data);
        return { ok: true, action: 'equipped', currentTitle: data.currentTitle };
    }
    if (data.coins < title.price) return { ok: false, reason: 'no_coins' };
    data.coins -= title.price;
    data.ownedTitles.push(titleId);
    data.currentTitle = titleId;
    saveGame(data);
    return { ok: true, action: 'bought', currentTitle: data.currentTitle };
}