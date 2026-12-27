import { THREE } from './three-loader.js?v=49';

// ============ ИМПОРТЫ МОДУЛЕЙ ============
import { safeGetItem, safeSetItem, safeParseInt, PARTICLE_LIMITS, enforceParticleLimits, isAnyModalOpen, setupGlobalErrorHandler, validateArray, validateObject } from './utils.js?v=43';
import { GAME_CONFIG, LIMITS, GAME_MODES, GAME_STATES, GAME_MODE_NAMES, BLOCK_TYPES, BLOCK_COLORS, STORAGE_KEYS, DEFAULTS, xpForNextLevel, getAdaptiveD, CONFETTI_COLORS, FEATURE_NAMES } from './constants.js?v=43';
import { getComboTier, applyComboMultiplier, checkTierUpgrade, formatComboDisplay } from './combo-system.js?v=43';
import { applyTransition, getTransitionForScreen, staggerElements, flashTransition } from './transitions.js?v=44';
import { loadMissions, updateMissionProgress, claimMissionReward, getMissionsStats, formatMissionReward, getMissionProgress, getMissionRerollCost, rerollDailyMissions } from './missions.js?v=44';
import { getPrestigeCount, getPrestigeBonus, setPrestigeBonus, canPrestige, getPrestigeProgress, performPrestige, resetProgressForPrestige, rollPrestigeChestReward, applyPrestigeReward, PRESTIGE_CONFIG, PRESTIGE_TROPHIES, PRESTIGE_SKINS, getUnlockedPrestigeTrophies, checkNewMilestones } from './prestige.js?v=45';
import { throttle, updateDOMText, updateDOMStyle, updateFpsCounter, getCurrentFps } from './performance.js?v=43';
import { saveLastFocus, restoreLastFocus, trapFocus, releaseFocusTrap, setupEscapeKeyHandler, removeEscapeKeyHandler, updateAriaAttributes, announceToScreenReader, addDecorativeStars, normalizeFontSizes } from './accessibility.js?v=43';
import { getCurrentEvent, getEventProgress, getAvailableRewards, claimEventReward, getEventStats, formatEventDate, isEventsSystemActive } from './seasonal-events.js?v=43';
import { createEnvironmentParticles, updateEnvironmentParticles, getParticlesForBackground, removeEnvironmentParticles } from './environment-particles.js?v=49';
import { MINIGAMES, canPlayMinigame, recordMinigamePlay, getCooldownRemaining, getRemainingDailyPlays, formatCooldown, createMinigame, calculateMinigameReward } from './minigames.js?v=43';
import { runGlobalWipeIfNeeded, initCloudSync, scheduleCloudSave, flushCloudSave, getCloudStatus, isCloudStorageAvailable, wipeCloudStorage, WIPE_VERSION } from './cloud-storage.js?v=44';
import { UPGRADES, MAX_UPGRADE_LEVEL, PERK_NODES, UPGRADE_BRANCHES, loadPerks, buyPerk, loadUpgrades, getUpgradeLevel, getUpgradePrice, buyUpgrade, getUpgradeBonuses, getUpgradesProgress, areUpgradeRequirementsMet, getUpgradeBranchProgress } from './upgrades-switch.js?v=1';
import { canSpinWheel, isDailyWheelSpinAvailable, getBonusWheelSpins, addBonusWheelSpins, getTimeUntilNextSpin, createWheelController } from './wheel.js?v=50';
import { initAtmosphereLayers, updateAtmosphereLayers, disposeAtmosphereLayers } from './atmosphere.js?v=49';
import {
    BP_MAX_LEVEL, BP_PREMIUM_PRICE, BP_STARS_PER_PERFECT,
    getActiveBPSeason, buildSeasonRewards, formatBPRewardLabel,
    loadBPState, getBPLevelInfo, addBPStars, updateBPSeasonTasks,
    claimBPSeasonTask, getBPClaimableCount, claimBPLevelReward, claimAllAvailableBPRewards
} from './battle-pass.js?v=44';

// Вынесенные модули
import { BASE_COLORS, SKINS, SKIN_RARITIES, PETS, HIT_EFFECTS, COIN_CRATES, BIOME_COLORS, BIOME_DETAILS, SEASONS, DAILY_CHALLENGES, POWERUP_DEFS, QUESTS_POOL, PROFILE_FRAMES, getHeightComparison } from './game-data.js?v=47';
import { getCombinedModifiers, getEvolutionBonus } from './game-integration-v43.js?v=45';
import { loadGame, saveGame, buyOrEquipPet, buyOrEquipHitEffect, buyOrEquipFrame, buySkinEvolution, buyPetEvolution, getEvolutionCost, SKIN_FORGE_SHARDS_NEEDED, addSkinShards, forgeSkinFromShards, getSkinForgeChances } from './storage.js?v=48';
import { configureAudio, isAudioRunning, setMusicTempo, setWindVolume, setSoundMaterial, initAudio, playSound, startMusic, stopMusic } from './audio.js?v=43';
import { SHARED_UNIT_BOX_GEO, PARTICLE_GEOS, getParticleMaterial, getDebrisMaterial, clearVisualCaches, updateAnimatedMaterials, createGlowTexture, createPerfectWaveTexture, createBlockMesh, disposeMesh } from './textures.js?v=49';
import { getContractById, getContractsForMode, getContractReward, createContractTracker, updateContractTracker, formatContractHUD, getDailyContract } from './contracts.js?v=44';
import { initHeightProps, updateHeightProps, disposeHeightProps } from './height-props.js?v=49';
import { initPedestal, updatePedestal, disposePedestal, resetDynamicLighting, updateDynamicLighting } from './scene-fx.js?v=49';
import { createSeededRng, generateRunSeed, getIncomingDuel, buildDuelShareUrl, getPlayerDisplayName } from './duels.js?v=43';
import { TITLES, setEquippedTitleId, getUnlockedTitles, getEquippedTitle, computeAccuracy, formatTotalHeight, getCumulativeHeightComparison } from './titles.js?v=44';
import { getTelegramUserId, isAdmin, buildGiftLink, getIncomingGift, isGiftAlreadyClaimed, markGiftClaimed } from './gifts.js?v=43';
import { icon, renderIcon, hydrateIcons } from './icons.js?v=43';
import { shareOrDownloadRecordCard } from './share-card.js?v=43';

setupGlobalErrorHandler();
const wipeResult = runGlobalWipeIfNeeded();
// Престиж-облики становятся полноценными скинами (видны в магазине после получения)
Object.assign(SKINS, PRESTIGE_SKINS);

const MODE_ANTIGRAVITY = 'antigravity';
const CAMERA_RADIUS = Math.hypot(12, 12);
const DARK_THEME_HEX = '#0B0D17';

const CFG = {
    BLOCK_SIZE: GAME_CONFIG?.BLOCK_SIZE ?? 4,
    BLOCK_HEIGHT: GAME_CONFIG?.BLOCK_HEIGHT ?? 0.6,
    BASE_SPEED: GAME_CONFIG?.BASE_SPEED ?? 0.12,
    DEFAULT_MAX_SPEED: GAME_CONFIG?.DEFAULT_MAX_SPEED ?? 0.34,
    MOVE_RANGE: GAME_CONFIG?.MOVE_RANGE ?? GAME_CONFIG?.SPAWN_DISTANCE ?? 6.5,
    SPEED_INCREMENT: GAME_CONFIG?.SPEED_INCREMENT ?? GAME_CONFIG?.SPEED_ACCELERATION ?? 0.004,
    PERFECT_THRESHOLD: GAME_CONFIG?.PERFECT_THRESHOLD ?? 0.15,
    TIGHT_THRESHOLD: GAME_CONFIG?.TIGHT_THRESHOLD ?? 0.05,
    SOFT_THRESHOLD: GAME_CONFIG?.SOFT_THRESHOLD ?? 0.4,
    FURY_THRESHOLD: GAME_CONFIG?.FURY_THRESHOLD ?? GAME_CONFIG?.FURY_COMBO_REQUIRED ?? 5,
    FURY_BLOCKS: GAME_CONFIG?.FURY_BLOCKS ?? GAME_CONFIG?.FURY_BLOCKS_COUNT ?? 3,
    DEFAULT_TIME_LIMIT: GAME_CONFIG?.DEFAULT_TIME_LIMIT ?? 60,
    COINS_LEVEL_UP: GAME_CONFIG?.COINS_LEVEL_UP ?? 50,
    MUSIC_BASE_TEMPO: GAME_CONFIG?.MUSIC_BASE_TEMPO ?? 110,
    MUSIC_PHASE_2_SCORE: GAME_CONFIG?.MUSIC_PHASE_2_SCORE ?? 15,
    MUSIC_PHASE_3_SCORE: GAME_CONFIG?.MUSIC_PHASE_3_SCORE ?? 35,
    SECOND_CHANCE_COST: GAME_CONFIG?.SECOND_CHANCE_COST ?? 50,
    SECOND_CHANCE_MIN_SCORE: GAME_CONFIG?.SECOND_CHANCE_MIN_SCORE ?? 15,
    SECOND_CHANCE_NEAR_RECORD: GAME_CONFIG?.SECOND_CHANCE_NEAR_RECORD ?? 5,
    SECOND_CHANCE_DURATION: GAME_CONFIG?.SECOND_CHANCE_DURATION ?? 5000,
};

// Цели-победы для мини-режимов: дают каждому режиму собственную цель ради реиграбельности
const MODE_GOALS = {
    storm: { metric: 'score', target: 25, reward: 40, label: 'Усмирить бурю', icon: 'wind' },
    mirror: { metric: 'perfects', target: 12, reward: 40, label: 'Сквозь стекло', icon: 'mirror' },
    antigravity: { metric: 'floors', target: 30, reward: 50, label: 'Выйти на орбиту', icon: 'orbit' },
};

function safeGetAdaptiveD(aspect) {
    try {
        const val = typeof getAdaptiveD === 'function' ? getAdaptiveD(aspect) : 10;
        if (Number.isFinite(val) && val > 0) return val;
    } catch (e) {}
    return aspect < 0.7 ? 12 : 9;
}

function getDuelTargetScore(duel = activeDuel) {
    if (!duel) return 0;
    const raw = duel.targetScore ?? duel.score ?? 0;
    const num = Number(raw);
    return Number.isFinite(num) ? Math.max(0, Math.round(num)) : 0;
}

// ============ TELEGRAM & HAPTICS ============
const TELEGRAM_APP_URL = 'https://t.me/TowerGameeee_bot';
let tg = window.Telegram?.WebApp;

function initTelegramWebApp() {
    if (!tg) tg = window.Telegram?.WebApp;
    syncTelegramSafeAreas();
    if (!tg) return;
    try {
        tg.ready();
        tg.expand();
        if (tg.isVersionAtLeast('7.7')) tg.disableVerticalSwipes();
        tg.onEvent('viewportChanged', () => { if (typeof onResize === 'function') onResize(); });
    } catch (err) {}
    if (tg.onEvent) {
        tg.onEvent('safeAreaChanged', syncTelegramSafeAreas);
        tg.onEvent('contentSafeAreaChanged', syncTelegramSafeAreas);
        tg.onEvent('viewportChanged', syncTelegramSafeAreas);
    }
}

initTelegramWebApp();
// Скрипт Telegram грузится асинхронно: если он пришёл позже инициализации — инициализируем повторно
if (!tg) {
    const tgScript = document.querySelector('script[src*="telegram-web-app"]');
    if (tgScript) tgScript.addEventListener('load', () => initTelegramWebApp(), { once: true });
}

function syncTelegramSafeAreas() {
    const root = document.documentElement;
    const safeTop = tg?.safeAreaInset?.top || 0;
    let contentTop = tg?.contentSafeAreaInset?.top || 0;
    const safeBottom = tg?.safeAreaInset?.bottom || 0;
    const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent) || tg?.platform === 'ios';
    if (tg && contentTop === 0 && (tg.isFullscreen || isIOS)) contentTop = 48;
    if (safeTop > 0) root.style.setProperty('--safe-top', `${safeTop}px`);
    root.style.setProperty('--tg-content-top', `${contentTop}px`);
    if (safeBottom > 0) root.style.setProperty('--safe-bottom', `${safeBottom}px`);
}

function syncTelegramTheme(hexColor) {
    if (!tg || !hexColor) return;
    try {
        if (typeof tg.setHeaderColor === 'function' && tg.isVersionAtLeast('6.1')) tg.setHeaderColor(hexColor);
        if (typeof tg.setBackgroundColor === 'function' && tg.isVersionAtLeast('6.1')) tg.setBackgroundColor(hexColor);
        if (typeof tg.setBottomBarColor === 'function' && tg.isVersionAtLeast('7.10')) tg.setBottomBarColor(hexColor);
    } catch (e) {}
}

function updateTelegramBackButton() {
    if (!tg?.BackButton || !tg.isVersionAtLeast('6.1')) return;
    const hasOpenModal = Boolean(document.querySelector('.screen.modal.open'));
    const inGame = gameState === GAME_STATES.PLAYING || gameState === GAME_STATES.PAUSED;
    const onSubTab = gameState === GAME_STATES.MENU && currentMenuTab !== 'play';
    if (hasOpenModal || inGame || onSubTab) tg.BackButton.show();
    else tg.BackButton.hide();
}

if (tg?.BackButton && tg.isVersionAtLeast('6.1')) {
    tg.BackButton.onClick(() => {
        const openModal = document.querySelector('.screen.modal.open');
        if (openModal) handleModalDismiss(openModal);
        else if (gameState === GAME_STATES.PLAYING || gameState === GAME_STATES.PAUSED) togglePause();
        else if (gameState === GAME_STATES.MENU && currentMenuTab !== 'play') switchMenuTab('play');
    });
}

function triggerHaptic(type = 'light') {
    if (!settings.hapticsEnabled) return;
    try {
        if (tg?.HapticFeedback) {
            if (type === 'error') tg.HapticFeedback.notificationOccurred('error');
            else if (type === 'success') tg.HapticFeedback.notificationOccurred('success');
            else tg.HapticFeedback.impactOccurred(type);
        } else if (navigator.vibrate) {
            if (type === 'error') navigator.vibrate([100, 50, 100]);
            else navigator.vibrate(50);
        }
    } catch (err) {}
}

function safeClick(el, handler) {
    if (!el) return;
    let lastFire = 0;
    el.addEventListener('click', (e) => {
        const now = Date.now();
        if (now - lastFire < 300) return;
        lastFire = now;
        if (isAudioRunning()) playSound('ui_click');
        if (e.cancelable !== false) e.stopPropagation();
        try { handler(e); } catch (err) { console.error('Handler:', err); }
    });
}

// ============ МОДАЛКИ ============
function handleModalDismiss(el) {
    if (el === secondChanceOverlay && secondChanceActive) { declineSecondChance(); return; }
    if (el === pauseScreen && gameState === GAME_STATES.PAUSED) { togglePause(); return; }
    if (el === gameOverEl) { goToMenu(); return; }
    if (el === powerupsScreen) { pendingGameMode = null; selectedContractId = null; }
    if (el === duelInviteScreen) { pendingDuelInvite = null; }
    if (el === minigamesScreen) { stopActiveMinigame(); stopMinigamesCooldownTimer(); }
    if (el === wheelScreen && wheelTimerInterval) { clearInterval(wheelTimerInterval); wheelTimerInterval = null; }
    if (el === chestScreen) {
        if (chestMode === 'prestige' && pendingPrestigeRewards.length > 0) {
            triggerHaptic('light');
            return;
        }
        resetChestState();
        chestMode = 'normal';
    }
    if (el === adminPinScreen) {
        const pinInput = $('admin-pin-input');
        const pinErr = $('admin-pin-error');
        if (pinInput) pinInput.value = '';
        if (pinErr) pinErr.textContent = '';
    }
    hideModal(el);
}

async function showModal(el) {
    if (!el || el.classList.contains('open')) return;
    saveLastFocus();
    const transitionType = getTransitionForScreen(el.id);
    el.classList.add('open');
    updateTelegramBackButton();
    await applyTransition(el, transitionType, 'in');
    updateAriaAttributes(el, true);
    const modalContent = el.querySelector('.modal-content');
    if (modalContent) {
        trapFocus(modalContent);
        const animEls = modalContent.querySelectorAll('.ach-item, .skin-item, .powerup-item, .contract-item, .lb-attempt, .quest-chip, .mission-item, .event-reward-item, .title-item');
        if (animEls.length > 0 && animEls.length < 30) staggerElements(animEls, 40);
    }
    setupEscapeKeyHandler(el, () => handleModalDismiss(el));
    const title = el.querySelector('h1, h2');
    if (title) announceToScreenReader(`Открыто: ${title.textContent}`);
    if (['chest-screen', 'daily-screen', 'prestige-confirm-screen'].includes(el.id) && modalContent) {
        addDecorativeStars(modalContent, 15);
    }
    playSound('screen_transition');
}

async function hideModal(el, { restoreMenu = true } = {}) {
    if (!el || !el.classList.contains('open')) return;
    const transitionType = getTransitionForScreen(el.id);
    await applyTransition(el, transitionType, 'out');
    el.classList.remove('open');
    updateAriaAttributes(el, false);
    const modalContent = el.querySelector('.modal-content');
    if (modalContent) releaseFocusTrap(modalContent);
    removeEscapeKeyHandler(el);
    restoreLastFocus();
    if (restoreMenu && gameState === GAME_STATES.MENU && !document.querySelector('.screen.modal.open')) {
        startScreen.style.display = 'flex';
        updateCoinUI();
    }
    updateTelegramBackButton();
}

// ============ ДОСТИЖЕНИЯ ============
let currentAchCategory = 'all';

const ACHIEVEMENTS = [
    // === ОБЩИЕ ===
    { id: 'first_tower', category: 'general', name: 'Первая башня', desc: 'Построй 5 этажей', icon: 'tower', reward: 20, check: () => stats.maxScore >= 5 },
    { id: 'score_10', category: 'general', name: 'Новичок', desc: '10 очков в любой игре', icon: 'leaf', reward: 25, check: () => stats.maxScore >= 10 },
    { id: 'score_25', category: 'general', name: 'Строитель', desc: '25 очков в любой игре', icon: 'home', reward: 40, check: () => stats.maxScore >= 25 },
    { id: 'score_50', category: 'general', name: 'Мастер', desc: '50 очков в любой игре', icon: 'building', reward: 80, check: () => stats.maxScore >= 50 },
    { id: 'score_100', category: 'general', name: 'Легенда', desc: '100 очков в любой игре', icon: 'crown', reward: 150, check: () => stats.maxScore >= 100 },
    { id: 'score_200', category: 'general', name: 'Небоскрёб', desc: '200 очков в любой игре', icon: 'building', reward: 300, check: () => stats.maxScore >= 200 },
    { id: 'combo_3', category: 'general', name: 'Мастер серий', desc: 'Серия x3', icon: 'flame', reward: 25, check: () => stats.maxCombo >= 3 },
    { id: 'combo_5', category: 'general', name: 'Огненный', desc: 'Серия x5', icon: 'zap', reward: 50, check: () => stats.maxCombo >= 5 },
    { id: 'combo_10', category: 'general', name: 'Метроном', desc: 'Серия x10 подряд', icon: 'zap', reward: 120, check: () => stats.maxCombo >= 10 },
    { id: 'combo_20', category: 'general', name: 'Киборг', desc: 'Серия x20 подряд', icon: 'target', reward: 250, check: () => stats.maxCombo >= 20 },
    { id: 'combo_30', category: 'general', name: 'Абсолютный ритм', desc: 'Серия x30 подряд', icon: 'music', reward: 400, check: () => stats.maxCombo >= 30 },
    { id: 'perfect_50', category: 'general', name: 'Снайпер', desc: '50 идеальных попаданий', icon: 'target', reward: 50, check: () => stats.totalPerfect >= 50 },
    { id: 'perfect_200', category: 'general', name: 'Точность', desc: '200 идеалов → золотой след', icon: 'sparkles', reward: 200, feature: 'goldenTrail', check: () => stats.totalPerfect >= 200 },
    { id: 'perfect_1000', category: 'general', name: 'Ювелир', desc: '1000 идеальных попаданий', icon: 'gem', reward: 500, check: () => stats.totalPerfect >= 1000 },
    { id: 'games_10', category: 'general', name: 'Игрок', desc: 'Сыграй 10 игр', icon: 'gamepad', reward: 30, check: () => stats.totalGames >= 10 },
    { id: 'games_50', category: 'general', name: 'Заядлый', desc: 'Сыграй 50 игр', icon: 'dice', reward: 100, check: () => stats.totalGames >= 50 },
    { id: 'games_150', category: 'general', name: 'Ветеран стройки', desc: 'Сыграй 150 игр', icon: 'building', reward: 250, check: () => stats.totalGames >= 150 },
    { id: 'fury_1', category: 'general', name: 'В ярости', desc: 'Активируй ярость', icon: 'flame', reward: 30, check: () => stats.totalFury >= 1 },
    { id: 'fury_10', category: 'general', name: 'Берсерк', desc: '10 яростей → красная тема', icon: 'flame', reward: 150, feature: 'redTheme', check: () => stats.totalFury >= 10 },
    { id: 'fury_50', category: 'general', name: 'Вулкан', desc: 'Активируй ярость 50 раз', icon: 'flame', reward: 350, check: () => stats.totalFury >= 50 },
    { id: 'golden_5', category: 'general', name: 'Король золота', desc: '5 идеальных золотых блоков', icon: 'crown', reward: 40, check: () => stats.totalGolden >= 5 },
    { id: 'golden_25', category: 'general', name: 'Золотая лихорадка', desc: '25 идеальных золотых блоков', icon: 'coin', reward: 180, check: () => stats.totalGolden >= 25 },
    { id: 'bomb_5', category: 'general', name: 'Сапёр', desc: '5 идеальных бомб', icon: 'bomb', reward: 50, check: () => stats.totalBomb >= 5 },
    { id: 'bomb_defuse_5', category: 'general', name: 'Железные нервы', desc: 'Обезвредь 5 бомб апгрейдом «Сапёр»', icon: 'shield', reward: 150, check: () => (stats.bombsDefused || 0) >= 5 },
    { id: 'secret_1', category: 'general', name: 'Тайна', desc: 'Поймай секретный блок', icon: 'star', reward: 40, check: () => stats.totalSecret >= 1 },
    { id: 'secret_10', category: 'general', name: 'Охотник', desc: '10 секретных блоков', icon: 'sparkles', reward: 120, check: () => stats.totalSecret >= 10 },

    // === КЛАССИКА ===
    { id: 'classic_20', category: 'classic', name: 'Классик', desc: '20 очков в «Классике»', icon: 'gamepad', reward: 40, check: () => (stats.modeMax?.classic || 0) >= 20 },
    { id: 'classic_50', category: 'classic', name: 'Архитектор', desc: '50 очков в «Классике»', icon: 'building', reward: 90, check: () => (stats.modeMax?.classic || 0) >= 50 },
    { id: 'classic_100', category: 'classic', name: 'Гранд-архитектор', desc: '100 очков в «Классике»', icon: 'tower', reward: 200, check: () => (stats.modeMax?.classic || 0) >= 100 },
    { id: 'classic_175', category: 'classic', name: 'Вавилонская башня', desc: '175 очков в «Классике»', icon: 'crown', reward: 400, check: () => (stats.modeMax?.classic || 0) >= 175 },
    { id: 'classic_games_25', category: 'classic', name: 'Верный классике', desc: 'Сыграй 25 игр в «Классике»', icon: 'layers', reward: 120, check: () => (stats.modeGames?.classic || 0) >= 25 },

    // === НА ВРЕМЯ ===
    { id: 'time_20', category: 'time', name: 'Спринтер', desc: '20 очков в «На время»', icon: 'clock', reward: 40, check: () => (stats.modeMax?.time || 0) >= 20 },
    { id: 'time_45', category: 'time', name: 'Молния', desc: '45 очков в «На время»', icon: 'zap', reward: 100, check: () => (stats.modeMax?.time || 0) >= 45 },
    { id: 'time_80', category: 'time', name: 'Повелитель секунд', desc: '80 очков в «На время»', icon: 'clock', reward: 220, check: () => (stats.modeMax?.time || 0) >= 80 },
    { id: 'time_120', category: 'time', name: 'Вне времени', desc: '120 очков в «На время»', icon: 'award', reward: 380, check: () => (stats.modeMax?.time || 0) >= 120 },
    { id: 'time_games_15', category: 'time', name: 'Гонщик', desc: 'Сыграй 15 игр в «На время»', icon: 'rocket', reward: 110, check: () => (stats.modeGames?.time || 0) >= 15 },

    // === ШТОРМ ===
    { id: 'storm_15', category: 'storm', name: 'Против ветра', desc: '15 очков в «Шторме»', icon: 'wind', reward: 50, check: () => (stats.modeMax?.storm || 0) >= 15 },
    { id: 'storm_35', category: 'storm', name: 'Укротитель бури', desc: '35 очков в «Шторме»', icon: 'zap', reward: 120, check: () => (stats.modeMax?.storm || 0) >= 35 },
    { id: 'storm_70', category: 'storm', name: 'Око урагана', desc: '70 очков в «Шторме»', icon: 'wind', reward: 250, check: () => (stats.modeMax?.storm || 0) >= 70 },
    { id: 'storm_110', category: 'storm', name: 'Повелитель стихии', desc: '110 очков в «Шторме»', icon: 'crown', reward: 420, check: () => (stats.modeMax?.storm || 0) >= 110 },
    { id: 'storm_games_15', category: 'storm', name: 'Охотник за бурей', desc: 'Сыграй 15 игр в «Шторме»', icon: 'wind', reward: 120, check: () => (stats.modeGames?.storm || 0) >= 15 },

    // === ЗЕРКАЛЬНЫЙ ===
    { id: 'mirror_15', category: 'mirror', name: 'Зазеркалье', desc: '15 очков в «Зеркальном»', icon: 'mirror', reward: 50, check: () => (stats.modeMax?.mirror || 0) >= 15 },
    { id: 'mirror_35', category: 'mirror', name: 'Мастер отражений', desc: '35 очков в «Зеркальном»', icon: 'sparkles', reward: 120, check: () => (stats.modeMax?.mirror || 0) >= 35 },
    { id: 'mirror_65', category: 'mirror', name: 'Король зеркал', desc: '65 очков в «Зеркальном»', icon: 'crown', reward: 240, check: () => (stats.modeMax?.mirror || 0) >= 65 },
    { id: 'mirror_100', category: 'mirror', name: 'Иллюзионист', desc: '100 очков в «Зеркальном»', icon: 'gem', reward: 400, check: () => (stats.modeMax?.mirror || 0) >= 100 },
    { id: 'mirror_games_15', category: 'mirror', name: 'Сквозь стекло', desc: 'Сыграй 15 игр в «Зеркальном»', icon: 'mirror', reward: 120, check: () => (stats.modeGames?.mirror || 0) >= 15 },

    // === АНТИГРАВИТАЦИЯ ===
    { id: 'antigrav_15', category: 'antigravity', name: 'Выход на орбиту', desc: '15 очков в «Антигравитации»', icon: 'orbit', reward: 60, check: () => (stats.modeMax?.antigravity || 0) >= 15 },
    { id: 'antigrav_40', category: 'antigravity', name: 'Невесомость', desc: '40 очков в «Антигравитации»', icon: 'rocket', reward: 150, check: () => (stats.modeMax?.antigravity || 0) >= 40 },
    { id: 'antigrav_75', category: 'antigravity', name: 'Властелин орбит', desc: '75 очков в «Антигравитации»', icon: 'orbit', reward: 280, check: () => (stats.modeMax?.antigravity || 0) >= 75 },
    { id: 'antigrav_120', category: 'antigravity', name: 'Галактический зодчий', desc: '120 очков в «Антигравитации»', icon: 'star', reward: 450, check: () => (stats.modeMax?.antigravity || 0) >= 120 },
    { id: 'antigrav_games_15', category: 'antigravity', name: 'Космический рейс', desc: 'Сыграй 15 игр в «Антигравитации»', icon: 'rocket', reward: 130, check: () => (stats.modeGames?.antigravity || 0) >= 15 },

    // === ПРОГРЕСС ===
    { id: 'skins_3', category: 'progress', name: 'Коллекционер', desc: 'Открой 3 облика', icon: 'palette', reward: 40, check: () => unlockedSkins.length >= 3 },
    { id: 'skins_10', category: 'progress', name: 'Модник', desc: 'Открой 10 обликов', icon: 'palette', reward: 120, check: () => unlockedSkins.length >= 10 },
    { id: 'skins_20', category: 'progress', name: 'Кутюрье', desc: 'Открой 20 обликов', icon: 'crown', reward: 350, check: () => unlockedSkins.length >= 20 },
    { id: 'skins_all', category: 'progress', name: 'Все облики', desc: 'Собери все основные облики', icon: 'trophy', reward: 500, special: 'legend', check: () => {
        const buyable = Object.keys(SKINS).filter(k => k !== 'legend' && !SKINS[k].notBuyable && !SKINS[k].wheelOnly && !SKINS[k].exclusiveOnly && !SKINS[k].prestigeOnly && !SKINS[k].eventOnly && !SKINS[k].bpOnly);
        return buyable.every(k => unlockedSkins.includes(k));
    }},
    { id: 'rich_500', category: 'progress', name: 'Богач', desc: 'Накопи 500 монет', icon: 'coin', reward: 50, check: () => coins >= 500 },
    { id: 'rich_3000', category: 'progress', name: 'Магнат', desc: 'Накопи 3000 монет', icon: 'coin', reward: 200, check: () => coins >= 3000 },
    { id: 'rich_15000', category: 'progress', name: 'Миллионер', desc: 'Накопи 15 000 монет', icon: 'gem', reward: 500, check: () => coins >= 15000 },
    { id: 'level_10', category: 'progress', name: 'Ветеран', desc: 'Достигни 10 уровня', icon: 'star', reward: 80, check: () => level >= 10 },
    { id: 'level_25', category: 'progress', name: 'Элита', desc: 'Достигни 25 уровня', icon: 'award', reward: 180, check: () => level >= 25 },
    { id: 'blocks_1000', category: 'progress', name: 'Первый километр', desc: 'Построй суммарно 1000 м башен', icon: 'ruler', reward: 200, check: () => (stats.totalBlocks || 0) >= 1000 },
    { id: 'blocks_5000', category: 'progress', name: 'До стратосферы', desc: 'Построй суммарно 5000 м башен', icon: 'orbit', reward: 500, check: () => (stats.totalBlocks || 0) >= 5000 },
    { id: 'daily_1', category: 'progress', name: 'Испытатель', desc: 'Пройди 1 испытание дня', icon: 'calendar', reward: 30, check: () => stats.dailyCompleted >= 1 },
    { id: 'daily_10', category: 'progress', name: 'Мастер испытаний', desc: 'Пройди 10 испытаний дня', icon: 'target', reward: 120, check: () => stats.dailyCompleted >= 10 },
    { id: 'prestige_1', category: 'progress', name: 'Перерождение', desc: 'Выполни 1 престиж', icon: 'star', reward: 250, check: () => getPrestigeCount() >= 1 },
    { id: 'missions_10', category: 'progress', name: 'Миссионер', desc: 'Выполни 10 миссий дня', icon: 'tasks', reward: 150, check: () => stats.missionsCompleted >= 10 },
    { id: 'event_1', category: 'progress', name: 'Участник', desc: 'Забери награду из события', icon: 'gift', reward: 100, check: () => stats.eventsRewards >= 1 },
    { id: 'wheel_5', category: 'progress', name: 'Везунчик', desc: 'Крутани Колесо удачи 5 раз', icon: 'wheel', reward: 100, check: () => (stats.wheelSpins || 0) >= 5 },
    { id: 'minigames_5', category: 'progress', name: 'Аркадник', desc: 'Выиграй 5 мини-игр', icon: 'gamepad', reward: 100, check: () => (stats.minigamesWon || 0) >= 5 },
    { id: 'upgrades_5', category: 'progress', name: 'Инженер', desc: 'Купи 5 постоянных апгрейдов', icon: 'wrench', reward: 120, check: () => (stats.upgradesBought || 0) >= 5 },
    { id: 'upgrades_20', category: 'progress', name: 'Главный конструктор', desc: 'Купи 20 уровней апгрейдов', icon: 'settings', reward: 350, check: () => (stats.upgradesBought || 0) >= 20 },
    { id: 'contracts_3', category: 'progress', name: 'Наёмник', desc: 'Выполни 3 контракта', icon: 'scroll', reward: 150, check: () => (stats.contractsWon || 0) >= 3 },
    { id: 'contracts_15', category: 'progress', name: 'Охотник за кушем', desc: 'Выполни 15 контрактов', icon: 'scroll', reward: 400, check: () => (stats.contractsWon || 0) >= 15 },
    { id: 'gamble_5', category: 'progress', name: 'Фартовый', desc: 'Выиграй 5 раз в «Рискнуть кушем»', icon: 'dice', reward: 180, check: () => (stats.gambleWins || 0) >= 5 },
    { id: 'duels_3', category: 'progress', name: 'Дуэлянт', desc: 'Победи в 3 дуэлях по ссылке', icon: 'swords', reward: 180, check: () => (stats.duelsWon || 0) >= 3 },
    { id: 'duels_10', category: 'progress', name: 'Непобедимый', desc: 'Победи в 10 дуэлях по ссылке', icon: 'shield', reward: 420, check: () => (stats.duelsWon || 0) >= 10 },
    { id: 'daily_duel_1', category: 'progress', name: 'Дуэль дня', desc: 'Пройди первую дуэль дня за 60 секунд', icon: 'clock', reward: 140, check: () => Object.keys(localStorage).some(k => k.startsWith('towerDailyHeightDuel_') && localStorage.getItem(k) === 'won') },
    { id: 'daily_duel_7', category: 'progress', name: 'Неделя дуэлянта', desc: 'Победи в 7 ежедневных дуэлях', icon: 'calendar', reward: 380, check: () => Object.keys(localStorage).filter(k => k.startsWith('towerDailyHeightDuel_') && localStorage.getItem(k) === 'won').length >= 7 },
    { id: 'daily_duel_30', category: 'progress', name: 'Хроникёр дуэлей', desc: 'Победи в 30 ежедневных дуэлях', icon: 'crown', reward: 900, check: () => Object.keys(localStorage).filter(k => k.startsWith('towerDailyHeightDuel_') && localStorage.getItem(k) === 'won').length >= 30 },
    { id: 'biome_3', category: 'progress', name: 'Покоритель высот', desc: 'Достигни 3 разных биома', icon: 'orbit', reward: 160, check: () => (stats.biomesReached || 0) >= 3 },
    { id: 'biome_6', category: 'progress', name: 'Краеугольник', desc: 'Достигни космического биома', icon: 'star', reward: 420, check: () => (stats.biomesReached || 0) >= 6 },
    { id: 'biome_all', category: 'progress', name: 'Сквозь миры', desc: 'Посети все 6 игровых биомов', icon: 'orbit', reward: 650, check: () => (stats.biomesReached || 0) >= 6 },
    { id: 'pets_3', category: 'progress', name: 'Отряд дронов', desc: 'Владеешь 3 дронами-компаньонами', icon: 'cpu', reward: 180, check: () => (buildCosmeticsSave().ownedPets || []).length >= 3 },
    { id: 'pets_5', category: 'progress', name: 'Эскадрилья', desc: 'Владеешь всеми 5 дронами-компаньонами', icon: 'cpu', reward: 480, check: () => (buildCosmeticsSave().ownedPets || []).length >= 5 },
    { id: 'effects_3', category: 'progress', name: 'Коллекция вспышек', desc: 'Владеешь 3 эффектами попадания', icon: 'sparkles', reward: 180, check: () => (buildCosmeticsSave().ownedHitEffects || []).length >= 3 },
    { id: 'effects_5', category: 'progress', name: 'Полный спектр', desc: 'Владеешь всеми 5 эффектами попадания', icon: 'sparkles', reward: 500, check: () => (buildCosmeticsSave().ownedHitEffects || []).length >= 5 },
    { id: 'crate_10', category: 'progress', name: 'Контейнерщик', desc: 'Открой 10 контейнеров', icon: 'box', reward: 220, check: () => (loadGame().cratesOpened || 0) >= 10 },
    { id: 'crate_50', category: 'progress', name: 'Король контейнеров', desc: 'Открой 50 контейнеров', icon: 'box', reward: 600, check: () => (loadGame().cratesOpened || 0) >= 50 },
    { id: 'perk_1', category: 'progress', name: 'Первая ветка', desc: 'Разблокируй осмысленный перк', icon: 'sparkles', reward: 120, check: () => loadPerks().length >= 1 },
    { id: 'perk_5', category: 'progress', name: 'Архитектор перков', desc: 'Разблокируй все осмысленные перки', icon: 'crown', reward: 500, check: () => loadPerks().length >= PERK_NODES.length },
    { id: 'skin_evolution_1', category: 'progress', name: 'Новая форма', desc: 'Получи улучшенную форму одного скина', icon: 'palette', reward: 220, check: () => Object.keys(safeGetItem('towerSkinEvolution', {})).length >= 1 },
];

// ============ STATE ============
const IS_MOBILE = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || window.innerWidth < 768;
let lowPerfMode = false, lastPerfCheck = 0, lowFpsStrikes = 0, rafId = null;
let previewSkin = null;

const BLOCK_SIZE = CFG.BLOCK_SIZE;
const BLOCK_HEIGHT = CFG.BLOCK_HEIGHT;
const BASE_SPEED = CFG.BASE_SPEED;

let dynamicMaxSpeed = CFG.DEFAULT_MAX_SPEED;
let scene, camera, renderer;
let sceneLights = null;
let bgStarsGroup = null;
let blocks = [], debris = [], confetti = [], perfectWaves = [], seamFlashes = [];
let landingShadow = null;
let currentBlock, nextBlockData, direction = 1;
let score = 0, combo = 0, runPerfects = 0;
let runGoalDone = false;
let runStartPerfects = 0, runStartBroken = false;
let runFury = 0, runRotations = 0;

let cameraAngle = Math.PI / 4;
let targetCameraAngle = Math.PI / 4;

let selectedContractId = null;
let activeContract = null;
let dailyContractState = validateObject(safeGetItem(STORAGE_KEYS.DAILY_CONTRACT, null), {});

function isDailyContractDoneToday() {
    const daily = getDailyContract();
    return dailyContractState?.date === new Date().toDateString() && dailyContractState?.completedId === daily.id;
}

let currentRunSeed = generateRunSeed();
let runRng = Math.random;
let activeDuel = null;
let pendingDuelInvite = null;
let duelLineGroup = null, duelLinePassed = false;

let coins = safeParseInt(safeGetItem(STORAGE_KEYS.COINS, '0'), 0);
let sessionCoins = 0, sessionXP = 0;
let highScore = safeParseInt(safeGetItem(STORAGE_KEYS.HIGH_SCORE, '0'), 0);
let bestHeight = safeParseInt(safeGetItem('towerBestHeight', String(highScore)), highScore);
let recordLineGroup = null, recordLinePassed = false;

let currentSkin = (typeof safeGetItem(STORAGE_KEYS.SKIN, 'default') === 'string') ? safeGetItem(STORAGE_KEYS.SKIN, 'default') : 'default';
if (!SKINS[currentSkin]) currentSkin = 'default';
let unlockedSkins = validateArray(safeGetItem(STORAGE_KEYS.SKINS, ['default']), ['default']);
let unlockedFeatures = validateObject(safeGetItem(STORAGE_KEYS.FEATURES, {}), {});

// ============ МОСТ СО СЛОЕМ СОХРАНЕНИЙ КОСМЕТИКИ (storage.js) ============
// game.js — источник истины по монетам и обликам; storage.js хранит дронов,
// эффекты попадания и осколки. Перед операцией в shop-модули отдаётся временный
// снимок, после — результат переносится обратно в основные ключи localStorage.
let cosmeticsSave = null;

function buildCosmeticsSave() {
    const base = cosmeticsSave || loadGame();
    base.coins = coins;
    base.currentSkin = currentSkin;
    base.ownedSkins = unlockedSkins.slice();
    // Синхронизируем активную экипировку из живых переменных, чтобы сохранение её не затирало
    base.ownedPets = validateArray(base.ownedPets, []);
    base.ownedHitEffects = validateArray(base.ownedHitEffects, ['none']);
    if (currentPet && PETS[currentPet]) {
        base.currentPet = currentPet;
        if (!base.ownedPets.includes(currentPet)) base.ownedPets.push(currentPet);
    } else if (base.currentPet && PETS[base.currentPet] && !base.ownedPets.includes(base.currentPet)) {
        base.ownedPets.push(base.currentPet);
    }
    if (currentHitEffect && HIT_EFFECTS[currentHitEffect]) {
        base.currentHitEffect = currentHitEffect;
        if (!base.ownedHitEffects.includes(currentHitEffect)) base.ownedHitEffects.push(currentHitEffect);
    }
    // Рамки профиля: нормализация на случай старых/повреждённых сейвов
    base.ownedFrames = validateArray(base.ownedFrames, ['frame_default']).filter(id => Boolean(PROFILE_FRAMES[id]));
    if (!base.ownedFrames.includes('frame_default')) base.ownedFrames.unshift('frame_default');
    if (!PROFILE_FRAMES[base.currentFrame] || !base.ownedFrames.includes(base.currentFrame)) base.currentFrame = 'frame_default';
    return base;
}

function readEvolutionLevels() {
    let save = cosmeticsSave;
    if (!save || typeof save !== 'object') {
        const raw = safeGetItem('towerHypeSave', null);
        save = (raw && typeof raw === 'object') ? raw : {};
    }
    return {
        skinEvolution: (save.skinEvolution && typeof save.skinEvolution === 'object') ? save.skinEvolution : {},
        petEvolution: (save.petEvolution && typeof save.petEvolution === 'object') ? save.petEvolution : {},
    };
}

function getPetEvolutionLevel(petId) {
    if (!petId) return 1;
    const { petEvolution } = readEvolutionLevels();
    return Math.max(1, Math.min(3, Math.floor(Number(petEvolution[petId]) || 1)));
}

function applyCosmeticsSave(data) {
    if (!data || typeof data !== 'object') return;
    cosmeticsSave = data;
    if (Number.isFinite(data.coins)) {
        coins = Math.max(0, Math.floor(data.coins));
        safeSetItem(STORAGE_KEYS.COINS, coins);
    }
    if (typeof data.currentSkin === 'string' && SKINS[data.currentSkin]) {
        currentSkin = data.currentSkin;
        safeSetItem(STORAGE_KEYS.SKIN, currentSkin);
    }
    if (Array.isArray(data.ownedSkins)) {
        unlockedSkins = validateArray(data.ownedSkins, ['default']).filter(id => Boolean(SKINS[id]));
        if (!unlockedSkins.includes('default')) unlockedSkins.unshift('default');
        safeSetItem(STORAGE_KEYS.SKINS, unlockedSkins);
    }
    ({ currentPet, currentHitEffect } = readActiveLoadoutFromSave());
    syncCompanionDroneMesh();
    renderShopBuffs();
    applyProfileFrame();
    scheduleCloudSave();
}

function persistCosmetics(data) {
    const fresh = loadGame();
    if (data && typeof data === 'object') {
        if (Number.isFinite(data.coins)) fresh.coins = Math.max(0, Math.floor(data.coins));
        if (typeof data.currentSkin === 'string' && SKINS[data.currentSkin]) fresh.currentSkin = data.currentSkin;
        if (Array.isArray(data.ownedSkins)) fresh.ownedSkins = data.ownedSkins.slice();
        if (Array.isArray(data.ownedPets)) fresh.ownedPets = data.ownedPets.slice();
        if (Array.isArray(data.ownedHitEffects)) fresh.ownedHitEffects = data.ownedHitEffects.slice();
        if ('currentPet' in data) fresh.currentPet = data.currentPet;
        if ('currentHitEffect' in data) fresh.currentHitEffect = data.currentHitEffect;
        if (data.skinShards && typeof data.skinShards === 'object') fresh.skinShards = data.skinShards;
        if (data.skinEvolution && typeof data.skinEvolution === 'object') fresh.skinEvolution = data.skinEvolution;
        if (data.petEvolution && typeof data.petEvolution === 'object') fresh.petEvolution = data.petEvolution;
        if (Number.isFinite(data.shards)) fresh.shards = Math.max(0, Math.floor(data.shards));
        if (Number.isFinite(data.cratesOpened)) fresh.cratesOpened = Math.max(0, Math.floor(data.cratesOpened));
        if (data.crateCounts && typeof data.crateCounts === 'object') fresh.crateCounts = data.crateCounts;
        if (Array.isArray(data.ownedFrames)) fresh.ownedFrames = data.ownedFrames.slice();
        if (typeof data.currentFrame === 'string') fresh.currentFrame = data.currentFrame;
    }
    cosmeticsSave = saveGame(fresh);
    applyCosmeticsSave(cosmeticsSave);
}

function readActiveLoadoutFromSave() {
    const raw = safeGetItem('towerHypeSave', null);
    const parsed = validateObject(raw, null);
    const petKey = parsed?.currentPet || safeGetItem('towerCurrentPet', null);
    const effKey = parsed?.currentHitEffect || safeGetItem('towerCurrentHitEffect', 'none');
    return {
        currentPet: (petKey && PETS[petKey]) ? petKey : null,
        currentHitEffect: (effKey && HIT_EFFECTS[effKey]) ? effKey : 'none',
    };
}
let { currentPet, currentHitEffect } = readActiveLoadoutFromSave();
let companionDroneGroup = null;
let hitEffectParticles = [];

let gameState = GAME_STATES.MENU, gameMode = GAME_MODES.CLASSIC;
let currentMenuTab = 'play', currentShopTab = 'skins';
let windStrength = 0, windDirection = 1, windGustTimer = null;
let movingAxis = 'x', currentSpeed = BASE_SPEED, currentBaseSize = BLOCK_SIZE;
let perfectWaveTexture = null, glowTexture = null;
let currentBiomeIndex = 0, targetBgColor = new THREE.Color(BIOME_COLORS[0]);
let shakeIntensity = 0, cameraZoomPulse = 0;
let hitStopUntil = 0;
let odometerRafs = [];
let gamblePot = 0, gambleUsed = false, gambleContractNote = '';
let pendingGameOverStats = null;
let timeLeft = CFG.DEFAULT_TIME_LIMIT, timeAttackTimer = null;
let showTutorialHint = !safeGetItem(STORAGE_KEYS.TUTORIAL_SHOWN, false);
let tutorialHasDropped = false;
let clock = new THREE.Clock();
let newQuestsTimeout = null, quests = [];
let isFury = false, furyBlocksLeft = 0;
let dailyModifiers = {}, dailyChallengeActive = false;
let dailyHeightDuelActive = false, dailyHeightDuelTarget = 0;
let currentLbMode = GAME_MODES.CLASSIC;

let secondChanceUsed = false, secondChanceActive = false, secondChanceEndTime = 0, secondChanceRaf = null;
let overviewActive = false, overviewTargetZoom = 1, overviewTargetY = 0, overviewSkipped = false, overviewSkipReadyAt = 0;
let wheelController = null, wheelTimerInterval = null;

let activeBPSeason = getActiveBPSeason();
let bpState = loadBPState(activeBPSeason.id);
let currentBPTab = 'rewards';

const DEFAULT_SETTINGS = { ...DEFAULTS.SETTINGS, lowPerf: false };
const DEFAULT_STATS = { ...DEFAULTS.STATS, missionsCompleted: 0, eventsRewards: 0, contractsWon: 0, duelsWon: 0, duelsPlayed: 0, totalBlocks: 0, gambleWins: 0, gamblePlayed: 0, bombsDefused: 0 };

let settings = { ...DEFAULT_SETTINGS, ...validateObject(safeGetItem(STORAGE_KEYS.SETTINGS, null), DEFAULT_SETTINGS) };
function saveSettings() { safeSetItem(STORAGE_KEYS.SETTINGS, settings); scheduleCloudSave(); }

let stats = { ...DEFAULT_STATS, ...validateObject(safeGetItem(STORAGE_KEYS.STATS, null), DEFAULT_STATS) };
if (!stats.modeMax || typeof stats.modeMax !== 'object') stats.modeMax = {};
if (!stats.modeGames || typeof stats.modeGames !== 'object') stats.modeGames = {};
if (stats.wheelSpins === undefined) stats.wheelSpins = 0;
if (stats.minigamesWon === undefined) stats.minigamesWon = 0;
if (stats.upgradesBought === undefined) stats.upgradesBought = 0;
if (stats.contractsWon === undefined) stats.contractsWon = 0;
if (stats.duelsWon === undefined) stats.duelsWon = 0;
if (stats.duelsPlayed === undefined) stats.duelsPlayed = 0;
if (stats.totalBlocks === undefined) stats.totalBlocks = stats.totalPerfect || 0;
if (stats.gambleWins === undefined) stats.gambleWins = 0;
if (stats.gamblePlayed === undefined) stats.gamblePlayed = 0;
if (stats.bombsDefused === undefined) stats.bombsDefused = 0;
function saveStats() { safeSetItem(STORAGE_KEYS.STATS, stats); scheduleCloudSave(); }

let totalScoreAllTime = safeParseInt(safeGetItem(STORAGE_KEYS.TOTAL_SCORE, '0'), 0);
function saveTotalScore() { safeSetItem(STORAGE_KEYS.TOTAL_SCORE, String(totalScoreAllTime)); }

let recentScores = validateArray(safeGetItem(STORAGE_KEYS.RECENT_SCORES, []), []);
function saveRecentScores() { safeSetItem(STORAGE_KEYS.RECENT_SCORES, recentScores); }

let unlockedAchievements = validateArray(safeGetItem(STORAGE_KEYS.ACHIEVEMENTS, []), []);
function saveAchievements() { safeSetItem(STORAGE_KEYS.ACHIEVEMENTS, unlockedAchievements); scheduleCloudSave(); }

let xpTotal = safeParseInt(safeGetItem(STORAGE_KEYS.XP, '0'), 0);
let level = safeParseInt(safeGetItem(STORAGE_KEYS.LEVEL, '1'), 1);
function saveLevelProgress() { safeSetItem(STORAGE_KEYS.XP, String(xpTotal)); safeSetItem(STORAGE_KEYS.LEVEL, String(level)); scheduleCloudSave(); }

let streak = safeParseInt(safeGetItem(STORAGE_KEYS.STREAK, '0'), 0);
let lastVisitDate = safeGetItem(STORAGE_KEYS.LAST_VISIT, '') || '';
let dailyRewardPending = false, dailyRewardAmount = 0;
let leaderboard = validateArray(safeGetItem(STORAGE_KEYS.LEADERBOARD, []), []);
function saveLeaderboard() { safeSetItem(STORAGE_KEYS.LEADERBOARD, leaderboard); }
leaderboard.forEach(e => { if (e.mode && e.score > (stats.modeMax[e.mode] || 0)) stats.modeMax[e.mode] = e.score; });

let ownedPowerups = { ...DEFAULTS.POWERUPS, ...validateObject(safeGetItem(STORAGE_KEYS.POWERUPS, null), {}) };
function savePowerups() { safeSetItem(STORAGE_KEYS.POWERUPS, ownedPowerups); scheduleCloudSave(); }

let activePowerups = { ...DEFAULTS.ACTIVE_POWERUPS };
let lastUsedPowerups = { ...DEFAULTS.ACTIVE_POWERUPS };
let pendingGameMode = null, gameOverTimers = [];
function clearGameOverTimers() {
    gameOverTimers.forEach(id => clearTimeout(id));
    gameOverTimers = [];
    odometerRafs.forEach(id => cancelAnimationFrame(id));
    odometerRafs = [];
}

let chests = validateArray(safeGetItem(STORAGE_KEYS.CHESTS, []), []);
function saveChests() { safeSetItem(STORAGE_KEYS.CHESTS, chests); scheduleCloudSave(); }

let missions = [], missionsTimerInterval = null;
let currentEvent = null, eventNotificationInterval = null;
let activeMinigame = null, minigamesCooldownInterval = null;
let pendingPrestigeRewards = [];

configureAudio({
    isSfxEnabled: () => settings.sfxEnabled,
    isMusicEnabled: () => settings.musicEnabled,
    isPlaying: () => gameState === GAME_STATES.PLAYING,
    getMusicPhase: () => (isFury ? 4 : score >= CFG.MUSIC_PHASE_3_SCORE ? 3 : score >= CFG.MUSIC_PHASE_2_SCORE ? 2 : 1),
});

function getCurrentSeason() { const m = new Date().getMonth() + 1; return SEASONS.find(s => s.months.includes(m)) || SEASONS[0]; }
function getSkinModifiers() {
    const base = (SKINS[currentSkin] && SKINS[currentSkin].modifiers) || {};
    const { skinEvolution, petEvolution } = readEvolutionLevels();
    const combined = getCombinedModifiers({
        currentSkin,
        currentPet,
        skinEvolution,
        petEvolution,
    });
    return {
        ...base,
        coinMult: combined.coinMult,
        scoreMult: combined.scoreMult,
        xpMult: combined.xpMult,
        speedMult: combined.speedMult,
    };
}
function getBgColors() { return BIOME_COLORS; }
function getActiveSceneSkinKey() { return (gameState === GAME_STATES.MENU && previewSkin) ? previewSkin : currentSkin; }

function getSkinSoundMaterial(skinKey) {
    const p = SKINS[skinKey]?.pattern || 'none';
    if (['frost', 'gem', 'chrono', 'sakura'].includes(p)) return 'crystal';
    if (['bricks', 'runes', 'eclipse', 'magma'].includes(p)) return 'stone';
    if (['circuit', 'holo', 'synth', 'plasma', 'bio', 'grid'].includes(p)) return 'synth';
    if (['royal', 'first_wipe', 'celestial', 'hex'].includes(p)) return 'gold';
    return 'default';
}

// ============ DOM ============
const $ = id => document.getElementById(id);
const splashScreen = $('splash-screen'), restartPowerupsBtn = $('restart-powerups-btn');
const scoreEl = $('score'), highScoreEl = $('high-score'), gameCoinsEl = $('game-coins');
const gameOverEl = $('game-over'), pauseScreen = $('pause-screen'), rulesScreen = $('rules-screen'), startScreen = $('start-screen');
const achScreen = $('achievements-screen'), lbScreen = $('leaderboard-screen'), settingsScreen = $('settings-screen'), dailyScreen = $('daily-screen');
const powerupsScreen = $('powerups-screen'), chestScreen = $('chest-screen');
const battlepassScreen = $('battlepass-screen'), bpOpenBtn = $('bp-open-btn'), bpBannerSeasonEl = $('bp-banner-season'), bpBannerLvlEl = $('bp-banner-lvl'), bpBannerFillEl = $('bp-banner-fill'), bpBannerSubEl = $('bp-banner-sub'), bpBannerBadgeEl = $('bp-banner-badge');
const bpSeasonTitleEl = $('bp-season-title'), bpSeasonDatesEl = $('bp-season-dates'), bpLevelPillEl = $('bp-level-pill'), bpStarsTextEl = $('bp-stars-text'), bpStarsFillEl = $('bp-stars-fill'), bpBuyPremiumBtn = $('bp-buy-premium-btn'), bpClaimAllWrap = $('bp-claim-all-wrap'), bpClaimAllBtn = $('bp-claim-all-btn'), bpRewardsListEl = $('bp-rewards-list'), bpTasksListEl = $('bp-tasks-list');
const prestigeConfirmScreen = $('prestige-confirm-screen'), eventScreen = $('event-screen');
const minigamesScreen = $('minigames-screen'), minigamesStatusEl = $('minigames-status'), minigamesListEl = $('minigames-list'), minigameStageEl = $('minigame-stage'), minigameResultEl = $('minigame-result');
const upgradesListEl = $('upgrades-list'), contractListEl = $('contract-list'), contractHudEl = $('contract-hud');
const duelHudEl = $('duel-hud'), duelResultBoxEl = $('duel-result-box'), duelResultTitleEl = $('duel-result-title'), duelResultSubEl = $('duel-result-sub');
const duelInviteScreen = $('duel-invite-screen'), duelInviteTitleEl = $('duel-invite-title'), duelInviteDescEl = $('duel-invite-desc'), duelInviteModeEl = $('duel-invite-mode'), duelInviteTargetEl = $('duel-invite-target');
const titlesScreen = $('titles-screen'), titlesListEl = $('titles-list'), titlesProgressEl = $('titles-progress');
const profileTitleBtn = $('profile-title-btn'), profileTitleIconEl = $('profile-title-icon'), profileTitleNameEl = $('profile-title-name'), profileCardEl = $('profile-card');
const statTotalHeightEl = $('stat-total-height'), statHeightCompareEl = $('stat-height-compare');
const statAccuracyEl = $('stat-accuracy'), statMaxComboEl = $('stat-max-combo'), statDuelsEl = $('stat-duels');
const statGambleEl = $('stat-gamble'), statContractsEl = $('stat-contracts'), statGamesEl = $('stat-games');
const adminPanelBtn = $('admin-panel-btn'), adminScreen = $('admin-screen'), adminMyIdEl = $('admin-my-id'), adminPinScreen = $('admin-pin-screen');
const adminTgIdInput = $('admin-tg-id'), adminCoinsInput = $('admin-coins'), adminLevelModeSelect = $('admin-level-mode'), adminLevelValInput = $('admin-level-val');
const adminErrorEl = $('admin-error'), adminResultBox = $('admin-result-box'), adminLinkOutput = $('admin-link-output');
const wheelScreen = $('wheel-screen'), wheelCanvas = $('wheel-canvas'), wheelStatusEl = $('wheel-status'), wheelResultEl = $('wheel-result'), wheelSpinBtn = $('wheel-spin-btn'), wheelBannerDescEl = $('wheel-banner-desc'), wheelBannerDotEl = $('wheel-banner-dot');
const rerollMissionsBtn = $('reroll-missions-btn');
const secondChanceOverlay = $('second-chance-overlay'), secondChanceSubEl = $('second-chance-sub'), secondChanceTimerFill = $('second-chance-timer-fill'), secondChanceBuyBtn = $('second-chance-buy'), secondChanceSkipBtn = $('second-chance-skip');
const towerHeightBanner = $('tower-height-banner'), towerHeightMetersEl = $('tower-height-meters'), towerHeightCompareEl = $('tower-height-compare'), gameOverHeightEl = $('game-over-height');
const perfectText = $('perfect-text'), comboText = $('combo-text'), milestoneText = $('milestone-text'), bonusText = $('bonus-text'), levelupPopup = $('levelup-popup'), achievementPopup = $('achievement-popup');
const finalScoreVal = $('final-score-val'), gameCoinsEarnedEl = $('game-coins-earned'), gameXPEarnedEl = $('game-xp-earned');
const gambleBoxEl = $('gamble-box'), gambleBtn = $('gamble-btn'), gambleResultEl = $('gamble-result');
const timerEl = $('timer'), modeLabel = $('mode-label'), windIndicatorEl = $('wind-indicator'), windFillEl = $('wind-fill');
const questsEl = $('quests'), muteBtn = $('mute-btn'), pauseBtn = $('pause-btn'), menuToggleBtn = $('menu-toggle-btn'), tutorialEl = $('tutorial'), screenFlash = $('screen-flash');
const skinListEl = $('skin-list'), menuCoinsEl = $('menu-coins'), shopProgressEl = $('shop-progress');
const petsListEl = $('pets-list'), effectsListEl = $('effects-list'), cratesListEl = $('crates-list'), framesListEl = $('frames-list');
const achListEl = $('ach-list'), achProgressEl = $('ach-progress');
const menuLevelNum = $('menu-level-num'), menuXPFill = $('menu-xp-fill'), menuXPText = $('menu-xp-text'), menuStreakEl = $('menu-streak');
const dailyStreakText = $('daily-streak-text'), dailyCoinsReward = $('daily-coins-reward'), dailySubText = $('daily-sub-text'), activePowerupsEl = $('active-powerups');
const dailyBannerEl = $('daily-challenge-banner'), dailyNameEl = $('daily-name'), dailyDescEl = $('daily-desc'), dailyIconEl = $('daily-icon'), dailyPlayBtn = $('daily-play-btn');
const dailyHeightDuelTargetEl = $('daily-height-duel-target'), dailyHeightDuelBtn = $('daily-height-duel-btn');
const seasonPillEl = $('season-pill'), victoryCrownEl = $('victory-crown');
const comboIndicatorEl = $('combo-indicator'), comboProgressFillEl = $('combo-progress-fill'), comboMultiplierTextEl = $('combo-multiplier-text'), furyChargeTextEl = $('fury-charge-text');
const missionsListEl = $('missions-list'), missionsStatsTextEl = $('missions-stats-text'), missionsAvailableTextEl = $('missions-available-text'), missionsTimerEl = $('missions-timer'), missionsBadgeEl = $('missions-badge');
const prestigeSectionEl = $('prestige-section'), prestigeCountBadgeEl = $('prestige-count-badge'), prestigeProfileBadgeEl = $('prestige-profile-badge'), prestigeCountDisplayEl = $('prestige-count-display'), prestigeBonusTextEl = $('prestige-bonus-text'), prestigeProgressFillEl = $('prestige-progress-fill'), prestigeProgressTextEl = $('prestige-progress-text'), prestigeActivateBtnEl = $('prestige-activate-btn');
const prestigeCoinsPreviewEl = $('prestige-coins-preview'), prestigeChestsPreviewEl = $('prestige-chests-preview'), prestigeBonusPreviewEl = $('prestige-bonus-preview'), prestigeConfirmBtn = $('prestige-confirm-btn'), prestigeCancelBtn = $('prestige-cancel-btn');
const eventBannerEl = $('event-banner'), eventIconEl = $('event-icon'), eventLabelEl = $('event-label'), eventNameEl = $('event-name'), eventDescEl = $('event-desc'), eventBadgeEl = $('event-badge'), eventProgressFillEl = $('event-progress-fill'), eventProgressTextEl = $('event-progress-text');
const eventModalIconEl = $('event-modal-icon'), eventTitleEl = $('event-title'), eventModalDescEl = $('event-modal-desc'), eventModalDatesEl = $('event-modal-dates'), eventRewardsTimelineEl = $('event-rewards-timeline');

if (highScoreEl) highScoreEl.innerText = `РЕКОРД: ${highScore}`;

// ============ БОЕВОЙ ПРОПУСК ============
function syncBPSeason() {
    const cur = getActiveBPSeason();
    if (!bpState || bpState.seasonId !== cur.id) {
        activeBPSeason = cur;
        bpState = loadBPState(cur.id);
    } else {
        activeBPSeason = cur;
    }
}

function getBPRewardCallbacks() {
    return {
        addCoins: (amt, opts) => addCoins(amt, opts),
        addPowerup: (pu, cnt) => {
            ownedPowerups[pu] = (ownedPowerups[pu] || 0) + cnt;
            savePowerups();
        },
        addChest: (type, meta) => addChest(type, meta),
        addWheelSpins: (cnt) => {
            addBonusWheelSpins(cnt);
            updateWheelUI();
        },
        addSkin: (skinId) => {
            if (SKINS[skinId] && !unlockedSkins.includes(skinId)) {
                unlockedSkins.push(skinId);
                safeSetItem(STORAGE_KEYS.SKINS, unlockedSkins);
                scheduleCloudSave();
                checkAchievements();
            }
        },
    };
}

function updateBPBannerUI() {
    syncBPSeason();
    const info = getBPLevelInfo(bpState.stars);
    const claimable = getBPClaimableCount(bpState);

    if (bpBannerSeasonEl) bpBannerSeasonEl.textContent = `БП · ${activeBPSeason.name}`;
    if (bpBannerLvlEl) bpBannerLvlEl.textContent = `Ур. ${info.level}/${BP_MAX_LEVEL}`;
    if (bpBannerFillEl) bpBannerFillEl.style.width = `${info.progressPct}%`;
    if (bpBannerSubEl) {
        bpBannerSubEl.textContent = info.level >= BP_MAX_LEVEL
            ? `Максимальный уровень достигнут · Осталось ${activeBPSeason.daysLeft} дн.`
            : `${info.intoLevel} / ${info.neededForNext} ★ · Осталось ${activeBPSeason.daysLeft} дн.`;
    }
    if (bpBannerBadgeEl) {
        bpBannerBadgeEl.style.display = claimable > 0 ? 'inline-flex' : 'none';
        bpBannerBadgeEl.textContent = String(claimable);
    }
    updateMissionsBadge();
}

function switchBPTab(tab) {
    currentBPTab = tab === 'tasks' ? 'tasks' : 'rewards';
    document.querySelectorAll('.bp-subtab').forEach(b => b.classList.toggle('active', b.dataset.bpTab === currentBPTab));
    if (bpRewardsListEl) bpRewardsListEl.style.display = currentBPTab === 'rewards' ? 'flex' : 'none';
    if (bpTasksListEl) bpTasksListEl.style.display = currentBPTab === 'tasks' ? 'flex' : 'none';
}

function renderBattlePassModal() {
    syncBPSeason();
    const info = getBPLevelInfo(bpState.stars);
    const claimable = getBPClaimableCount(bpState);

    if (bpSeasonTitleEl) bpSeasonTitleEl.textContent = `Сезон ${activeBPSeason.id} · ${activeBPSeason.name}`;
    if (bpSeasonDatesEl) bpSeasonDatesEl.textContent = `${activeBPSeason.start} – ${activeBPSeason.end} (осталось ${activeBPSeason.daysLeft} дн.)`;
    if (bpLevelPillEl) bpLevelPillEl.textContent = `Ур. ${info.level}/${BP_MAX_LEVEL}`;
    if (bpStarsTextEl) bpStarsTextEl.textContent = `${info.stars} / ${info.maxStars} ★`;
    if (bpStarsFillEl) bpStarsFillEl.style.width = `${info.progressPct}%`;

    if (bpBuyPremiumBtn) {
        if (bpState.premiumUnlocked) {
            bpBuyPremiumBtn.className = 'bp-buy-btn unlocked';
            bpBuyPremiumBtn.disabled = true;
            bpBuyPremiumBtn.innerHTML = `${icon('check', 'ic-xs')} ПРЕМИУМ АКТИВЕН`;
        } else {
            bpBuyPremiumBtn.className = 'bp-buy-btn';
            bpBuyPremiumBtn.disabled = coins < BP_PREMIUM_PRICE;
            bpBuyPremiumBtn.innerHTML = `${BP_PREMIUM_PRICE.toLocaleString('ru-RU')} ${icon('coin', 'ic-xs')}`;
        }
    }

    if (bpClaimAllWrap && bpClaimAllBtn) {
        const levelClaimable = (() => {
            let c = 0;
            for (let lvl = 1; lvl <= info.level; lvl++) {
                if (!bpState.claimedBase.includes(lvl)) c++;
                if (bpState.premiumUnlocked && !bpState.claimedPremium.includes(lvl)) c++;
            }
            return c;
        })();
        bpClaimAllWrap.style.display = levelClaimable > 0 ? 'block' : 'none';
        bpClaimAllBtn.textContent = `ЗАБРАТЬ ВСЕ ДОСТУПНЫЕ (${levelClaimable})`;
    }

    if (bpRewardsListEl) {
        bpRewardsListEl.innerHTML = '';
        const rewardsList = buildSeasonRewards(activeBPSeason);
        rewardsList.forEach(entry => {
            const reached = info.level >= entry.level;
            const baseClaimed = bpState.claimedBase.includes(entry.level);
            const premClaimed = bpState.claimedPremium.includes(entry.level);

            const baseBtn = baseClaimed
                ? `<button class="bp-slot-btn done" disabled>${icon('check', 'ic-xs')}</button>`
                : reached
                    ? `<button class="bp-slot-btn claim" data-bp-lvl="${entry.level}" data-bp-track="base">ЗАБРАТЬ</button>`
                    : `<button class="bp-slot-btn locked" disabled>${entry.requiredStars}★</button>`;

            const premBtn = premClaimed
                ? `<button class="bp-slot-btn done" disabled>${icon('check', 'ic-xs')}</button>`
                : !bpState.premiumUnlocked
                    ? `<button class="bp-slot-btn locked" disabled>${icon('lock', 'ic-xs')}</button>`
                    : reached
                        ? `<button class="bp-slot-btn claim" data-bp-lvl="${entry.level}" data-bp-track="premium">ЗАБРАТЬ</button>`
                        : `<button class="bp-slot-btn locked" disabled>${entry.requiredStars}★</button>`;

            const card = document.createElement('div');
            card.className = 'bp-level-card' + (reached ? ' reached' : '');
            card.innerHTML = `
                <div class="bp-level-top">
                    <span>Уровень ${entry.level}</span>
                    <span>${entry.requiredStars} ★</span>
                </div>
                <div class="bp-tracks-row">
                    <div class="bp-slot">
                        <span class="bp-slot-label">${formatBPRewardLabel(entry.base)}</span>
                        ${baseBtn}
                    </div>
                    <div class="bp-slot prem">
                        <span class="bp-slot-label">${icon('crown', 'ic-xs ic-gold')} ${formatBPRewardLabel(entry.premium)}</span>
                        ${premBtn}
                    </div>
                </div>
            `;
            bpRewardsListEl.appendChild(card);
        });

        bpRewardsListEl.querySelectorAll('button.bp-slot-btn.claim').forEach(btn => {
            safeClick(btn, () => {
                const lvl = Number(btn.dataset.bpLvl);
                const track = btn.dataset.bpTrack;
                const res = claimBPLevelReward(bpState, activeBPSeason, lvl, track, getBPRewardCallbacks());
                if (res.success) {
                    playSound('quest');
                    triggerHaptic('success');
                    showPopup(bonusText, res.label, 1400, 'gift');
                    updateCoinUI();
                    renderBattlePassModal();
                    updateBPBannerUI();
                }
            });
        });
    }

    if (bpTasksListEl) {
        bpTasksListEl.innerHTML = '';
        bpState.tasks.forEach(task => {
            const pct = Math.min(100, Math.round((task.current / Math.max(1, task.target)) * 100));
            const done = task.current >= task.target;
            const actionHtml = task.claimed
                ? `<span class="mission-claimed-badge">${icon('check', 'ic-xs')} Получено</span>`
                : done
                    ? `<button class="mission-claim-btn" data-bp-task="${task.id}">+${task.stars} ★</button>`
                    : `<span class="mission-reward-text">+${task.stars} ★</span>`;

            const item = document.createElement('div');
            item.className = 'mission-item' + (done && !task.claimed ? ' completed' : '') + (task.claimed ? ' claimed' : '');
            item.innerHTML = `
                <div class="mission-icon">${renderIcon(task.icon, 'ic-sm')}</div>
                <div class="mission-info">
                    <span class="mission-text">${task.text}</span>
                    <div class="mission-progress-bar"><div class="mission-progress-fill" style="width:${pct}%"></div></div>
                    <span class="mission-progress-text">${task.current} / ${task.target}</span>
                </div>
                <div class="mission-reward">${actionHtml}</div>
            `;
            bpTasksListEl.appendChild(item);
        });

        bpTasksListEl.querySelectorAll('button[data-bp-task]').forEach(btn => {
            safeClick(btn, () => {
                const res = claimBPSeasonTask(bpState, btn.dataset.bpTask);
                if (res.success) {
                    playSound('mission_complete');
                    triggerHaptic('success');
                    showPopup(bonusText, `+${res.starsAdded} ★ Боевого пропуска!`, 1400, 'star');
                    renderBattlePassModal();
                    updateBPBannerUI();
                }
            });
        });
    }
}

function openBattlePassModal() {
    if (!battlepassScreen) return;
    renderBattlePassModal();
    switchBPTab(currentBPTab);
    showModal(battlepassScreen);
}

// ============ СЕЗОН, DAILY, КОМБО, МОНЕТЫ, XP ============
function initSeason() {
    const season = getCurrentSeason();
    const parts = [];
    if (season.coinMult > 1) parts.push(`+${Math.round((season.coinMult - 1) * 100)}% монет`);
    if (season.xpMult > 1) parts.push(`+${Math.round((season.xpMult - 1) * 100)}% XP`);
    if (parts.length > 0 && seasonPillEl) {
        seasonPillEl.innerHTML = `${renderIcon(season.icon, 'ic-xs ic-cyan')} ${season.name} · ${parts.join(' · ')}`;
        seasonPillEl.style.display = 'inline-flex';
    }
}

function getDailyChallenge() {
    const t = new Date();
    return DAILY_CHALLENGES[(t.getFullYear() * 10000 + (t.getMonth() + 1) * 100 + t.getDate()) % DAILY_CHALLENGES.length];
}
function getDailyHeightDuelTarget() {
    const t = new Date();
    const seed = t.getFullYear() * 372 + (t.getMonth() + 1) * 31 + t.getDate();
    return 18 + (seed * 17 % 15);
}
function renderDailyHeightDuel() {
    dailyHeightDuelTarget = getDailyHeightDuelTarget();
    if (dailyHeightDuelTargetEl) dailyHeightDuelTargetEl.textContent = `Цель: ${dailyHeightDuelTarget} очк.`;
}
function startDailyHeightDuel() {
    dailyHeightDuelActive = true;
    dailyHeightDuelTarget = getDailyHeightDuelTarget();
    dailyModifiers = { timeLimit: 60 };
    activeContract = null;
    activeDuel = null;
    showPowerupSelection(GAME_MODES.TIME);
}
function getDailyChallengeStatus() { return safeGetItem(STORAGE_KEYS.DAILY_CHALLENGE_DATE, null) === new Date().toDateString(); }
function markDailyChallengePlayed() {
    safeSetItem(STORAGE_KEYS.DAILY_CHALLENGE_DATE, new Date().toDateString());
    stats.dailyCompleted = (stats.dailyCompleted || 0) + 1;
    saveStats(); checkAchievements();
}
function renderDailyChallenge() {
    if (!dailyBannerEl) return;
    const ch = getDailyChallenge();
    dailyNameEl.innerText = ch.name;
    dailyDescEl.innerText = ch.desc;
    dailyIconEl.innerHTML = renderIcon(ch.icon, 'ic-md');
    const played = getDailyChallengeStatus();
    dailyBannerEl.classList.toggle('played', played);
    dailyPlayBtn.innerHTML = played ? icon('check', 'ic-sm') : 'ИГРАТЬ';
    dailyPlayBtn.disabled = played;
}
function startDailyChallenge() {
    if (getDailyChallengeStatus()) return;
    dailyChallengeActive = true;
    dailyModifiers = getDailyChallenge().modifiers;
    activeContract = null;
    activeDuel = null;
    markDailyChallengePlayed(); renderDailyChallenge();
    startGame(GAME_MODES.CLASSIC);
}

function updateComboIndicator() {
    if (!comboIndicatorEl) return;
    const display = formatComboDisplay(combo);
    if (combo === 0 && !isFury) { comboIndicatorEl.classList.remove('active'); return; }
    comboIndicatorEl.classList.add('active');
    comboIndicatorEl.style.setProperty('--combo-color', display.color);
    if (comboMultiplierTextEl) { updateDOMText(comboMultiplierTextEl, display.text); comboMultiplierTextEl.style.color = display.color; }
    if (comboProgressFillEl) { updateDOMStyle(comboProgressFillEl, 'width', `${Math.min(100, display.progress * 100)}%`); updateDOMStyle(comboProgressFillEl, 'background', display.color); }
    // Заряд ярости: игрок видит прогресс до активации и остаток активной ярости
    if (furyChargeTextEl) {
        if (isFury) {
            furyChargeTextEl.textContent = `ЯРОСТЬ · ${Math.max(0, furyBlocksLeft)}`;
            furyChargeTextEl.classList.add('fury-ready');
        } else if (combo > 0 && combo < CFG.FURY_THRESHOLD) {
            furyChargeTextEl.textContent = `ЗАРЯД ${combo}/${CFG.FURY_THRESHOLD}`;
            furyChargeTextEl.classList.remove('fury-ready');
        } else {
            furyChargeTextEl.textContent = '';
            furyChargeTextEl.classList.remove('fury-ready');
        }
    }
}

let coinPopupAnchor = { x: window.innerWidth / 2, y: 120 };
const COIN_POPUP_POOL = [];
let coinPopupPoolIdx = 0;
function cacheCoinPopupAnchor() {
    if (!gameCoinsEl) return;
    const r = gameCoinsEl.getBoundingClientRect();
    if (r.width > 0) { coinPopupAnchor.x = r.left + r.width / 2; coinPopupAnchor.y = r.bottom + 4; }
}

function addCoins(amount, { raw = false } = {}) {
    if (amount <= 0) return;
    if (!raw) {
        let mult = 1;
        if (activePowerups.multiplier && gameState === GAME_STATES.PLAYING) mult *= 2;
        if (dailyModifiers.coinMult) mult *= dailyModifiers.coinMult;
        const skinMods = getSkinModifiers();
        if (skinMods.coinMult) mult *= skinMods.coinMult;
        const season = getCurrentSeason();
        if (season.coinMult) mult *= season.coinMult;
        const pb = getPrestigeBonus();
        if (pb.coinMult > 0) mult *= (1 + pb.coinMult);
        if (pb.allMult > 0) mult *= (1 + pb.allMult);
        const upg = getUpgradeBonuses();
        if (upg.coinMult > 0) mult *= (1 + upg.coinMult);
        amount = Math.round(amount * mult);
    }
    coins += amount; sessionCoins += amount;
    safeSetItem(STORAGE_KEYS.COINS, coins);
    scheduleCloudSave();
    updateCoinUI(); showCoinPopup(amount);
    updateMissionProgress(missions, 'coins', amount);
    if (gameCoinsEl) { gameCoinsEl.classList.remove('coin-pulse'); requestAnimationFrame(() => gameCoinsEl.classList.add('coin-pulse')); }
}

function showCoinPopup(amount) {
    if (COIN_POPUP_POOL.length === 0) {
        for (let i = 0; i < 6; i++) {
            const el = document.createElement('div');
            el.className = 'coin-popup'; el.style.display = 'none';
            el.addEventListener('animationend', () => { el.style.display = 'none'; });
            document.body.appendChild(el); COIN_POPUP_POOL.push(el);
        }
    }
    const popup = COIN_POPUP_POOL[coinPopupPoolIdx];
    coinPopupPoolIdx = (coinPopupPoolIdx + 1) % COIN_POPUP_POOL.length;
    popup.innerHTML = `+${amount} ${icon('coin', 'ic-xs ic-gold')}`;
    popup.style.left = coinPopupAnchor.x + 'px';
    popup.style.top = coinPopupAnchor.y + 'px';
    popup.style.animation = 'none'; popup.style.display = 'block';
    requestAnimationFrame(() => { popup.style.animation = ''; });
}

function addXP(amount) {
    if (amount <= 0) return;
    let mult = 1;
    if (dailyModifiers.xpMult) mult *= dailyModifiers.xpMult;
    const skinMods = getSkinModifiers();
    if (skinMods.xpMult) mult *= skinMods.xpMult;
    const season = getCurrentSeason();
    if (season.xpMult) mult *= season.xpMult;
    const pb = getPrestigeBonus();
    if (pb.xpMult > 0) mult *= (1 + pb.xpMult);
    if (pb.allMult > 0) mult *= (1 + pb.allMult);
    const upg = getUpgradeBonuses();
    if (upg.xpMult > 0) mult *= (1 + upg.xpMult);
    amount = Math.round(amount * mult);
    xpTotal += amount; sessionXP += amount;
    updateMissionProgress(missions, 'xp', amount);
    const oldLevel = level;
    while (xpTotal >= xpForNextLevel(level) && level < LIMITS.MAX_LEVEL) {
        xpTotal -= xpForNextLevel(level);
        level++;
        addCoins(CFG.COINS_LEVEL_UP);
        showPopup(levelupPopup, `УРОВЕНЬ ${level}! +${CFG.COINS_LEVEL_UP}`, 2000, 'award');
        playSound('milestone'); triggerHaptic('success'); checkAchievements();
    }
    if (level > oldLevel) handleLevelMilestones(oldLevel, level);
    saveLevelProgress(); updateLevelUI();
}

function updateLevelUI() {
    const nextXP = xpForNextLevel(level);
    updateDOMText(menuLevelNum, level);
    updateDOMStyle(menuXPFill, 'width', Math.min(100, (xpTotal / nextXP) * 100) + '%');
    updateDOMText(menuXPText, `${xpTotal} / ${nextXP} опыта`);
    updatePrestigeUI();
}

function checkDailyStreak() {
    const today = new Date().toDateString();
    if (today === lastVisitDate) return;
    const lastDate = lastVisitDate ? new Date(lastVisitDate) : null;
    const dayDiff = lastDate ? Math.floor((new Date(today) - lastDate) / 86400000) : 999;
    streak = dayDiff === 1 ? streak + 1 : 1;
    lastVisitDate = today;
    safeSetItem(STORAGE_KEYS.LAST_VISIT, lastVisitDate);
    safeSetItem(STORAGE_KEYS.STREAK, streak);
    scheduleCloudSave();
    dailyRewardAmount = Math.min(100, 10 + (streak - 1) * 5);
    dailyRewardPending = true;
    if (streak % 3 === 0 || streak === 7 || streak === 30 || streak === 100) addChest('daily', { streak });
    updateStreakUI();
}

function updateStreakUI() {
    if (!menuStreakEl) return;
    if (streak > 0) {
        menuStreakEl.innerHTML = `${icon('flame', 'ic-xs ic-orange')} ${streak}`;
        menuStreakEl.classList.remove('hidden');
    } else {
        menuStreakEl.classList.add('hidden');
    }
}

function showDailyReward() {
    if (!dailyRewardPending) return;
    dailyStreakText.innerText = `День ${streak} подряд`;
    dailyCoinsReward.innerHTML = `+${dailyRewardAmount} ${icon('coin', 'ic-lg ic-gold')}`;
    dailySubText.innerText = streak === 1 ? 'Заходи каждый день — награда растёт' : streak < 7 ? `Следующий день: +${Math.min(100, 10 + streak * 5)} монет` : 'Максимальная ежедневная награда';
    showModal(dailyScreen);
}

// ============ АЧИВКИ, LEADERBOARD, НАСТРОЙКИ ============
function checkAchievements() {
    let changed = false;
    ACHIEVEMENTS.forEach(a => {
        if (unlockedAchievements.includes(a.id)) return;
        try {
            if (a.check()) {
                unlockedAchievements.push(a.id); changed = true;
                addCoins(a.reward || 20);
                showPopup(achievementPopup, a.name, 2000, a.icon);
                playSound('quest'); triggerHaptic('success');
                if (a.special === 'legend' && !unlockedSkins.includes('legend')) {
                    unlockedSkins.push('legend'); safeSetItem(STORAGE_KEYS.SKINS, unlockedSkins);
                    setTimeout(() => showPopup(bonusText, 'ОБЛИК «ЛЕГЕНДА»!', 2500, 'crown'), 2200);
                }
                if (a.feature) {
                    unlockedFeatures[a.feature] = true; safeSetItem(STORAGE_KEYS.FEATURES, unlockedFeatures);
                    setTimeout(() => showPopup(bonusText, `${FEATURE_NAMES[a.feature]}`, 2500, 'sparkles'), 2200);
                }
            }
        } catch (e) {}
    });
    if (changed) saveAchievements();
}

function renderAchievements() {
    if (!achListEl) return;
    document.querySelectorAll('.ach-tab').forEach(t => t.classList.toggle('active', t.dataset.achCat === currentAchCategory));
    const list = currentAchCategory === 'all' ? ACHIEVEMENTS : ACHIEVEMENTS.filter(a => a.category === currentAchCategory);
    achListEl.innerHTML = '';
    list.forEach(a => {
        const unlocked = unlockedAchievements.includes(a.id);
        const div = document.createElement('div');
        div.className = 'ach-item' + (unlocked ? ' unlocked' : '');
        const rewardTag = !unlocked && a.reward ? `<span class="ach-reward-tag">+${a.reward} ${icon('coin', 'ic-xs ic-gold')}</span>` : '';
        div.innerHTML = `<span class="ach-icon">${renderIcon(a.icon, 'ic-sm')}</span><div class="ach-info"><span class="ach-name">${a.name}${unlocked ? ' ' + icon('check', 'ic-xs ic-success') : ''}</span><span class="ach-desc">${a.desc}</span></div>${rewardTag}`;
        achListEl.appendChild(div);
    });
    if (achProgressEl) {
        const unlockedInView = list.filter(a => unlockedAchievements.includes(a.id)).length;
        achProgressEl.innerText = currentAchCategory === 'all' ? `${unlockedAchievements.length}/${ACHIEVEMENTS.length}` : `${unlockedInView}/${list.length}`;
    }
}

function addToLeaderboard(val, mode) {
    if (!Number.isFinite(val) || val <= 0) return;
    leaderboard.push({ score: Math.floor(val), mode, date: new Date().toLocaleDateString('ru-RU'), ts: Date.now() });
    if (leaderboard.length > LIMITS.MAX_LEADERBOARD_ENTRIES) {
        leaderboard.sort((a, b) => (b.ts || 0) - (a.ts || 0));
        leaderboard = leaderboard.slice(0, LIMITS.MAX_LEADERBOARD_ENTRIES);
    }
    saveLeaderboard();
}

function renderLeaderboard() {
    document.querySelectorAll('.lb-mode-tab').forEach(t => t.classList.toggle('active', t.dataset.mode === currentLbMode));
    const modeEntries = leaderboard.filter(e => e.mode === currentLbMode);
    const bestValEl = $('lb-best-value'), bestSubEl = $('lb-best-sub'), attemptsEl = $('lb-attempts');
    if (modeEntries.length > 0) {
        const best = [...modeEntries].sort((a, b) => b.score - a.score)[0];
        if (bestValEl) bestValEl.innerText = best.score;
        if (bestSubEl) bestSubEl.innerText = `Установлен ${best.date}`;
    } else {
        if (bestValEl) bestValEl.innerText = '0';
        if (bestSubEl) bestSubEl.innerText = 'Играй, чтобы установить рекорд';
    }
    if (!attemptsEl) return;
    attemptsEl.innerHTML = '';
    const recent = [...modeEntries].sort((a, b) => (b.ts || 0) - (a.ts || 0)).slice(0, 5);
    if (recent.length === 0) { attemptsEl.innerHTML = '<div class="lb-empty-attempts">Пока нет попыток в этом режиме</div>'; return; }
    const bestScore = Math.max(...modeEntries.map(e => e.score));
    let bestShown = false;
    recent.forEach((entry, i) => {
        const isBest = !bestShown && entry.score === bestScore;
        if (isBest) bestShown = true;
        const div = document.createElement('div');
        div.className = 'lb-attempt' + (isBest ? ' best' : '');
        div.innerHTML = `<span class="lb-attempt-rank">${i + 1}.</span><span class="lb-attempt-score">${entry.score}${isBest ? ' <span class="lb-attempt-badge">РЕКОРД</span>' : ''}</span><span class="lb-attempt-date">${entry.date}</span>`;
        attemptsEl.appendChild(div);
    });
}

function trackGameScore(s) {
    if (!Number.isFinite(s) || s < 0) return;
    recentScores.push(Math.floor(s));
    if (recentScores.length > LIMITS.MAX_RECENT_SCORES) recentScores.shift();
    saveRecentScores();
}
function getSmartDifficultyMultiplier() {
    if (recentScores.length < 3) return 1.0;
    const avg = recentScores.reduce((a, b) => a + b, 0) / recentScores.length;
    return avg < 12 ? 0.90 : avg < 18 ? 0.95 : avg > 45 ? 1.08 : avg > 35 ? 1.04 : 1.0;
}

function applyGraphicsMode() {
    lowPerfMode = Boolean(settings.lowPerf);
    if (renderer) renderer.setPixelRatio(lowPerfMode ? 1 : Math.min(window.devicePixelRatio || 1, IS_MOBILE ? 1.5 : 2));
    if (scene) {
        if (lowPerfMode) {
            try { removeEnvironmentParticles(scene); } catch (e) {}
            try { disposeAtmosphereLayers(scene); } catch (e) {}
            try { disposeHeightProps(scene); } catch (e) {}
        } else {
            applyBackground();
        }
    }
}

function updateSettingsUI() {
    const tM = $('toggle-music'), tS = $('toggle-sfx'), tH = $('toggle-haptics'), tL = $('toggle-lowperf');
    if (tM) { tM.dataset.on = settings.musicEnabled; tM.innerText = settings.musicEnabled ? 'ВКЛ' : 'ВЫКЛ'; }
    if (tS) { tS.dataset.on = settings.sfxEnabled; tS.innerText = settings.sfxEnabled ? 'ВКЛ' : 'ВЫКЛ'; }
    if (tH) { tH.dataset.on = settings.hapticsEnabled; tH.innerText = settings.hapticsEnabled ? 'ВКЛ' : 'ВЫКЛ'; }
    if (tL) { tL.dataset.on = String(Boolean(settings.lowPerf)); tL.innerText = settings.lowPerf ? 'ВКЛ' : 'ВЫКЛ'; }
    if (muteBtn) muteBtn.innerHTML = icon((settings.musicEnabled || settings.sfxEnabled) ? 'volume' : 'volumeOff', 'ic-sm');
    updateCloudStatusUI();
}

// ============ ПОЛНЫЙ СБРОС АККАУНТА ============
let resetAccountArmed = false;
let resetAccountTimer = null;

function disarmResetAccount() {
    if (resetAccountTimer) { clearTimeout(resetAccountTimer); resetAccountTimer = null; }
    resetAccountArmed = false;
    const btn = $('reset-account-btn');
    if (btn) {
        btn.classList.remove('armed');
        btn.disabled = false;
        btn.innerHTML = `${icon('refresh', 'ic-sm')} СБРОСИТЬ АККАУНТ`;
    }
}

async function resetAccountCompletely() {
    try { stopMusic(); } catch (e) {}
    try { localStorage.clear(); } catch (e) {}
    // Помечаем вайп выполненным, чтобы после перезагрузки не начислилась компенсация
    safeSetItem('towerWipeVersion', WIPE_VERSION);
    // Удаляем облачный снимок, иначе старый прогресс вернётся при синхронизации
    try { await wipeCloudStorage(); } catch (e) {}
    location.reload();
}

function handleResetAccountClick() {
    const btn = $('reset-account-btn');
    if (!btn) return;
    if (!resetAccountArmed) {
        resetAccountArmed = true;
        btn.classList.add('armed');
        btn.innerHTML = `${icon('refresh', 'ic-sm')} ТОЧНО СБРОСИТЬ?`;
        triggerHaptic('medium');
        if (resetAccountTimer) clearTimeout(resetAccountTimer);
        resetAccountTimer = setTimeout(disarmResetAccount, 4000);
        return;
    }
    resetAccountArmed = false;
    if (resetAccountTimer) { clearTimeout(resetAccountTimer); resetAccountTimer = null; }
    btn.disabled = true;
    btn.innerHTML = `${icon('refresh', 'ic-sm')} СБРОС...`;
    resetAccountCompletely();
}

// ============ QUESTS ============
function generateNewQuests() {
    const pool = [...QUESTS_POOL]; quests = [];
    for (let i = 0; i < 3; i++) quests.push({ ...pool.splice(Math.floor(Math.random() * pool.length), 1)[0], current: 0, done: false });
    saveQuests(); renderQuests();
}
function loadQuests() {
    const saved = safeGetItem(STORAGE_KEYS.QUESTS, null);
    if (saved && saved.date === new Date().toDateString() && saved.quests?.length === 3) { quests = saved.quests; renderQuests(); }
    else generateNewQuests();
}
function saveQuests() { safeSetItem(STORAGE_KEYS.QUESTS, { date: new Date().toDateString(), quests }); }
function updateQuest(type, value, isMax = false) {
    let changed = false;
    quests.forEach(q => {
        if (q.type !== type || q.done) return;
        if (isMax) { if (value > q.current) { q.current = Math.min(q.target, value); changed = true; } }
        else { q.current = Math.min(q.target, q.current + value); changed = true; }
        if (q.current >= q.target && !q.done) {
            q.done = true; addCoins(q.reward); playSound('quest');
            showPopup(bonusText, `ЗАДАНИЕ +${q.reward}`, 1500, 'gift'); triggerHaptic('success');
        }
    });
    if (changed) { saveQuests(); renderQuests(); }
    if (quests.every(q => q.done) && !newQuestsTimeout) {
        newQuestsTimeout = setTimeout(() => { newQuestsTimeout = null; generateNewQuests(); showPopup(bonusText, 'НОВЫЕ ЗАДАНИЯ!', 1500, 'sparkles'); playSound('quest'); }, 1500);
    }
}
function renderQuests() {
    if (!questsEl) return;
    questsEl.innerHTML = '';
    quests.forEach(q => {
        const chip = document.createElement('div');
        chip.className = 'quest-chip' + (q.done ? ' done' : '');
        chip.innerHTML = q.done ? `${icon('check', 'ic-xs ic-success')} ${q.text}` : `${q.text} ${q.current}/${q.target}`;
        questsEl.appendChild(chip);
    });
}
function updateCoinUI() {
    if (menuCoinsEl) menuCoinsEl.innerHTML = `${icon('coin', 'ic-xs ic-gold')} ${coins}`;
    if (gameCoinsEl) gameCoinsEl.innerHTML = `${icon('coin', 'ic-xs ic-gold')} ${gameState === GAME_STATES.PLAYING ? sessionCoins : coins}`;
    updateRerollMissionsBtn();
    if (battlepassScreen?.classList.contains('open')) renderBattlePassModal();
}

// ============ МЕНЮ, МАГАЗИН, АПГРЕЙДЫ, КОЛЕСО ============
function clearShopPreview() {
    previewSkin = null;
    const bar = $('shop-preview-bar');
    if (bar) bar.style.display = 'none';
}

function switchMenuTab(tabName) {
    if (currentMenuTab === 'shop' && tabName !== 'shop' && previewSkin) {
        clearShopPreview();
        if (gameState === GAME_STATES.MENU) buildMenuShowcase();
    }
    currentMenuTab = tabName;
    document.querySelectorAll('.nav-tab-btn').forEach(btn => {
        const active = btn.dataset.menuTab === tabName;
        btn.classList.toggle('active', active); btn.setAttribute('aria-selected', String(active));
    });
    document.querySelectorAll('.tab-pane').forEach(p => p.classList.toggle('active', p.id === `tab-${tabName}`));
    const vp = $('tab-viewport'); if (vp) vp.scrollTop = 0;
    if (tabName === 'shop') { renderShop(); switchShopTab(currentShopTab); }
    else if (tabName === 'tasks') { updateBPBannerUI(); renderMissions(); updateChestUI(); updateWheelUI(); }
    else if (tabName === 'profile') { updateLevelUI(); updatePrestigeUI(); renderProfileStats(); }
    updateTelegramBackButton();
}

function getEffectIcon(e) {
    const map = { holographic: 'sparkles', fire: 'flame', ice: 'snowflake', neon: 'zap', stars: 'star' };
    return map[e] ? icon(map[e], 'ic-xs') : '';
}

function formatSkinModifiers(m, evolutionLevel = 1) {
    const level = Math.max(1, Math.min(3, Math.floor(Number(evolutionLevel) || 1)));
    const bonus = getEvolutionBonus(level);
    const boost = 1 + bonus;
    const mods = m || {};
    const chips = [];
    if (mods.coinMult && mods.coinMult !== 1) chips.push(`<span class="skin-mod-chip">${icon('coin', 'ic-xs')} +${Math.round((mods.coinMult * boost - 1) * 100)}%</span>`);
    if (mods.scoreMult && mods.scoreMult !== 1) chips.push(`<span class="skin-mod-chip">${icon('trophy', 'ic-xs')} +${Math.round((mods.scoreMult * boost - 1) * 100)}%</span>`);
    if (mods.xpMult && mods.xpMult !== 1) chips.push(`<span class="skin-mod-chip">${icon('sparkles', 'ic-xs')} +${Math.round((mods.xpMult * boost - 1) * 100)}% XP</span>`);
    if (mods.speedMult && mods.speedMult !== 1) {
        const effectiveSpeed = mods.speedMult < 1 ? mods.speedMult * (1 - bonus) : mods.speedMult;
        const pct = Math.round((effectiveSpeed - 1) * 100);
        chips.push(`<span class="skin-mod-chip${pct > 0 ? ' warn' : ''}">${icon('zap', 'ic-xs')} ${pct > 0 ? '+' : ''}${pct}% скор.</span>`);
    }
    if (mods.fireChance) chips.push(`<span class="skin-mod-chip warn">${icon('flame', 'ic-xs')} ${Math.round(mods.fireChance * 100)}%</span>`);
    if (bonus > 0) chips.push(`<span class="skin-mod-chip evo">${icon('star', 'ic-xs')} Эволюция ур. ${level}: +${Math.round(bonus * 100)}% к наградам</span>`);
    return chips.length ? `<div class="skin-mods">${chips.join('')}</div>` : '';
}

// Чипы бафов для панели в верхней части магазина (скин/дрон/престиж)
function formatBuffChips(mods, evolutionLevel = 1) {
    const level = Math.max(1, Math.min(3, Math.floor(Number(evolutionLevel) || 1)));
    const bonus = getEvolutionBonus(level);
    const boost = 1 + bonus;
    const m = mods || {};
    const chips = [];
    if (m.coinMult && m.coinMult !== 1) chips.push(`<span class="buff-chip">${icon('coin', 'ic-xs ic-gold')} +${Math.round((m.coinMult * boost - 1) * 100)}% монет</span>`);
    if (m.scoreMult && m.scoreMult !== 1) chips.push(`<span class="buff-chip">${icon('trophy', 'ic-xs')} +${Math.round((m.scoreMult * boost - 1) * 100)}% очков</span>`);
    if (m.xpMult && m.xpMult !== 1) chips.push(`<span class="buff-chip">${icon('sparkles', 'ic-xs')} +${Math.round((m.xpMult * boost - 1) * 100)}% опыта</span>`);
    if (m.speedMult && m.speedMult !== 1) {
        const effectiveSpeed = m.speedMult < 1 ? m.speedMult * (1 - bonus) : m.speedMult;
        const pct = Math.round((effectiveSpeed - 1) * 100);
        chips.push(`<span class="buff-chip${pct > 0 ? ' warn' : ''}">${icon('zap', 'ic-xs')} ${pct > 0 ? '+' : ''}${pct}% скорость</span>`);
    }
    if (m.fireChance) chips.push(`<span class="buff-chip warn">${icon('flame', 'ic-xs')} ${Math.round(m.fireChance * 100)}% огня</span>`);
    return chips;
}

function renderShopBuffs() {
    const el = $('shop-buffs');
    if (!el) return;
    const { skinEvolution, petEvolution } = readEvolutionLevels();
    const skin = SKINS[currentSkin];
    const skinLvl = Math.max(1, Math.min(3, Math.floor(Number(skinEvolution?.[currentSkin]) || 1)));
    const skinChips = skin ? formatBuffChips(skin.modifiers, skinLvl) : [];
    const pet = currentPet ? PETS[currentPet] : null;
    const petLvl = currentPet ? getPetEvolutionLevel(currentPet) : 1;
    const petChips = pet ? formatBuffChips(pet.modifiers, petLvl) : [];
    const pb = getPrestigeBonus();
    const prestigeChips = [];
    if (pb.coinMult > 0) prestigeChips.push(`<span class="buff-chip">${icon('coin', 'ic-xs ic-gold')} +${Math.round(pb.coinMult * 100)}% монет</span>`);
    if (pb.xpMult > 0) prestigeChips.push(`<span class="buff-chip">${icon('sparkles', 'ic-xs')} +${Math.round(pb.xpMult * 100)}% опыта</span>`);
    if (pb.scoreMult > 0) prestigeChips.push(`<span class="buff-chip">${icon('trophy', 'ic-xs')} +${Math.round(pb.scoreMult * 100)}% очков</span>`);
    if (pb.allMult > 0) prestigeChips.push(`<span class="buff-chip">${icon('star', 'ic-xs ic-gold')} +${Math.round(pb.allMult * 100)}% ко всему</span>`);
    const prestigeCount = getPrestigeCount();
    const row = (iconName, title, sub, chips, emptyText) => `
        <div class="shop-buff-row">
            <div class="shop-buff-head">${icon(iconName, 'ic-sm')}<span class="shop-buff-title">${title}</span>${sub ? `<span class="shop-buff-sub">${sub}</span>` : ''}</div>
            <div class="shop-buff-chips">${chips.length ? chips.join('') : `<span class="buff-chip empty">${emptyText}</span>`}</div>
        </div>`;
    el.innerHTML =
        row('palette', skin ? `Облик: ${skin.name}` : 'Облик', skinLvl > 1 ? `эволюция ур. ${skinLvl}` : '', skinChips, 'без бафов') +
        row('cpu', pet ? `Дрон: ${pet.name}` : 'Дрон', pet ? (petLvl > 1 ? `эволюция ур. ${petLvl}` : '') : '', petChips, pet ? 'без бафов' : 'не активен') +
        row('crown', 'Престиж', prestigeCount > 0 ? `ур. ${prestigeCount}` : '', prestigeChips, 'нет бонусов');
}

function getSecondChanceCost() {
    return Math.max(10, Math.round(CFG.SECOND_CHANCE_COST * (1 - getUpgradeBonuses().secondChanceDiscount)));
}

function getUpgradeTierLabel(tier) {
    return ['I', 'II', 'III', 'IV', 'V'][tier] || String((tier || 0) + 1);
}

function renderUpgrades() {
    if (!upgradesListEl) return;
    upgradesListEl.innerHTML = '';
    const upgradeById = new Map(UPGRADES.map(u => [u.id, u]));

    // ===== ТАЛАНТЫ (перки) — вершина дерева =====
    const ownedPerks = loadPerks();
    const perkSection = document.createElement('section');
    perkSection.className = 'upgrade-branch accent-violet perk-branch';
    const perkTier = (perk) => {
        let tier = 0, cur = perk;
        while (cur && cur.parent) {
            tier++;
            cur = PERK_NODES.find(p => p.id === cur.parent);
        }
        return tier;
    };
    perkSection.innerHTML = `
        <div class="upgrade-branch-head">
            <span class="upgrade-branch-icon">${renderIcon('sparkles', 'ic-md')}</span>
            <div class="upgrade-branch-title">
                <span class="upgrade-branch-name">Таланты</span>
                <span class="upgrade-branch-desc">Осмысленные перки — покупаются один раз и работают всегда</span>
            </div>
            <span class="upgrade-branch-progress"><b>${ownedPerks.length}</b>/${PERK_NODES.length}</span>
        </div>
        <div class="upgrade-tree"></div>`;
    const perkTree = perkSection.querySelector('.upgrade-tree');
    PERK_NODES.forEach(perk => {
        const owned = ownedPerks.includes(perk.id);
        const parent = perk.parent ? PERK_NODES.find(p => p.id === perk.parent) : null;
        const locked = Boolean(perk.parent && !ownedPerks.includes(perk.parent));
        const tier = perkTier(perk);
        const div = document.createElement('div');
        div.className = `upgrade-item perk-node upgrade-tree-node${owned ? ' maxed' : ''}${locked ? ' locked' : ''}`;
        div.dataset.tier = String(tier);
        div.style.setProperty('--tree-step', String(tier + 1));
        div.style.setProperty('--tree-depth', String(tier));
        div.innerHTML = `
            <div class="upgrade-tree-link">${tier > 0 ? '↳' : '◆'}</div>
            <div class="upgrade-icon">${renderIcon(perk.icon, 'ic-md')}</div>
            <div class="upgrade-info">
                <div class="upgrade-head">
                    <span class="upgrade-name">${perk.name}</span>
                    <span class="upgrade-tier-pill">${getUpgradeTierLabel(tier)}</span>
                </div>
                <span class="upgrade-desc">${perk.desc}</span>
                ${locked && parent ? `<span class="upgrade-requirement">${icon('lock', 'ic-xs')} Нужно: ${parent.name}</span>` : ''}
            </div>
            <button class="upgrade-buy-btn ${owned ? 'maxed' : locked ? 'locked' : ''}" data-perk-id="${perk.id}" ${owned || locked ? 'disabled' : ''}>
                ${owned ? 'АКТИВЕН' : locked ? 'ЗАКРЫТО' : `${perk.cost} ${icon('coin', 'ic-xs')}`}
            </button>`;
        perkTree.appendChild(div);
    });
    upgradesListEl.appendChild(perkSection);

    // ===== ВЕТКИ АПГРЕЙДОВ =====
    UPGRADE_BRANCHES.forEach(branch => {
        const progress = getUpgradeBranchProgress(branch.id);
        const section = document.createElement('section');
        section.className = `upgrade-branch accent-${branch.accent || 'cyan'}`;
        section.dataset.branch = branch.id;
        section.innerHTML = `
            <div class="upgrade-branch-head">
                <span class="upgrade-branch-icon">${renderIcon(branch.icon || 'layers', 'ic-md')}</span>
                <div class="upgrade-branch-title">
                    <span class="upgrade-branch-name">${branch.name}</span>
                    <span class="upgrade-branch-desc">${branch.desc || ''}</span>
                </div>
                <span class="upgrade-branch-progress"><b>${progress.current}</b>/${progress.total}</span>
            </div>
            <div class="upgrade-tree"></div>`;
        const tree = section.querySelector('.upgrade-tree');
        branch.ids.forEach(upgradeId => {
            const u = upgradeById.get(upgradeId);
            if (!u) return;
            const lvl = getUpgradeLevel(u.id);
            const isMax = lvl >= MAX_UPGRADE_LEVEL;
            const price = getUpgradePrice(u);
            const tier = u.tier || 0;
            const req = areUpgradeRequirementsMet(u.id);
            const lockedByTree = !req.ok && lvl === 0;
            const pips = Array.from({ length: MAX_UPGRADE_LEVEL }, (_, i) => `<span class="upgrade-pip${i < lvl ? ' filled' : ''}"></span>`).join('');
            const reqText = lockedByTree
                ? `<span class="upgrade-requirement">${icon('lock', 'ic-xs')} Нужно: ${req.missing.map(m => `${m.name} ур. ${m.level}`).join(' · ')}</span>`
                : '';
            let btnHtml;
            if (isMax) btnHtml = `<button class="upgrade-buy-btn maxed" disabled>MAX</button>`;
            else if (lockedByTree) btnHtml = `<button class="upgrade-buy-btn locked" disabled>${icon('lock', 'ic-xs')} ЗАКРЫТО</button>`;
            else if (coins >= price) btnHtml = `<button class="upgrade-buy-btn" data-upgrade-id="${u.id}">${price} ${icon('coin', 'ic-xs')}</button>`;
            else btnHtml = `<button class="upgrade-buy-btn locked" disabled>${price} ${icon('coin', 'ic-xs')}</button>`;

            const div = document.createElement('div');
            div.className = `upgrade-item upgrade-tree-node${isMax ? ' maxed' : ''}${lockedByTree ? ' locked' : ''}`;
            div.dataset.tier = String(tier);
            div.style.setProperty('--tree-step', String(tier + 1));
            div.style.setProperty('--tree-depth', String(tier));
            div.innerHTML = `
                <div class="upgrade-tree-link">${tier > 0 ? '↳' : '◆'}</div>
                <div class="upgrade-icon">${renderIcon(u.icon, 'ic-md')}</div>
                <div class="upgrade-info">
                    <div class="upgrade-head">
                        <span class="upgrade-name">${u.name}</span>
                        <span class="upgrade-tier-pill">${getUpgradeTierLabel(tier)}</span>
                        ${lvl > 0 ? `<span class="upgrade-bonus">${u.formatBonus(lvl)}</span>` : ''}
                    </div>
                    <span class="upgrade-desc">${u.desc}</span>
                    ${reqText}
                    <div class="upgrade-pips">${pips}</div>
                </div>
                ${btnHtml}`;
            tree.appendChild(div);
        });
        upgradesListEl.appendChild(section);
    });

    // ===== ПОКУПКА =====
    upgradesListEl.querySelectorAll('button[data-perk-id]').forEach(btn => {
        safeClick(btn, () => {
            const res = buyPerk(btn.dataset.perkId);
            if (!res.ok || coins < res.cost) { triggerHaptic('error'); return; }
            coins -= res.cost;
            safeSetItem(STORAGE_KEYS.COINS, coins);
            const perks = loadPerks();
            perks.push(res.perk.id);
            safeSetItem('towerPerks', perks);
            scheduleCloudSave();
            updateCoinUI(); renderUpgrades(); playSound('buy'); triggerHaptic('success');
            showPopup(bonusText, `${res.perk.name} разблокирован`, 1400, res.perk.icon);
        });
    });
    upgradesListEl.querySelectorAll('button.upgrade-buy-btn[data-upgrade-id]').forEach(btn => {
        safeClick(btn, () => {
            const res = buyUpgrade(btn.dataset.upgradeId, coins);
            if (res.success) {
                coins -= res.price; safeSetItem(STORAGE_KEYS.COINS, coins);
                stats.upgradesBought = (stats.upgradesBought || 0) + 1; saveStats(); scheduleCloudSave();
                updateCoinUI(); renderUpgrades(); switchShopTab('upgrades'); playSound('buy'); triggerHaptic('success');
                showPopup(bonusText, `${res.upgrade.name} ур. ${res.newLevel}`, 1200, res.upgrade.icon);
                checkAchievements();
            } else {
                triggerHaptic('error');
                if (res.reason === 'requires' && res.missing?.length) {
                    showPopup(bonusText, `Сначала: ${res.missing.map(m => `${m.name} ур. ${m.level}`).join(', ')}`, 1400, 'lock');
                }
            }
        });
    });
}

function updateWheelUI() {
    const ready = canSpinWheel();
    const dailyFree = isDailyWheelSpinAvailable();
    const bonusSpins = getBonusWheelSpins();
    if (wheelBannerDescEl) {
        if (dailyFree && bonusSpins > 0) wheelBannerDescEl.textContent = `Бесплатный спин + ${bonusSpins} из БП`;
        else if (dailyFree) wheelBannerDescEl.textContent = 'Бесплатный спин доступен';
        else if (bonusSpins > 0) wheelBannerDescEl.textContent = `Доступно спинов из БП: ${bonusSpins}`;
        else wheelBannerDescEl.textContent = `Следующий спин через ${getTimeUntilNextSpin()}`;
    }
    if (wheelBannerDotEl) wheelBannerDotEl.classList.toggle('hidden', !ready);
    if (wheelStatusEl) {
        if (dailyFree) wheelStatusEl.textContent = bonusSpins > 0 ? `Бесплатный спин + ${bonusSpins} билетов БП` : 'Крути бесплатно и забирай приз';
        else if (bonusSpins > 0) wheelStatusEl.textContent = `Доступно билетов из Боевого пропуска: ${bonusSpins}`;
        else wheelStatusEl.textContent = `Следующий спин через: ${getTimeUntilNextSpin()}`;
    }
    if (wheelSpinBtn && (!wheelController || !wheelController.isSpinning())) {
        wheelSpinBtn.disabled = !ready;
        if (dailyFree) wheelSpinBtn.textContent = 'КРУТИТЬ БЕСПЛАТНО';
        else if (bonusSpins > 0) wheelSpinBtn.textContent = `КРУТИТЬ (БИЛЕТОВ БП: ${bonusSpins})`;
        else wheelSpinBtn.textContent = 'УЖЕ ИСПОЛЬЗОВАНО СЕГОДНЯ';
    }
    updateMissionsBadge();
}

function openWheelModal() {
    if (!wheelScreen || !wheelCanvas) return;
    if (wheelResultEl) wheelResultEl.textContent = '';
    if (!wheelController) {
        wheelController = createWheelController(wheelCanvas, {
            onTick: () => playSound('ui_click'),
            onFinish: (seg) => {
                if (seg.type === 'coins') {
                    addCoins(seg.value);
                    if (wheelResultEl) wheelResultEl.textContent = seg.jackpot ? `ДЖЕКПОТ! +${seg.value} монет` : `Выигрыш: +${seg.value} монет`;
                } else if (seg.type === 'xp') {
                    addXP(seg.value);
                    if (wheelResultEl) wheelResultEl.textContent = `Выигрыш: +${seg.value} опыта`;
                } else if (seg.type === 'powerup') {
                    const keys = Object.keys(POWERUP_DEFS), pk = keys[Math.floor(Math.random() * keys.length)];
                    ownedPowerups[pk] = (ownedPowerups[pk] || 0) + seg.value; savePowerups();
                    if (wheelResultEl) wheelResultEl.textContent = seg.value > 1
                        ? `Выигрыш: ${POWERUP_DEFS[pk].name} x${seg.value}`
                        : `Выигрыш: ${POWERUP_DEFS[pk].name}`;
                } else if (seg.type === 'shard') {
                    const data = buildCosmeticsSave();
                    if (!data.skinShards || typeof data.skinShards !== 'object') data.skinShards = {};
                    const pool = Object.keys(SKINS).filter(id => {
                        const s = SKINS[id];
                        if (!s || id === 'default') return false;
                        if (s.notBuyable || s.wheelOnly || s.exclusiveOnly || s.bpOnly || s.eventOnly || s.prestigeOnly || s.forgeOnly || s.crateExclusive) return false;
                        if ((Number(s.price) || 0) <= 0) return false;
                        return (Math.floor(Number(data.skinShards[id]) || 0)) < 10;
                    });
                    if (pool.length > 0) {
                        const pick = pool[Math.floor(Math.random() * pool.length)];
                        data.skinShards[pick] = Math.min(10, (Math.floor(Number(data.skinShards[pick]) || 0) + (seg.value || 1)));
                        persistCosmetics(data);
                        if (wheelResultEl) wheelResultEl.textContent = `Выигрыш: осколок «${SKINS[pick].name}» +${seg.value || 1}`;
                    } else {
                        addCoins(100, { raw: true });
                        if (wheelResultEl) wheelResultEl.textContent = 'Осколки собраны! Взамен +100 монет';
                    }
                } else if (seg.type === 'spin') {
                    addBonusWheelSpins(seg.value || 1);
                    if (wheelResultEl) wheelResultEl.textContent = 'БОНУС! Ещё один спин — крути снова';
                } else if (seg.type === 'chest') {
                    addChest('wheel', { rare: Boolean(seg.rare) });
                    if (wheelResultEl) wheelResultEl.textContent = seg.rare ? 'Выигрыш: РЕДКИЙ СУНДУК' : 'Выигрыш: СУНДУК';
                } else if (seg.type === 'legendary_skin') {
                    const lockedLegs = Object.keys(SKINS).filter(k => SKINS[k].wheelOnly && !unlockedSkins.includes(k));
                    if (lockedLegs.length > 0) {
                        const winKey = lockedLegs[Math.floor(Math.random() * lockedLegs.length)];
                        unlockedSkins.push(winKey);
                        safeSetItem(STORAGE_KEYS.SKINS, unlockedSkins);
                        scheduleCloudSave();
                        if (wheelResultEl) wheelResultEl.textContent = `ЛЕГЕНДА! Облик «${SKINS[winKey].name}»`;
                        showSkinDropReveal(SKINS[winKey], false, 'wheel');
                    } else {
                        const ownedLegs = Object.keys(SKINS).filter(k => SKINS[k].wheelOnly && unlockedSkins.includes(k));
                        if (ownedLegs.length > 0) {
                            const winKey = ownedLegs[Math.floor(Math.random() * ownedLegs.length)];
                            const data = buildCosmeticsSave();
                            if (!data.skinShards || typeof data.skinShards !== 'object') data.skinShards = {};
                            data.skinShards[winKey] = Math.min(10, (Math.floor(Number(data.skinShards[winKey]) || 0) + 1));
                            persistCosmetics(data);
                            showSkinDropReveal(SKINS[winKey], true, 'wheel');
                            if (wheelResultEl) wheelResultEl.textContent = `Дубликат легенды «${SKINS[winKey].name}» +осколок`;
                        } else {
                            addCoins(2500, { raw: true });
                            addChest('wheel', { rare: true });
                            if (wheelResultEl) wheelResultEl.textContent = 'Все легенды собраны! +2500 монет и Редкий сундук';
                        }
                    }
                }
                stats.wheelSpins = (stats.wheelSpins || 0) + 1; saveStats();
                playSound(seg.jackpot || seg.rare ? 'victory' : 'chest'); triggerHaptic('success');
                updateWheelUI(); checkAchievements();
            },
        });
    } else wheelController.draw();
    updateWheelUI(); showModal(wheelScreen);
    if (wheelTimerInterval) clearInterval(wheelTimerInterval);
    wheelTimerInterval = setInterval(updateWheelUI, 1000);
}

function closeWheelModal() { if (wheelTimerInterval) { clearInterval(wheelTimerInterval); wheelTimerInterval = null; } hideModal(wheelScreen); }

function renderShop() {
    renderShopBuffs();
    if (!skinListEl) return;
    skinListEl.innerHTML = '';
    const cosmeticsSave = buildCosmeticsSave();

    const entries = Object.entries(SKINS)
        .filter(([key, skin]) => {
            if (key === 'legend' && !unlockedSkins.includes('legend')) return false;
            if ((skin.prestigeOnly || skin.eventOnly || skin.exclusiveOnly || skin.bpOnly) && !unlockedSkins.includes(key)) return false;
            return true;
        })
        .sort(([, a], [, b]) => {
            const oa = SKIN_RARITIES[a.rarity || 'common']?.order ?? 0;
            const ob = SKIN_RARITIES[b.rarity || 'common']?.order ?? 0;
            return oa !== ob ? oa - ob : (a.price || 0) - (b.price || 0);
        });

    let lastRarity = null;
    for (const [key, skin] of entries) {
        const rarityKey = skin.rarity || 'common';
        const rarity = SKIN_RARITIES[rarityKey] || SKIN_RARITIES.common;

        if (rarityKey !== lastRarity) {
            lastRarity = rarityKey;
            const sep = document.createElement('div');
            sep.className = `shop-rarity-header rarity-${rarityKey}`;
            sep.innerHTML = rarityKey === 'legendary'
                ? `${icon('crown', 'ic-xs')} ${rarity.label} · Магазин и Колесо`
                : rarity.label;
            skinListEl.appendChild(sep);
        }

        const isUnlocked = unlockedSkins.includes(key);
        const isEquipped = currentSkin === key;
        const canBuy = coins >= skin.price && !skin.notBuyable;

        let btnHtml = '';
        if (isEquipped) btnHtml = `<button class="equipped">ВЫБРАНО</button>`;
        else if (isUnlocked) btnHtml = `<button class="equip" data-skin="${key}">ВЫБРАТЬ</button>`;
        else if (skin.wheelOnly) btnHtml = `<button class="buy wheel-only" disabled>${icon('wheel', 'ic-xs')} 2%</button>`;
        else if (skin.notBuyable) btnHtml = `<button class="buy locked" disabled>${icon('trophy', 'ic-xs')}</button>`;
        else if (canBuy) btnHtml = `<button class="buy" data-skin="${key}" data-price="${skin.price}">${skin.price} ${icon('coin', 'ic-xs')}</button>`;
        else btnHtml = `<button class="buy locked" disabled>${skin.price} ${icon('coin', 'ic-xs')}</button>`;

        const colorDots = skin.colors.slice(0, 5).map(c => `<span style="background:${c}"></span>`).join('');
        const effectBadge = skin.effect ? `<span class="skin-effect-badge">${getEffectIcon(skin.effect)}</span>` : '';
        const skinShardCount = Math.min(10, Math.floor(Number(cosmeticsSave.skinShards?.[key]) || 0));
        const forgeReady = skinShardCount >= SKIN_FORGE_SHARDS_NEEDED;
        const forgeChances = getSkinForgeChances(skin);
        const forgeChanceText = `Шансы перековки: обычный ${forgeChances.common}%, редкий ${forgeChances.rare}%, эпический ${forgeChances.epic}%, легендарный ${forgeChances.legendary}%`;
        const evolutionStages = skin.evolution?.stages || [`${skin.name}`, `${skin.name} II`, `${skin.name}: максимальная форма`];
        const evolutionLevel = isUnlocked ? (cosmeticsSave.skinEvolution?.[key] || 1) : 1;
        const evolutionNext = evolutionLevel < 3 ? evolutionLevel + 1 : null;
        const evolutionCost = evolutionNext ? getEvolutionCost(skin.price, evolutionNext) : 0;
        const evolution = `
            <div class="skin-evolution" title="Древо развития скина">
                ${evolutionStages.map((stage, i) => `<span class="${i + 1 <= evolutionLevel ? 'unlocked' : ''}">${i + 1}. ${stage}</span>`).join('')}
            </div>
            ${isUnlocked ? `<div class="skin-evolution-buy">${evolutionNext ? `<button type="button" data-evolve-skin="${key}" ${coins < evolutionCost ? 'disabled' : ''}>Ур. ${evolutionNext} · ${evolutionCost} монет</button>` : '<span>Макс. форма</span>'}</div>` : ''}`;
        const shardCounter = `<div class="skin-shard-counter ${forgeReady ? 'ready' : ''}" data-source-shards="${key}">
            <span>${icon('gem', 'ic-xs')} Осколки: ${skinShardCount}/${SKIN_FORGE_SHARDS_NEEDED}</span>
            ${forgeReady ? `<button type="button" class="skin-forge-btn" data-forge-source="${key}" title="${forgeChanceText}">ПЕРЕКОВАТЬ</button>` : ''}
        </div>`;
        const div = document.createElement('div');
        div.className = `skin-item rarity-card-${rarityKey}` + (previewSkin === key ? ' previewing' : '');
        div.innerHTML = `<div class="skin-info"><span class="skin-preview ${skin.effect || ''}" style="background:linear-gradient(135deg,${skin.colors[0]},${skin.colors[1] || skin.colors[0]});">${effectBadge}</span><div class="skin-details"><div class="skin-name-row"><span class="skin-name">${skin.name}</span><span class="rarity-pill rarity-${rarityKey}">${rarity.label}</span></div>${formatSkinModifiers(skin.modifiers, evolutionLevel)}<div class="skin-colors">${colorDots}</div>${evolution}${shardCounter}</div></div>${btnHtml}`;

        div.addEventListener('click', (e) => {
            if (e.target.closest('button:not(.skin-forge-btn)')) return;
            previewSkin = (previewSkin === key) ? null : key;
            const bar = $('shop-preview-bar');
            const nameEl = $('shop-preview-name');
            if (bar && nameEl) {
                bar.style.display = previewSkin ? 'flex' : 'none';
                if (previewSkin) nameEl.textContent = `3D-примерка: ${SKINS[previewSkin].name}`;
            }
            renderShop();
            if (gameState === GAME_STATES.MENU) buildMenuShowcase();
            setSoundMaterial(getSkinSoundMaterial(previewSkin || currentSkin));
            if (isAudioRunning()) playSound('perfect', 2);
        });

        skinListEl.appendChild(div);
    }

    skinListEl.querySelectorAll('button[data-forge-source]').forEach(btn => {
        safeClick(btn, () => {
            const data = buildCosmeticsSave();
            const result = forgeSkinFromShards(data, btn.dataset.forgeSource);
            if (!result.ok) { triggerHaptic('error'); return; }
            persistCosmetics(data);
            unlockedSkins = Array.from(new Set([...unlockedSkins, result.skinId]));
            safeSetItem(STORAGE_KEYS.SKINS, unlockedSkins);
            currentSkin = result.skinId;
            safeSetItem(STORAGE_KEYS.SKIN, currentSkin);
            scheduleCloudSave();
            applySkinEffect(); clearShopPreview(); renderShop();
            showSkinDropReveal(result.skinDef, result.isDuplicate, 'forge');
            playSound('victory'); triggerHaptic('success');
            if (gameState === GAME_STATES.MENU) buildMenuShowcase();
        });
    });

    skinListEl.querySelectorAll('button[data-evolve-skin]').forEach(btn => {
        safeClick(btn, () => {
            const data = buildCosmeticsSave();
            const result = buySkinEvolution(data, btn.dataset.evolveSkin);
            if (!result.ok) { triggerHaptic('error'); return; }
            coins = data.coins;
            persistCosmetics(data);
            updateCoinUI(); renderShop(); playSound('buy'); triggerHaptic('success');
            showPopup(bonusText, `${SKINS[result.skinId].name} → Ур. ${result.level}`, 1400, 'sparkles');
        });
    });

    skinListEl.querySelectorAll('button.equip').forEach(btn => safeClick(btn, () => {
        currentSkin = btn.dataset.skin; safeSetItem(STORAGE_KEYS.SKIN, currentSkin); scheduleCloudSave();
        clearShopPreview(); applySkinEffect(); renderShop();
        if (gameState === GAME_STATES.MENU) buildMenuShowcase();
    }));
    skinListEl.querySelectorAll('button.buy').forEach(btn => {
        if (btn.disabled) return;
        safeClick(btn, () => {
            const price = parseInt(btn.dataset.price);
            if (coins >= price) {
                coins -= price; safeSetItem(STORAGE_KEYS.COINS, coins);
                unlockedSkins.push(btn.dataset.skin); safeSetItem(STORAGE_KEYS.SKINS, unlockedSkins);
                currentSkin = btn.dataset.skin; safeSetItem(STORAGE_KEYS.SKIN, currentSkin);
                clearShopPreview(); scheduleCloudSave(); applySkinEffect(); updateCoinUI(); renderShop(); playSound('buy'); triggerHaptic('success'); checkAchievements();
                if (gameState === GAME_STATES.MENU) buildMenuShowcase();
            } else triggerHaptic('error');
        });
    });
    renderUpgrades();
}

// ============ МАГАЗИН: ДРОНЫ, ЭФФЕКТЫ ПОПАДАНИЯ, СУНДУКИ ============
// Пул обликов для контейнера: только покупные, без эксклюзивов других источников.
function getCrateSkinPool(crateTier) {
    const entries = Object.entries(SKINS);
    const isPurchasable = ([, s]) => !s.bpOnly && !s.wheelOnly && !s.exclusiveOnly && !s.forgeOnly && !s.crateExclusive && !s.notBuyable;
    if (crateTier === 'common') return entries.filter(([id, s]) => isPurchasable([id, s]) && s.rarity === 'common');
    if (crateTier === 'rare') return entries.filter(([id, s]) => isPurchasable([id, s]) && s.rarity === 'rare');
    if (crateTier === 'epic') {
        const exclusives = entries.filter(([, s]) => s.crateExclusive === 'epic');
        const epics = entries.filter(([id, s]) => isPurchasable([id, s]) && s.rarity === 'epic');
        return [...exclusives, ...exclusives, ...epics];
    }
    const exclusives = entries.filter(([, s]) => s.crateExclusive === 'legendary');
    const legs = entries.filter(([id, s]) => isPurchasable([id, s]) && s.rarity === 'legendary');
    return [...exclusives, ...exclusives, ...legs];
}

function showSkinDropReveal(skinDef, isDuplicate = false, source = 'crate') {
    const reveal = $('skin-drop-reveal');
    if (!reveal || !skinDef) return;
    const preview = $('skin-drop-preview');
    const rarity = $('skin-drop-rarity');
    const title = $('skin-drop-title');
    const meta = $('skin-drop-meta');
    if (preview) preview.style.background = `linear-gradient(135deg, ${skinDef.colors?.join(',') || '#38BDF8,#A855F7'})`;
    if (rarity) {
        rarity.textContent = (SKIN_RARITIES[skinDef.rarity]?.label || skinDef.rarity || 'Скин').toUpperCase();
        rarity.className = `skin-drop-rarity rarity-${skinDef.rarity || 'common'}`;
    }
    if (title) title.textContent = isDuplicate ? 'Дубликат скина' : (source === 'forge' ? 'Перековка успешна!' : 'Новый скин!');
    if (meta) meta.innerHTML = `<b>${skinDef.name}</b>${isDuplicate ? ' · осколок этого скина добавлен' : ' · скин разблокирован'}`;
    reveal.classList.remove('closing');
    reveal.classList.add('open');
    reveal.setAttribute('aria-hidden', 'false');
    playSound(source === 'forge' ? 'victory' : 'chest');
}

function hideSkinDropReveal() {
    const reveal = $('skin-drop-reveal');
    if (!reveal) return;
    reveal.classList.add('closing');
    reveal.setAttribute('aria-hidden', 'true');
    setTimeout(() => reveal.classList.remove('open', 'closing'), 320);
}

const RARITY_META = {
    common: { label: 'Обычный', color: '#CBD5E1', cls: 'rarity-common' },
    rare: { label: 'Редкий', color: '#38BDF8', cls: 'rarity-rare' },
    epic: { label: 'Эпический', color: '#C084FC', cls: 'rarity-epic' },
    legendary: { label: 'Легендарный', color: '#FBBF24', cls: 'rarity-legendary' },
};

function rarityMeta(key) { return RARITY_META[key] || RARITY_META.common; }

function renderCosmeticList(container, entries, { accent, header, emptyText }) {
    if (!container) return;
    container.innerHTML = '';

    const sep = document.createElement('div');
    sep.className = `shop-rarity-header ${accent}`;
    sep.innerHTML = header;
    container.appendChild(sep);

    if (entries.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'shop-empty-note';
        empty.textContent = emptyText;
        container.appendChild(empty);
        return;
    }

    for (const { def, owned, active, priceText, actionHtml, evolutionLevel = 1 } of entries) {
        const meta = rarityMeta(def.rarity);
        const card = document.createElement('div');
        card.className = `skin-item cosmetic-card rarity-card-${def.rarity}` + (active ? ' previewing' : '') + (owned ? '' : ' locked');
        const evolutionStages = def.evolution?.stages || (PETS[def.id] ? [`${def.name}`, `${def.name} II`, `${def.name}: максимальная форма`] : null);
        const evolution = evolutionStages
            ? `<span class="cosmetic-evolution" title="Древо развития">${evolutionStages.map((stage, i) => `${i + 1}. ${stage}`).join(' · ')}</span>`
            : '';
        card.innerHTML = `
            <div class="cosmetic-preview" style="background:radial-gradient(circle at 50% 45%, ${def.color}55, rgba(15,23,42,0.92));color:${def.color};">
                ${renderIcon(def.icon, 'ic-lg')}
            </div>
            <div class="skin-info">
                <div class="skin-name-row">
                    <span class="skin-name">${def.name}</span>
                    <span class="rarity-pill rarity-${def.rarity}">${meta.label}</span>
                </div>
                <span class="cosmetic-desc">${def.desc}</span>
                ${evolution}
                ${formatSkinModifiers(def.modifiers, evolutionLevel)}
            </div>
            ${actionHtml}
        `;
        card.dataset.cosmeticId = def.id;
        container.appendChild(card);
    }
}

function renderPetsTab() {
    const save = buildCosmeticsSave();
    const entries = Object.values(PETS).map(pet => {
        const owned = save.ownedPets.includes(pet.id);
        const active = save.currentPet === pet.id;
        let actionHtml;
        if (active) actionHtml = `<button class="equipped deactivate" data-pet="${pet.id}" title="Отключить дрона">${icon('pause', 'ic-xs')} ОТКЛЮЧИТЬ</button>`;
        else if (owned) actionHtml = `<button class="equip" data-pet="${pet.id}">ВЫЗВАТЬ</button>`;
        else if (coins >= pet.price) actionHtml = `<button class="buy" data-pet="${pet.id}" data-price="${pet.price}">${pet.price} ${icon('coin', 'ic-xs')}</button>`;
        else actionHtml = `<button class="buy locked" disabled>${pet.price} ${icon('coin', 'ic-xs')}</button>`;
        const evolutionLevel = owned ? (save.petEvolution?.[pet.id] || 1) : 1;
        return { def: pet, owned, active, actionHtml, evolutionLevel };
    });

    renderCosmeticList(petsListEl, entries, {
        accent: 'rarity-rare',
        header: `${icon('cpu', 'ic-xs')} Дроны-компаньоны · летят рядом с блоком и усиливают забег`,
        emptyText: 'Дронов пока нет',
    });
    petsListEl.querySelectorAll('.cosmetic-card').forEach(card => {
        const pet = PETS[card.dataset.cosmeticId];
        if (!pet) return;
        const owned = save.ownedPets.includes(pet.id);
        if (!owned) return;
        const level = save.petEvolution?.[pet.id] || 1;
        const next = level < 3 ? level + 1 : null;
        const cost = next ? getEvolutionCost(pet.price, next) : 0;
        const evolution = document.createElement('div');
        evolution.className = 'skin-evolution-buy';
        evolution.innerHTML = next
            ? `<button type="button" data-evolve-pet="${pet.id}" ${coins < cost ? 'disabled' : ''}>Ур. ${next} · ${cost} монет</button>`
            : '<span>Макс. форма</span>';
        card.appendChild(evolution);
    });
    petsListEl.querySelectorAll('button[data-evolve-pet]').forEach(btn => {
        safeClick(btn, () => {
            const data = buildCosmeticsSave();
            const result = buyPetEvolution(data, btn.dataset.evolvePet);
            if (!result.ok) { triggerHaptic('error'); return; }
            coins = data.coins;
            persistCosmetics(data);
            updateCoinUI(); renderPetsTab(); playSound('buy'); triggerHaptic('success');
            showPopup(bonusText, `${PETS[result.petId].name} → Ур. ${result.level}`, 1400, 'cpu');
        });
    });

    petsListEl.querySelectorAll('button[data-pet]').forEach(btn => {
        if (btn.disabled) return;
        safeClick(btn, () => {
            const petId = btn.dataset.pet;
            const price = parseInt(btn.dataset.price || '0', 10) || 0;
            const res = buyOrEquipPet(buildCosmeticsSave(), petId);
            if (!res.ok) { triggerHaptic('error'); return; }
            if (res.action === 'bought') {
                coins -= price;
                safeSetItem(STORAGE_KEYS.COINS, coins);
                showPopup(bonusText, `${PETS[petId].name} — в строю!`, 1300, 'cpu');
                playSound('buy');
            } else if (res.currentPet) {
                showPopup(bonusText, `${PETS[petId].name} — в строю!`, 1300, 'cpu');
                playSound('perfect');
            } else {
                showPopup(bonusText, `${PETS[petId].name} — отключён`, 1300, 'cpu');
                playSound('drop');
            }
            triggerHaptic('success');
            persistCosmetics(res);
            updateCoinUI(); renderPetsTab(); checkAchievements();
            if (res.currentPet) updateMissionProgress(missions, 'pet_equip', 1);
        });
    });
}

function renderEffectsTab() {
    const save = buildCosmeticsSave();
    const entries = Object.values(HIT_EFFECTS).map(eff => {
        const owned = save.ownedHitEffects.includes(eff.id);
        const active = save.currentHitEffect === eff.id;
        let actionHtml;
        if (active) actionHtml = `<button class="equipped">${icon('check', 'ic-xs')} ВЫБРАНО</button>`;
        else if (owned) actionHtml = `<button class="equip" data-effect="${eff.id}">ВЫБРАТЬ</button>`;
        else if (coins >= eff.price) actionHtml = `<button class="buy" data-effect="${eff.id}" data-price="${eff.price}">${eff.price} ${icon('coin', 'ic-xs')}</button>`;
        else actionHtml = `<button class="buy locked" disabled>${eff.price} ${icon('coin', 'ic-xs')}</button>`;
        return { def: eff, owned, active, actionHtml };
    });

    renderCosmeticList(effectsListEl, entries, {
        accent: 'rarity-epic',
        header: `${icon('sparkles', 'ic-xs')} Эффекты попадания · вспышки и след при установке блока`,
        emptyText: 'Эффектов пока нет',
    });

    effectsListEl.querySelectorAll('button[data-effect]').forEach(btn => {
        if (btn.disabled) return;
        safeClick(btn, () => {
            const effId = btn.dataset.effect;
            const price = parseInt(btn.dataset.price || '0', 10) || 0;
            const res = buyOrEquipHitEffect(buildCosmeticsSave(), effId);
            if (!res.ok) { triggerHaptic('error'); return; }
            if (res.action === 'bought') {
                coins -= price;
                safeSetItem(STORAGE_KEYS.COINS, coins);
                showPopup(bonusText, `${HIT_EFFECTS[effId].name} — включён!`, 1300, 'sparkles');
                playSound('buy');
            } else {
                playSound('perfect');
            }
            triggerHaptic('success');
            persistCosmetics(res);
            updateCoinUI(); renderEffectsTab();
            updateMissionProgress(missions, 'effect_equip', 1);
        });
    });
}

// ============ МАГАЗИН: РАМКИ ПРОФИЛЯ ============
const FRAME_RARITY_ORDER = { common: 0, rare: 1, epic: 2, legendary: 3 };
const FRAME_RARITY_ICONS = { common: 'shield', rare: 'gem', epic: 'sparkles', legendary: 'crown' };

function frameStyleVars(frame) {
    return `--frame-border:${frame.borderColor};--frame-color2:${frame.color2 || frame.borderColor};--frame-glow:${frame.glowColor};--frame-shimmer:${frame.shimmer || 'rgba(255,255,255,0.18)'};`;
}

function renderFramesTab() {
    if (!framesListEl) return;
    const save = buildCosmeticsSave();
    const owned = new Set(save.ownedFrames || []);
    const currentFrame = save.currentFrame || 'frame_default';

    framesListEl.innerHTML = '';
    const sep = document.createElement('div');
    sep.className = 'shop-rarity-header rarity-epic';
    sep.innerHTML = `${icon('award', 'ic-xs')} Рамки профиля · обрамление карточки профиля`;
    framesListEl.appendChild(sep);

    const entries = Object.values(PROFILE_FRAMES).sort((a, b) => {
        const oa = FRAME_RARITY_ORDER[a.rarity] ?? 0;
        const ob = FRAME_RARITY_ORDER[b.rarity] ?? 0;
        return oa !== ob ? oa - ob : (a.price || 0) - (b.price || 0);
    });

    let lastRarity = null;
    for (const frame of entries) {
        if (frame.rarity !== lastRarity) {
            lastRarity = frame.rarity;
            const meta = rarityMeta(frame.rarity);
            const rsep = document.createElement('div');
            rsep.className = `shop-rarity-header rarity-${frame.rarity}`;
            rsep.innerHTML = `${icon(FRAME_RARITY_ICONS[frame.rarity] || 'shield', 'ic-xs')} ${meta.label} рамки`;
            framesListEl.appendChild(rsep);
        }

        const isOwned = owned.has(frame.id);
        const isActive = currentFrame === frame.id;
        let actionHtml;
        if (isActive) actionHtml = `<button class="equipped" disabled>${icon('check', 'ic-xs')} ВЫБРАНО</button>`;
        else if (isOwned) actionHtml = `<button class="equip" data-frame="${frame.id}">ВЫБРАТЬ</button>`;
        else if (coins >= frame.price) actionHtml = `<button class="buy" data-frame="${frame.id}" data-price="${frame.price}">${frame.price.toLocaleString('ru-RU')} ${icon('coin', 'ic-xs')}</button>`;
        else actionHtml = `<button class="buy locked" disabled>${frame.price.toLocaleString('ru-RU')} ${icon('coin', 'ic-xs')}</button>`;

        const card = document.createElement('div');
        card.className = `skin-item cosmetic-card rarity-card-${frame.rarity}` + (isActive ? ' previewing' : '') + (isOwned ? '' : ' locked');
        card.innerHTML = `
            <div class="frame-preview frame-pattern-${frame.pattern || 'solid'}" style="${frameStyleVars(frame)}">
                ${renderIcon(frame.icon, 'ic-md')}
            </div>
            <div class="skin-info">
                <div class="skin-name-row">
                    <span class="skin-name">${frame.name}</span>
                    <span class="rarity-pill rarity-${frame.rarity}">${rarityMeta(frame.rarity).label}</span>
                </div>
                <span class="cosmetic-desc">${frame.desc}</span>
            </div>
            ${actionHtml}
        `;
        framesListEl.appendChild(card);
    }

    framesListEl.querySelectorAll('button[data-frame]').forEach(btn => {
        if (btn.disabled) return;
        safeClick(btn, () => {
            const frameId = btn.dataset.frame;
            const price = parseInt(btn.dataset.price || '0', 10) || 0;
            const res = buyOrEquipFrame(buildCosmeticsSave(), frameId);
            if (!res.ok) { triggerHaptic('error'); return; }
            if (res.action === 'bought') {
                coins -= price;
                safeSetItem(STORAGE_KEYS.COINS, coins);
                showPopup(bonusText, `${PROFILE_FRAMES[frameId].name} — рамка надета!`, 1400, 'award');
                playSound('buy');
            } else {
                showPopup(bonusText, `${PROFILE_FRAMES[frameId].name} — рамка выбрана`, 1200, 'check');
                playSound('perfect');
            }
            triggerHaptic('success');
            persistCosmetics(res);
            updateCoinUI();
            renderFramesTab();
            applyProfileFrame();
            checkAchievements();
        });
    });
}

function applyProfileFrame() {
    if (!profileCardEl) return;
    const save = buildCosmeticsSave();
    const frame = PROFILE_FRAMES[save.currentFrame] || PROFILE_FRAMES.frame_default;
    profileCardEl.classList.add('framed');
    profileCardEl.dataset.pattern = frame.pattern || 'solid';
    profileCardEl.style.setProperty('--frame-border', frame.borderColor || 'rgba(255,255,255,0.22)');
    profileCardEl.style.setProperty('--frame-color2', frame.color2 || frame.borderColor || 'rgba(255,255,255,0.22)');
    profileCardEl.style.setProperty('--frame-glow', frame.glowColor || 'transparent');
    profileCardEl.style.setProperty('--frame-shimmer', frame.shimmer || 'rgba(255,255,255,0.18)');
}

function renderCratesTab() {
    if (!cratesListEl) return;
    const save = buildCosmeticsSave();
    cratesListEl.innerHTML = '';

    const crateSep = document.createElement('div');
    crateSep.className = 'shop-rarity-header rarity-rare';
    crateSep.innerHTML = `${icon('box', 'ic-xs')} Контейнеры за монеты`;
    cratesListEl.appendChild(crateSep);

    for (const crate of Object.values(COIN_CRATES)) {
        const canBuy = coins >= crate.price;
        const card = document.createElement('div');
        card.className = `skin-item cosmetic-card ${canBuy ? '' : 'locked'}`;
        card.innerHTML = `
            <div class="cosmetic-preview" style="background:radial-gradient(circle at 50% 45%, ${crate.accent}55, rgba(15,23,42,0.94));color:${crate.accent};">
                ${renderIcon(crate.icon, 'ic-lg')}
            </div>
            <div class="skin-info">
                <div class="skin-name-row"><span class="skin-name">${crate.name}</span></div>
                <span class="cosmetic-desc">Случайный облик · дубликаты в осколки</span>
                <div class="skin-mods"><span class="mod-pill neutral">Открыто: ${save.crateCounts?.[crate.id] || 0}</span></div>
            </div>
            <button class="buy ${canBuy ? '' : 'locked'}" data-crate="${crate.id}" ${canBuy ? '' : 'disabled'}>
                ${crate.price} ${icon('coin', 'ic-xs')}
            </button>
        `;
        cratesListEl.appendChild(card);
    }

    cratesListEl.querySelectorAll('button[data-crate]').forEach(btn => {
        if (btn.disabled) return;
        safeClick(btn, () => {
            const crateId = btn.dataset.crate;
            const crate = COIN_CRATES[crateId];
            if (!crate || coins < crate.price) { triggerHaptic('error'); return; }
            const data = buildCosmeticsSave();
            data.coins -= crate.price;
            data.cratesOpened = (data.cratesOpened || 0) + 1;
            if (!data.crateCounts || typeof data.crateCounts !== 'object') data.crateCounts = {};
            data.crateCounts[crateId] = (Math.floor(Number(data.crateCounts[crateId]) || 0) + 1);

            const pool = getCrateSkinPool(crateId);
            const [skinId, skinDef] = pool.length ? pool[Math.floor(Math.random() * pool.length)] : [null, null];
            if (!skinId) {
                data.coins += crate.price;
                triggerHaptic('error');
                return;
            }

            const isDuplicate = data.ownedSkins.includes(skinId);
            let shardsEarned = 0, bonusCoins = 0;
            if (isDuplicate) {
                shardsEarned = skinDef.rarity === 'legendary' ? 4 : skinDef.rarity === 'epic' ? 3 : skinDef.rarity === 'rare' ? 2 : 1;
                data.shards = (data.shards || 0) + shardsEarned;
                if (!data.skinShards || typeof data.skinShards !== 'object') data.skinShards = {};
                data.skinShards[skinId] = Math.min(10, (Math.floor(Number(data.skinShards[skinId]) || 0) + 1));
                bonusCoins = Math.round(crate.price * 0.25);
                data.coins += bonusCoins;
            } else {
                data.ownedSkins.push(skinId);
            }
            persistCosmetics(data);

            const banner = $('crate-drop-banner');
            if (banner) {
                banner.style.display = 'block';
                banner.innerHTML = isDuplicate
                    ? `Дубликат: <b>${skinDef.name}</b> → <b>+${shardsEarned} оск.</b> и компенсация <b>+${bonusCoins}</b> ${icon('coin', 'ic-xs ic-gold')}`
                    : `Новый облик из контейнера: <b style="color:#FBBF24;">${skinDef.name}</b>!`;
            }
            showSkinDropReveal(skinDef, isDuplicate, 'crate');
            updateMissionProgress(missions, 'crate_open', 1);
            playSound(isDuplicate ? 'chest' : 'victory');
            triggerHaptic('success');
            applySkinEffect(); updateCoinUI(); renderCratesTab(); renderShop(); checkAchievements();
        });
    });
}

function applySkinEffect() {
    document.body.classList.remove('skin-fire-active', 'skin-ice-active', 'skin-neon-active', 'skin-galaxy-active', 'skin-holographic-active');
    const skinKey = getActiveSceneSkinKey();
    const skin = SKINS[skinKey];
    if (skin?.effect) document.body.classList.add(`skin-${skin.effect}-active`);
    setSoundMaterial(getSkinSoundMaterial(skinKey));
}

function switchShopTab(tab) {
    const knownTabs = ['skins', 'pets', 'effects', 'crates', 'upgrades', 'frames'];
    currentShopTab = knownTabs.includes(tab) ? tab : 'skins';
    document.querySelectorAll('.shop-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === currentShopTab));
    renderShopBuffs();
    if (skinListEl) skinListEl.style.display = currentShopTab === 'skins' ? 'flex' : 'none';
    if (petsListEl) petsListEl.style.display = currentShopTab === 'pets' ? 'flex' : 'none';
    if (effectsListEl) effectsListEl.style.display = currentShopTab === 'effects' ? 'flex' : 'none';
    if (cratesListEl) cratesListEl.style.display = currentShopTab === 'crates' ? 'flex' : 'none';
    if (upgradesListEl) upgradesListEl.style.display = currentShopTab === 'upgrades' ? 'flex' : 'none';
    if (framesListEl) framesListEl.style.display = currentShopTab === 'frames' ? 'flex' : 'none';

    if (currentShopTab === 'pets') renderPetsTab();
    else if (currentShopTab === 'effects') renderEffectsTab();
    else if (currentShopTab === 'crates') renderCratesTab();
    else if (currentShopTab === 'frames') renderFramesTab();

    if (!shopProgressEl) return;
    if (currentShopTab === 'skins') {
        const totalVisible = Object.keys(SKINS).filter(k => k !== 'legend' && !SKINS[k].prestigeOnly && !SKINS[k].eventOnly && (!SKINS[k].exclusiveOnly || unlockedSkins.includes(k)) && (!SKINS[k].bpOnly || unlockedSkins.includes(k))).length;
        const unlockedVisible = unlockedSkins.filter(k => SKINS[k] && k !== 'legend' && !SKINS[k].prestigeOnly && !SKINS[k].eventOnly).length;
        shopProgressEl.innerText = `Открыто: ${unlockedVisible}/${totalVisible}`;
    } else if (currentShopTab === 'pets') {
        const save = buildCosmeticsSave();
        shopProgressEl.innerText = `Дроны: ${save.ownedPets.length}/${Object.keys(PETS).length}`;
    } else if (currentShopTab === 'effects') {
        const save = buildCosmeticsSave();
        shopProgressEl.innerText = `Эффекты: ${save.ownedHitEffects.length}/${Object.keys(HIT_EFFECTS).length}`;
    } else if (currentShopTab === 'crates') {
        const save = buildCosmeticsSave();
        shopProgressEl.innerText = `Осколки: ${Math.max(0, Math.floor(Number(save.shards) || 0))} · Открыто: ${save.cratesOpened || 0}`;
    } else if (currentShopTab === 'frames') {
        const save = buildCosmeticsSave();
        shopProgressEl.innerText = `Рамки: ${(save.ownedFrames || []).length}/${Object.keys(PROFILE_FRAMES).length}`;
    } else {
        const p = getUpgradesProgress(); shopProgressEl.innerText = `Улучшено: ${p.current}/${p.total}`;
    }
}

function applyBackground() {
    const baseBg = BIOME_COLORS[0];
    targetBgColor.set(baseBg);
    if (scene) scene.background.set(baseBg);
    if (scene?.fog) scene.fog.color.set(baseBg);
    document.body.style.background = DARK_THEME_HEX;
    syncTelegramTheme(gameState === GAME_STATES.MENU ? DARK_THEME_HEX : baseBg);
    if (bgStarsGroup) {
        scene.remove(bgStarsGroup);
        if (bgStarsGroup.geometry) bgStarsGroup.geometry.dispose();
        if (bgStarsGroup.material) bgStarsGroup.material.dispose();
        bgStarsGroup = null;
    }
    if (scene) {
        if (lowPerfMode) { try { removeEnvironmentParticles(scene); } catch (e) {} }
        else { try { createEnvironmentParticles(scene, getParticlesForBackground('default'), { density: IS_MOBILE ? 0.45 : 0.85 }); } catch (e) {} }
    }
}

function createStars() {
    if (bgStarsGroup) return;
    const geo = new THREE.BufferGeometry(), pos = [];
    for (let i = 0; i < 300; i++) pos.push((Math.random() - 0.5) * 200, Math.random() * 150, (Math.random() - 0.5) * 200);
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    bgStarsGroup = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.6, transparent: true, opacity: 0.9 }));
    scene.add(bgStarsGroup);
}
// ============ СПОСОБНОСТИ И КОНТРАКТЫ ============
function showPowerupSelection(mode) {
    clearShopPreview();
    pendingGameMode = mode;
    activePowerups = { ...DEFAULTS.ACTIVE_POWERUPS };
    selectedContractId = null;
    activeDuel = null;
    startScreen.style.display = 'none';
    showModal(powerupsScreen);
    renderPowerupList();
    renderContractList(mode);
}

function renderPowerupList() {
    const list = $('powerup-list');
    if (!list) return;
    list.innerHTML = '';
    const selContract = getContractById(selectedContractId);
    const blockedByContract = Boolean(selContract?.noPowerups);

    for (const [key, def] of Object.entries(POWERUP_DEFS)) {
        const owned = ownedPowerups[key] || 0, canBuy = coins >= def.price, isActive = activePowerups[key];
        const item = document.createElement('div');
        item.className = 'powerup-item' + (isActive ? ' active' : '') + (blockedByContract || (!isActive && owned === 0 && !canBuy) ? ' disabled' : '');
        const actionHtml = isActive
            ? `<span class="pw-active">${icon('check', 'ic-xs')} АКТИВНО</span>`
            : owned > 0
                ? `<span class="pw-count">x${owned}</span>`
                : `<span class="pw-price">${def.price} ${icon('coin', 'ic-xs')}</span>`;
        item.innerHTML = `<span class="pw-icon">${renderIcon(def.icon, 'ic-sm')}</span><div class="pw-info"><span class="pw-name">${def.name}</span><span class="pw-desc">${def.desc}</span></div>${actionHtml}`;
        safeClick(item, () => {
            if (blockedByContract) {
                selectedContractId = null;
                renderContractList(pendingGameMode);
            }
            if (isActive) activePowerups[key] = false;
            else if (owned > 0) activePowerups[key] = true;
            else if (canBuy) {
                coins -= def.price; safeSetItem(STORAGE_KEYS.COINS, coins);
                ownedPowerups[key] = 1; savePowerups(); activePowerups[key] = true;
                updateCoinUI(); playSound('buy');
            } else { triggerHaptic('error'); return; }
            renderPowerupList();
            renderContractList(pendingGameMode);
        });
        list.appendChild(item);
    }
}

function renderContractList(mode) {
    if (!contractListEl) return;
    contractListEl.innerHTML = '';
    const list = getContractsForMode(mode);
    const hasPowerups = Object.values(activePowerups).some(Boolean);
    const rewardMult = getUpgradeBonuses().contractRewardMult || 0;
    const regular = list.filter(c => !c.seasonal);
    const seasonal = list.filter(c => c.seasonal);
    const daily = getDailyContract();
    const dailyDoneToday = isDailyContractDoneToday();

    const appendDaily = () => {
        if (!daily || !daily.modes.includes(mode)) return;
        const isSelected = selectedContractId === daily.id;
        const finalReward = getContractReward(daily, rewardMult);
        const dailyHeader = document.createElement('div');
        dailyHeader.className = 'contract-seasonal-header';
        dailyHeader.textContent = dailyDoneToday ? 'Контракт дня · выполнен сегодня' : 'Контракт дня · бесплатно';
        contractListEl.appendChild(dailyHeader);
        const item = document.createElement('div');
        item.className = 'contract-item daily-contract' + (isSelected ? ' active' : '') + (dailyDoneToday ? ' disabled' : '');
        item.innerHTML = `
            <span class="contract-icon">${renderIcon(daily.icon, 'ic-sm')}</span>
            <div class="contract-info">
                <span class="contract-name">${daily.name}${isSelected ? ' ' + icon('check', 'ic-xs ic-success') : ''}</span>
                <span class="contract-desc">${daily.desc}</span>
            </div>
            <div class="contract-nums">
                <span class="contract-stake">Бесплатно</span>
                <span class="contract-reward">+${finalReward}</span>
            </div>
        `;
        safeClick(item, () => {
            if (dailyDoneToday) { triggerHaptic('error'); return; }
            selectedContractId = isSelected ? null : daily.id;
            renderPowerupList();
            renderContractList(mode);
        });
        contractListEl.appendChild(item);
    };

    const appendContract = (c) => {
        const isSelected = selectedContractId === c.id;
        const cantAfford = coins < c.stake;
        const finalReward = getContractReward(c, rewardMult);
        const item = document.createElement('div');
        item.className = 'contract-item' + (c.seasonal ? ' seasonal-contract' : '') + (isSelected ? ' active' : '') + (cantAfford ? ' disabled' : '');
        item.innerHTML = `
            <span class="contract-icon">${renderIcon(c.icon, 'ic-sm')}</span>
            <div class="contract-info">
                <span class="contract-name">${c.seasonal ? 'Сезонный · ' : ''}${c.name}${isSelected ? ' ' + icon('check', 'ic-xs ic-success') : ''}</span>
                <span class="contract-desc">${c.desc}</span>
            </div>
            <div class="contract-nums">
                <span class="contract-stake">-${c.stake}</span>
                <span class="contract-reward">+${finalReward}</span>
            </div>
        `;
        safeClick(item, () => {
            if (cantAfford) { triggerHaptic('error'); return; }
            if (isSelected) {
                selectedContractId = null;
            } else {
                selectedContractId = c.id;
                if (c.noPowerups && hasPowerups) {
                    activePowerups = { ...DEFAULTS.ACTIVE_POWERUPS };
                }
            }
            renderPowerupList();
            renderContractList(mode);
        });
        contractListEl.appendChild(item);
    };
    appendDaily();
    regular.forEach(appendContract);
    if (seasonal.length > 0) {
        const seasonalHeader = document.createElement('div');
        seasonalHeader.className = 'contract-seasonal-header';
        seasonalHeader.textContent = 'Сезонные контракты';
        contractListEl.appendChild(seasonalHeader);
        seasonal.forEach(appendContract);
    }
}

function updateContractHUD() {
    if (!contractHudEl) return;
    if (!activeContract || gameState !== GAME_STATES.PLAYING) {
        contractHudEl.style.display = 'none';
        return;
    }
    contractHudEl.style.display = 'inline-flex';
    contractHudEl.classList.toggle('done', activeContract.completed);
    contractHudEl.innerHTML = `${renderIcon(activeContract.contract.icon, 'ic-xs')} ${formatContractHUD(activeContract)}`;
}

function startGameWithPowerups() {
    for (const key in activePowerups) {
        if (activePowerups[key]) ownedPowerups[key] = Math.max(0, (ownedPowerups[key] || 0) - 1);
    }
    const usedPuCount = Object.values(activePowerups).filter(Boolean).length;
    if (usedPuCount > 0) {
        updateQuest('powerup_use', usedPuCount);
        updateMissionProgress(missions, 'powerup_use', usedPuCount);
    }
    savePowerups();
    lastUsedPowerups = { ...activePowerups };

    const contract = getContractById(selectedContractId);
    if (contract && coins >= contract.stake) {
        if (contract.stake > 0) {
            coins -= contract.stake;
            safeSetItem(STORAGE_KEYS.COINS, coins);
            scheduleCloudSave();
            updateCoinUI();
        }
        activeContract = createContractTracker(contract, getUpgradeBonuses().contractRewardMult || 0);
    } else {
        activeContract = null;
    }
    selectedContractId = null;

    hideModal(powerupsScreen, { restoreMenu: false });
    const mode = pendingGameMode;
    pendingGameMode = null;
    startGame(mode);
}

function getPowerupReplayInfo() {
    const keys = Object.keys(lastUsedPowerups).filter(k => lastUsedPowerups[k] && POWERUP_DEFS[k]);
    if (keys.length === 0) return null;
    let totalCost = 0;
    keys.forEach(k => { if ((ownedPowerups[k] || 0) <= 0) totalCost += POWERUP_DEFS[k].price; });
    return { keys, totalCost, canAfford: coins >= totalCost };
}

function updatePowerupReplayButton() {
    if (!restartPowerupsBtn) return;
    const supports = !activeDuel;
    const info = supports ? getPowerupReplayInfo() : null;
    if (!info) { restartPowerupsBtn.style.display = 'none'; return; }
    restartPowerupsBtn.style.display = 'inline-flex';
    restartPowerupsBtn.disabled = !info.canAfford;
    const iconsHtml = info.keys.map(k => renderIcon(POWERUP_DEFS[k].icon, 'ic-xs')).join('');
    restartPowerupsBtn.innerHTML = info.totalCost > 0
        ? `${icon('zap', 'ic-sm')} ЗАНОВО ${iconsHtml} (${info.totalCost})`
        : `${icon('zap', 'ic-sm')} ЗАНОВО С ${iconsHtml}`;
}

function restartWithSamePowerups() {
    const info = getPowerupReplayInfo();
    if (!info || !info.canAfford) { triggerHaptic('error'); return; }
    if (info.totalCost > 0) { coins -= info.totalCost; safeSetItem(STORAGE_KEYS.COINS, coins); playSound('buy'); }
    info.keys.forEach(k => { if ((ownedPowerups[k] || 0) > 0) ownedPowerups[k]--; });
    savePowerups(); updateCoinUI();
    activePowerups = { ...lastUsedPowerups };
    const usedPuCount = Object.values(activePowerups).filter(Boolean).length;
    if (usedPuCount > 0) {
        updateQuest('powerup_use', usedPuCount);
        updateMissionProgress(missions, 'powerup_use', usedPuCount);
    }
    activeContract = null;
    hideModal(gameOverEl, { restoreMenu: false });
    startGame(gameMode);
}

function updateActivePowerupsUI() {
    if (!activePowerupsEl) return;
    activePowerupsEl.innerHTML = '';
    for (const [key, isActive] of Object.entries(activePowerups)) {
        if (isActive && POWERUP_DEFS[key]) {
            const b = document.createElement('div');
            b.className = 'pu-active-badge';
            b.innerHTML = renderIcon(POWERUP_DEFS[key].icon, 'ic-sm');
            activePowerupsEl.appendChild(b);
        }
    }
}

// ============ CHESTS ============
function addChest(type, meta = {}) {
    const isRare = Boolean(meta.rare) || Math.random() < 0.1;
    chests.push({ type, isRare, ...meta, id: Date.now() + Math.random() });
    saveChests(); updateChestUI();
    if (!meta.silent) {
        showPopup(bonusText, isRare ? 'РЕДКИЙ СУНДУК!' : 'НОВЫЙ СУНДУК!', isRare ? 2200 : 1500, isRare ? 'sparkles' : 'chest');
        if (isRare) triggerHaptic('success');
        playSound('quest');
    }
}

function updateChestUI() {
    const count = chests.length, hasRare = chests.some(c => c.isRare);
    const container = $('chest-btn-container'), badge = $('chest-count-badge');
    if (container && badge) {
        container.style.display = count > 0 ? 'block' : 'none';
        badge.innerText = count;
        badge.classList.toggle('rare', hasRare);
    }
    updateMissionsBadge();
}

// ============ CHESTS: ЗВЁЗДЫ, УДАРЫ И НАГРАДЫ ============
const CHEST_TAPS_REQUIRED = 4;
const CHEST_STAR_SLOTS = 4;
// Пошаговые шансы выпадения звезды на каждом ударе: [1-я, 2-я, 3-я, 4-я].
// 1-я звезда гарантирована; если звезда не выпала, следующие уже не выпадут.
// Итоговое распределение: обычный 55/27/13/5, редкий 30/35/22/13
const CHEST_STAR_STEP_CHANCES = {
    normal: [1, 0.45, 0.40, 0.2778],
    rare:   [1, 0.70, 0.50, 0.37143],
};
// Содержимое сундука по звёздам: падает что-то одно — монеты, опыт или скин
const CHEST_STAR_REWARDS = {
    1: { coins: [60, 150],    xp: [25, 60],    rarity: 'common',    title: 'Обычный сундук',     icon: 'gift' },
    2: { coins: [200, 400],   xp: [100, 160],  rarity: 'rare',      title: 'Редкий сундук',      icon: 'star' },
    3: { coins: [500, 800],   xp: [250, 350],  rarity: 'epic',      title: 'Эпический сундук',   icon: 'sparkles' },
    4: { coins: [1200, 2000], xp: [600, 900],  rarity: 'legendary', title: 'Легендарный сундук', icon: 'crown' },
};

let chestTaps = 0;
let chestStars = 0;
let chestStarsLocked = false;
let chestOpening = false;
let chestPhase = 'idle'; // 'idle' | 'opened'
let chestMode = 'normal'; // 'normal' (сундуки заданий) | 'prestige' (престиж-сундуки)
let chestOpenTimeout = null;
let chestFinalizeTimeout = null;
let chestSparksTimeout = null;
let chestHitTimeout = null;

function randInt(min, max) {
    return Math.floor(min + Math.random() * (max - min + 1));
}

function rollChestStarStep(step, isRare = false, forcedStars = 0) {
    // В престиж-сундуках звёздность соответствует уже выпавшей награде
    if (forcedStars > 0) return step < forcedStars;
    const chances = isRare ? CHEST_STAR_STEP_CHANCES.rare : CHEST_STAR_STEP_CHANCES.normal;
    const chance = chances[step] ?? 0;
    return Math.random() < chance;
}

// Скин можно получить из сундука, только если он обычный покупной в магазине:
// без эксклюзивов колеса/БП/событий/престижа/крафта/контейнеров.
function isChestRewardSkin(s) {
    if (!s) return false;
    if (s.notBuyable || s.wheelOnly || s.exclusiveOnly || s.bpOnly) return false;
    if (s.prestigeOnly || s.eventOnly || s.forgeOnly || s.crateExclusive) return false;
    return (Number(s.price) || 0) > 0;
}

function getChestSkinPool(rarity) {
    const pool = Object.keys(SKINS).filter(id => {
        if (id === 'default') return false;
        const s = SKINS[id];
        if (!s || (s.rarity || 'common') !== rarity) return false;
        return isChestRewardSkin(s);
    });
    // Если покупных скинов этой редкости нет — пул пуст, сработает запасная награда (монеты)
    return pool;
}

// Шансы типа награды (монеты/опыт/скин) по звёздам: чем выше сундук, тем чаще скин
const CHEST_REWARD_CHANCES = {
    1: { coins: 0.60, xp: 0.30, skin: 0.10 },
    2: { coins: 0.50, xp: 0.30, skin: 0.20 },
    3: { coins: 0.40, xp: 0.30, skin: 0.30 },
    4: { coins: 0.30, xp: 0.25, skin: 0.45 },
};

function rollChestReward(stars = 1) {
    const cfg = CHEST_STAR_REWARDS[stars] || CHEST_STAR_REWARDS[1];
    const chances = CHEST_REWARD_CHANCES[stars] || CHEST_REWARD_CHANCES[1];
    const roll = Math.random();
    let type = 'coins';
    if (roll >= chances.coins + chances.xp) type = 'skin';
    else if (roll >= chances.coins) type = 'xp';

    if (type === 'skin') {
        const pool = getChestSkinPool(cfg.rarity);
        if (pool.length > 0) {
            const skin = pool[Math.floor(Math.random() * pool.length)];
            const isDuplicate = unlockedSkins.includes(skin);
            return {
                stars, type, skin, isDuplicate,
                text: isDuplicate ? `Дубликат «${SKINS[skin].name}» +осколок` : `Облик «${SKINS[skin].name}»`,
            };
        }
        type = 'coins'; // если пул скинов пуст — падают монеты
    }

    if (type === 'xp') {
        const xp = randInt(cfg.xp[0], cfg.xp[1]);
        return { stars, type, xp, text: `+${xp} опыта` };
    }
    const coins = randInt(cfg.coins[0], cfg.coins[1]);
    return { stars, type, coins, text: `+${coins} монет` };
}

function buildChestStarSlots() {
    const starsEl = $('chest-stars');
    if (!starsEl) return;
    let html = '';
    for (let i = 0; i < CHEST_STAR_SLOTS; i++) {
        html += `<span class="chest-star-slot" data-slot="${i}">${icon('star', 'ic-md')}</span>`;
    }
    starsEl.innerHTML = html;
    starsEl.className = 'chest-stars';
}

function lightChestStar(index) {
    const starsEl = $('chest-stars');
    if (!starsEl) return;
    const slot = starsEl.querySelector(`[data-slot="${index}"]`);
    if (slot) slot.classList.add('lit');
}

function markChestStarLost(index) {
    const starsEl = $('chest-stars');
    if (!starsEl) return;
    const slot = starsEl.querySelector(`[data-slot="${index}"]`);
    if (slot) slot.classList.add('lost');
}

function spawnChestSparks(count = 8) {
    const container = $('chest-sparks');
    if (!container) return;
    container.innerHTML = '';
    for (let i = 0; i < count; i++) {
        const spark = document.createElement('span');
        spark.className = 'chest-spark';
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
        const dist = 34 + Math.random() * 30;
        spark.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
        spark.style.setProperty('--dy', `${Math.sin(angle) * dist - 12}px`);
        spark.style.setProperty('--rot', `${(Math.random() - 0.5) * 180}deg`);
        spark.style.left = '50%';
        spark.style.top = '50%';
        container.appendChild(spark);
    }
    if (chestSparksTimeout) clearTimeout(chestSparksTimeout);
    chestSparksTimeout = setTimeout(() => { container.innerHTML = ''; chestSparksTimeout = null; }, 520);
}

function resetChestState() {
    if (chestOpenTimeout) { clearTimeout(chestOpenTimeout); chestOpenTimeout = null; }
    if (chestFinalizeTimeout) { clearTimeout(chestFinalizeTimeout); chestFinalizeTimeout = null; }
    if (chestSparksTimeout) { clearTimeout(chestSparksTimeout); chestSparksTimeout = null; }
    if (chestHitTimeout) { clearTimeout(chestHitTimeout); chestHitTimeout = null; }
    chestTaps = 0;
    chestStars = 0;
    chestStarsLocked = false;
    chestOpening = false;
    chestPhase = 'idle';
    const sparks = $('chest-sparks');
    if (sparks) sparks.innerHTML = '';
}

function getChestQueueLength() {
    return chestMode === 'prestige' ? pendingPrestigeRewards.length : chests.length;
}

function prepareChestStage() {
    resetChestState();
    const isPrestige = chestMode === 'prestige';
    const chest = isPrestige ? pendingPrestigeRewards[0] : chests[0];
    if (!chest) return;
    const queueLength = getChestQueueLength();
    const isRare = isPrestige ? isPrestigeRewardRare(chest) : Boolean(chest.isRare);
    const card = chestScreen ? chestScreen.querySelector('.chest-card') : null;
    if (card) card.classList.toggle('prestige', isPrestige);

    const iconEl = $('chest-icon');
    if (iconEl) { iconEl.innerHTML = icon('chest', 'ic-2xl'); iconEl.className = 'chest-icon shaking'; }
    const rays = $('chest-rays');
    if (rays) rays.className = 'chest-rays';
    buildChestStarSlots();
    const rewardEl = $('chest-reward');
    if (rewardEl) { rewardEl.innerText = ''; rewardEl.className = 'chest-reward'; }
    const openBtn = $('open-chest-btn');
    if (openBtn) { openBtn.style.display = 'inline-flex'; openBtn.disabled = false; openBtn.innerText = 'УДАРИТЬ'; }
    const closeBtn = $('close-chest');
    if (closeBtn) closeBtn.style.display = 'none';
    const titleEl = $('chest-title');
    if (titleEl) titleEl.innerText = isPrestige ? 'Престиж-сундук' : 'Сундук с наградой';
    const subEl = $('chest-sub');
    if (subEl) subEl.innerText = isPrestige
        ? `Награда за престиж! Нажми на сундук ${CHEST_TAPS_REQUIRED} раза · осталось: ${queueLength}`
        : (isRare
            ? `РЕДКИЙ СУНДУК! Шанс на звёзды выше · осталось: ${queueLength}`
            : `Нажми на сундук ${CHEST_TAPS_REQUIRED} раза · осталось: ${queueLength}`);
}

function showChestOpening() {
    if (chests.length === 0) return;
    chestMode = 'normal';
    startScreen.style.display = 'none';
    showModal(chestScreen);
    prepareChestStage();
}

function tapChest() {
    if (chestOpening || chestPhase === 'opened' || getChestQueueLength() === 0) return;
    const isPrestige = chestMode === 'prestige';
    const chest = isPrestige ? pendingPrestigeRewards[0] : chests[0];
    const forcedStars = isPrestige ? getPrestigeRewardStars(chest) : 0;
    chestTaps++;
    const tapNumber = chestTaps;

    // Анимация удара: с каждым нажатием сильнее
    const iconEl = $('chest-icon');
    if (chestHitTimeout) { clearTimeout(chestHitTimeout); chestHitTimeout = null; }
    if (iconEl) {
        iconEl.classList.remove('shaking', 'hit-1', 'hit-2', 'hit-3', 'hit-4');
        void iconEl.offsetWidth; // перезапуск CSS-анимации удара
        const hitCls = `hit-${Math.min(tapNumber, 4)}`;
        iconEl.classList.add(hitCls);
        chestHitTimeout = setTimeout(() => {
            chestHitTimeout = null;
            if (chestPhase === 'idle' && !chestOpening && iconEl.classList.contains(hitCls)) {
                iconEl.classList.remove(hitCls);
                iconEl.classList.add('shaking');
            }
        }, 440);
    }
    spawnChestSparks(6 + tapNumber * 3);

    // Постепенное определение звезды на этом ударе
    let starLit = false;
    if (!chestStarsLocked) {
        const stepIndex = tapNumber - 1;
        if (rollChestStarStep(stepIndex, chest?.isRare, forcedStars)) {
            lightChestStar(stepIndex);
            chestStars = stepIndex + 1;
            starLit = true;
        } else {
            chestStarsLocked = true;
            markChestStarLost(stepIndex);
        }
    }

    if (starLit) { playSound('perfect', 3 + tapNumber * 2); triggerHaptic('medium'); }
    else { playSound('drop'); triggerHaptic('light'); }

    const openBtn = $('open-chest-btn');
    const subEl = $('chest-sub');
    if (tapNumber >= CHEST_TAPS_REQUIRED) {
        if (openBtn) { openBtn.innerText = 'ОТКРЫТЬ!'; openBtn.disabled = true; }
        if (subEl) subEl.innerText = 'Сундук открывается...';
        if (chestHitTimeout) { clearTimeout(chestHitTimeout); chestHitTimeout = null; }
        chestOpening = true;
        // Короткая пауза, чтобы последняя звезда успела появиться перед открытием
        chestFinalizeTimeout = setTimeout(() => {
            chestFinalizeTimeout = null;
            chestOpening = false;
            openChest(chestStars);
        }, starLit ? 420 : 180);
    } else {
        if (openBtn) openBtn.innerText = `УДАРИТЬ (${tapNumber}/${CHEST_TAPS_REQUIRED})`;
        if (subEl) subEl.innerText = `Ударов: ${tapNumber}/${CHEST_TAPS_REQUIRED}`;
    }
}

function openChest(stars = 1) {
    if (chestOpening || chestPhase === 'opened') return;
    const isPrestige = chestMode === 'prestige';
    if (getChestQueueLength() === 0) return;
    chestOpening = true;

    let reward;
    let finalStars = Math.max(1, Math.min(CHEST_STAR_SLOTS, Number(stars) || 1));
    let rewardHtml = '';

    if (isPrestige) {
        reward = pendingPrestigeRewards.shift();
        finalStars = getPrestigeRewardStars(reward);
        rewardHtml = `${icon(reward.icon || 'gift', 'ic-md')} ${reward.text}`;
        // Награду начисляем сразу: даже если окно закрыть во время анимации, добыча не потеряется
        applyPrestigeChestReward(reward);
    } else {
        chests.shift();
        saveChests();
        updateChestUI();

        reward = rollChestReward(finalStars);

        // Награду начисляем сразу: даже если окно закрыть во время анимации, добыча не потеряется
        const chestBonusMult = 1 + (getUpgradeBonuses().chestRewardMult || 0);
        if (reward.type === 'coins') {
            if (chestBonusMult > 1) {
                reward.coins = Math.round(reward.coins * chestBonusMult);
                reward.text = `+${reward.coins} монет`;
            }
            addCoins(reward.coins);
        } else if (reward.type === 'xp') {
            if (chestBonusMult > 1) {
                reward.xp = Math.round(reward.xp * chestBonusMult);
                reward.text = `+${reward.xp} опыта`;
            }
            addXP(reward.xp);
        } else if (reward.type === 'skin') {
            if (reward.isDuplicate) {
                const data = buildCosmeticsSave();
                if (!data.skinShards || typeof data.skinShards !== 'object') data.skinShards = {};
                data.skinShards[reward.skin] = Math.min(10, (Math.floor(Number(data.skinShards[reward.skin]) || 0) + 1));
                persistCosmetics(data);
            } else {
                unlockedSkins.push(reward.skin);
                safeSetItem(STORAGE_KEYS.SKINS, unlockedSkins);
                scheduleCloudSave();
            }
            checkAchievements();
        }
        rewardHtml = reward.text;
    }
    const cfg = CHEST_STAR_REWARDS[finalStars] || CHEST_STAR_REWARDS[1];

    const iconEl = $('chest-icon');
    const raysEl = $('chest-rays');
    const openBtn = $('open-chest-btn');
    if (openBtn) openBtn.style.display = 'none';
    if (raysEl) raysEl.className = `chest-rays show stars-${finalStars}`;
    if (iconEl) {
        iconEl.classList.remove('hit-1', 'hit-2', 'hit-3', 'hit-4');
        iconEl.className = `chest-icon opening stars-${finalStars}`;
    }
    playSound('chest');
    triggerHaptic('medium');

    chestOpenTimeout = setTimeout(() => {
        chestOpenTimeout = null;
        if (!chestScreen.classList.contains('open')) { chestOpening = false; return; }
        chestOpening = false;
        chestPhase = 'opened';

        for (let i = 0; i < finalStars; i++) lightChestStar(i);
        const starsEl = $('chest-stars');
        if (starsEl) starsEl.classList.add('revealed');

        if (iconEl) {
            iconEl.className = `chest-icon opened stars-${finalStars}`;
            iconEl.innerHTML = icon(cfg.icon, 'ic-2xl');
        }
        const titleEl = $('chest-title');
        if (titleEl) titleEl.innerText = isPrestige ? 'Престиж-сундук' : cfg.title;
        const rewardEl = $('chest-reward');
        if (rewardEl) {
            rewardEl.className = `chest-reward show stars-${finalStars}`;
            if (isPrestige) rewardEl.innerHTML = rewardHtml;
            else rewardEl.innerText = rewardHtml;
        }
        const isBigReward = isPrestige ? Boolean(reward.legendary) : finalStars >= 3;
        playSound(isBigReward ? 'victory' : 'chest');
        triggerHaptic(isBigReward ? 'success' : 'light');

        if (!isPrestige && reward.skin) showSkinDropReveal(SKINS[reward.skin], reward.isDuplicate, 'chest');
        if (isPrestige && (reward.type === 'prestige_skin' || reward.type === 'legendary_skin')) {
            const skinDef = SKINS[reward.skinId] || PRESTIGE_SKINS[reward.skinId];
            if (skinDef) showSkinDropReveal(skinDef, false, 'prestige');
        }

        const remaining = getChestQueueLength();
        const subEl = $('chest-sub');
        if (subEl) subEl.innerText = remaining > 0
            ? (isPrestige ? `Осталось престиж-сундуков: ${remaining}` : `Осталось сундуков: ${remaining}`)
            : (isPrestige ? 'Все престиж-сундуки открыты' : 'Все сундуки открыты');
        if (remaining > 0) {
            if (openBtn) { openBtn.innerText = 'ОТКРЫТЬ ЕЩЁ'; openBtn.disabled = false; openBtn.style.display = 'inline-flex'; }
        } else {
            const closeBtn = $('close-chest');
            if (closeBtn) closeBtn.style.display = 'inline-flex';
        }
    }, 950);
}

function handleChestButton() {
    if (chestOpening) return;
    if (chestPhase === 'opened') {
        if (getChestQueueLength() > 0) prepareChestStage();
        return;
    }
    tapChest();
}

// ============ МИССИИ ============
function initMissions() {
    missions = loadMissions();
    renderMissions();
    updateMissionsBadge();
    startMissionsTimer();
}

function updateRerollMissionsBtn() {
    if (!rerollMissionsBtn) return;
    const cost = getMissionRerollCost();
    rerollMissionsBtn.innerHTML = `${icon('refresh', 'ic-xs')} ${cost} ${icon('coin', 'ic-xs ic-gold')}`;
    rerollMissionsBtn.disabled = coins < cost;
}

function handleRerollMissions() {
    const cost = getMissionRerollCost();
    if (coins < cost) { triggerHaptic('error'); return; }
    missions.forEach(m => {
        if (m.completed && !m.claimed) {
            claimMissionReward(m.id, missions, addCoins, addXP, (type, meta) => addChest(type, meta));
            stats.missionsCompleted = (stats.missionsCompleted || 0) + 1;
        }
    });
    saveStats();
    coins -= cost; safeSetItem(STORAGE_KEYS.COINS, coins); scheduleCloudSave();
    missions = rerollDailyMissions(missions);
    renderMissions(); updateMissionsBadge(); updateCoinUI();
    playSound('buy'); triggerHaptic('success');
    showPopup(bonusText, 'НОВЫЕ МИССИИ ДНЯ', 1200, 'refresh');
    checkAchievements();
}

function renderMissions() {
    if (!missionsListEl) return;
    missionsListEl.innerHTML = '';
    missions.forEach((mission, index) => {
        const progress = getMissionProgress(mission);
        const item = document.createElement('div');
        item.className = 'mission-item' + (mission.completed && !mission.claimed ? ' completed' : '') + (mission.claimed ? ' claimed' : '');
        if (index < 3) { item.classList.add('new'); item.style.animationDelay = `${index * 0.08}s`; }
        const actionHtml = mission.claimed
            ? `<span class="mission-claimed-badge">${icon('check', 'ic-xs')} Получено</span>`
            : mission.completed
                ? `<button class="mission-claim-btn" data-mission-id="${mission.id}">ЗАБРАТЬ</button>`
                : '';
        item.innerHTML = `<div class="mission-icon">${renderIcon(mission.icon, 'ic-sm')}</div><div class="mission-info"><span class="mission-text">${mission.text}</span><div class="mission-progress-bar"><div class="mission-progress-fill" style="width:${progress}%"></div></div><span class="mission-progress-text">${mission.current} / ${mission.target}</span></div><div class="mission-reward"><span class="mission-reward-text">${formatMissionReward(mission.reward)}</span>${actionHtml}</div>`;
        missionsListEl.appendChild(item);
    });
    missionsListEl.querySelectorAll('.mission-claim-btn').forEach(btn => {
        safeClick(btn, () => {
            const res = claimMissionReward(btn.dataset.missionId, missions, addCoins, addXP, (type, meta) => addChest(type, meta));
            if (res.success) {
                const item = btn.closest('.mission-item');
                item.classList.add('just-completed', 'claimed'); item.classList.remove('completed');
                stats.missionsCompleted = (stats.missionsCompleted || 0) + 1; saveStats();
                setTimeout(() => { renderMissions(); updateMissionsBadge(); updateCoinUI(); }, 600);
                playSound('mission_complete'); triggerHaptic('success');
                showPopup(bonusText, 'МИССИЯ ВЫПОЛНЕНА!', 1500, 'gift');
                checkAchievements();
            }
        });
    });
    const mStats = getMissionsStats(missions);
    if (missionsStatsTextEl) missionsStatsTextEl.textContent = `Выполнено: ${mStats.completed}/${mStats.total}`;
    if (missionsAvailableTextEl) missionsAvailableTextEl.textContent = `Доступно наград: ${mStats.available}`;
    updateRerollMissionsBtn();
}

function updateMissionsBadge() {
    if (!missionsBadgeEl) return;
    syncBPSeason();
    const totalPending = getMissionsStats(missions).available + chests.length + (canSpinWheel() ? 1 : 0) + getBPClaimableCount(bpState);
    missionsBadgeEl.textContent = totalPending;
    missionsBadgeEl.classList.toggle('hidden', totalPending <= 0);
}

function startMissionsTimer() {
    if (missionsTimerInterval) clearInterval(missionsTimerInterval);
    function updateTimer() {
        if (!missionsTimerEl) return;
        const now = new Date(), tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1); tomorrow.setHours(0, 0, 0, 0);
        const diff = tomorrow - now;
        const h = String(Math.floor(diff / 3600000)).padStart(2, '0');
        const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
        const s = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
        missionsTimerEl.textContent = `Обновление через: ${h}:${m}:${s}`;
    }
    updateTimer();
    missionsTimerInterval = setInterval(updateTimer, 1000);
}

// ============ ПРЕСТИЖ, ТИТУЛЫ И СТАТИСТИКА ПРОФИЛЯ ============
function updatePrestigeUI() {
    const count = getPrestigeCount(), bonus = getPrestigeBonus(), progress = getPrestigeProgress(level), available = canPrestige(level);
    if (prestigeSectionEl) prestigeSectionEl.style.display = level >= PRESTIGE_CONFIG.REQUIRED_LEVEL || count > 0 ? 'flex' : 'none';
    if (prestigeProfileBadgeEl && prestigeCountBadgeEl) {
        prestigeProfileBadgeEl.style.display = count > 0 ? 'inline-flex' : 'none';
        prestigeCountBadgeEl.textContent = count;
    }
    if (prestigeCountDisplayEl) prestigeCountDisplayEl.textContent = count;
    if (prestigeBonusTextEl) {
        const chips = [];
        if (bonus.coinMult > 0) chips.push(`<span class="prestige-bonus-chip" title="Монеты">${icon('coin', 'ic-xs')} +${Math.round(bonus.coinMult * 100)}%</span>`);
        if (bonus.xpMult > 0) chips.push(`<span class="prestige-bonus-chip" title="Опыт">${icon('sparkles', 'ic-xs')} +${Math.round(bonus.xpMult * 100)}%</span>`);
        if (bonus.scoreMult > 0) chips.push(`<span class="prestige-bonus-chip" title="Очки">${icon('tower', 'ic-xs')} +${Math.round(bonus.scoreMult * 100)}%</span>`);
        if (bonus.allMult > 0) chips.push(`<span class="prestige-bonus-chip" title="Ко всему">${icon('star', 'ic-xs')} +${Math.round(bonus.allMult * 100)}%</span>`);
        prestigeBonusTextEl.innerHTML = chips.length ? chips.join('') : 'Бонусы: —';
    }
    if (prestigeProgressFillEl) prestigeProgressFillEl.style.width = `${progress}%`;
    if (prestigeProgressTextEl) {
        prestigeProgressTextEl.textContent = available ? 'ГОТОВ К ПРЕСТИЖУ!' : `${level} / ${PRESTIGE_CONFIG.REQUIRED_LEVEL} уровня`;
        prestigeProgressTextEl.style.color = available ? 'var(--gold)' : '';
    }
    if (prestigeActivateBtnEl) {
        prestigeActivateBtnEl.disabled = !available;
        prestigeActivateBtnEl.innerHTML = available
            ? `${icon('star', 'ic-sm')} АКТИВИРОВАТЬ ПРЕСТИЖ`
            : `${icon('lock', 'ic-sm')} ДОСТУПНО С ${PRESTIGE_CONFIG.REQUIRED_LEVEL} УРОВНЯ`;
    }
    const trophiesEl = $('prestige-trophies');
    if (trophiesEl) {
        const unlocked = getUnlockedPrestigeTrophies(count);
        trophiesEl.innerHTML = PRESTIGE_TROPHIES.map(trophy => {
            const active = unlocked.includes(trophy);
            return `<div class="prestige-trophy ${active ? 'unlocked' : ''}" title="${trophy.desc}">
                ${renderIcon(trophy.icon, 'ic-sm')}<span>${trophy.name}</span>
            </div>`;
        }).join('');
    }
    renderShopBuffs();
}

function getTitleContext() {
    return {
        stats,
        coins,
        level,
        unlockedSkins,
        prestigeCount: getPrestigeCount(),
    };
}

function renderProfileStats() {
    const ctx = getTitleContext();
    const equipped = getEquippedTitle(ctx);

    if (profileTitleBtn) {
        profileTitleBtn.className = `profile-title-badge rarity-${equipped.rarity || 'common'}`;
    }
    if (profileTitleIconEl) profileTitleIconEl.innerHTML = renderIcon(equipped.icon, 'ic-xs');
    if (profileTitleNameEl) profileTitleNameEl.textContent = equipped.name;

    const totalMeters = stats.totalBlocks || 0;
    if (statTotalHeightEl) statTotalHeightEl.textContent = formatTotalHeight(totalMeters);
    if (statHeightCompareEl) statHeightCompareEl.textContent = getCumulativeHeightComparison(totalMeters);
    if (statAccuracyEl) statAccuracyEl.textContent = `${computeAccuracy(stats)}%`;
    if (statMaxComboEl) statMaxComboEl.textContent = `x${stats.maxCombo || 0}`;
    if (statDuelsEl) statDuelsEl.textContent = `${stats.duelsWon || 0} / ${stats.duelsPlayed || 0}`;
    if (statGambleEl) statGambleEl.textContent = `${stats.gambleWins || 0} / ${stats.gamblePlayed || 0}`;
    if (statContractsEl) statContractsEl.textContent = String(stats.contractsWon || 0);
    if (statGamesEl) statGamesEl.textContent = String(stats.totalGames || 0);
    applyProfileFrame();
}

function renderTitlesModal() {
    if (!titlesListEl) return;
    const ctx = getTitleContext();
    const unlocked = getUnlockedTitles(ctx);
    const unlockedIds = new Set(unlocked.map(t => t.id));
    const equipped = getEquippedTitle(ctx);

    if (titlesProgressEl) titlesProgressEl.textContent = `${unlocked.length}/${TITLES.length}`;
    titlesListEl.innerHTML = '';

    TITLES.forEach(t => {
        const isUnlocked = unlockedIds.has(t.id);
        const isEquipped = equipped.id === t.id;
        const item = document.createElement('div');
        item.className = 'title-item' + (isEquipped ? ' equipped' : '') + (!isUnlocked ? ' locked' : '');
        const btnHtml = isEquipped
            ? '<button class="title-select-btn active" disabled>ВЫБРАН</button>'
            : isUnlocked
                ? `<button class="title-select-btn" data-title-id="${t.id}">НАДЕТЬ</button>`
                : `<button class="title-select-btn" disabled>${icon('lock', 'ic-xs')}</button>`;

        item.innerHTML = `
            <span class="title-item-icon">${renderIcon(t.icon, 'ic-sm')}</span>
            <div class="title-item-info">
                <span class="title-item-name">${t.name}</span>
                <span class="title-item-desc">${t.desc}</span>
            </div>
            ${btnHtml}
        `;
        titlesListEl.appendChild(item);
    });

    titlesListEl.querySelectorAll('button[data-title-id]').forEach(btn => {
        safeClick(btn, () => {
            setEquippedTitleId(btn.dataset.titleId);
            scheduleCloudSave();
            renderProfileStats();
            renderTitlesModal();
            triggerHaptic('light');
        });
    });
}

function showPrestigeConfirm() {
    if (!canPrestige(level)) return;
    const newCount = getPrestigeCount() + 1;
    if (prestigeCoinsPreviewEl) prestigeCoinsPreviewEl.textContent = `+${PRESTIGE_CONFIG.BASE_COINS_REWARD * newCount} монет`;
    if (prestigeChestsPreviewEl) prestigeChestsPreviewEl.textContent = `+${PRESTIGE_CONFIG.BASE_CHESTS_REWARD + Math.floor(newCount / 2)} престиж-сундуков`;
    if (prestigeBonusPreviewEl) prestigeBonusPreviewEl.textContent = `+${Math.round(PRESTIGE_CONFIG.BONUS_PER_PRESTIGE.coinMult * 100)}% монет · +${Math.round(PRESTIGE_CONFIG.BONUS_PER_PRESTIGE.xpMult * 100)}% XP · +${Math.round(PRESTIGE_CONFIG.BONUS_PER_PRESTIGE.scoreMult * 100)}% очк.`;
    showModal(prestigeConfirmScreen);
}

function activatePrestige() {
    const result = performPrestige();
    if (!result.success) return;
    addCoins(result.coinsReward);
    pendingPrestigeRewards = Array.from({ length: result.chestsReward }, () => rollPrestigeChestReward());
    resetProgressForPrestige();
    level = 1; xpTotal = 0; highScore = 0; bestHeight = 0; totalScoreAllTime = 0; recentScores = [];
    safeSetItem('towerBestHeight', '0');
    stats.maxScore = 0; stats.maxCombo = 0; stats.maxTimeScore = 0;
    stats.modeMax = {}; stats.modeGames = {};
    leaderboard = []; saveLeaderboard();
    saveLevelProgress(); saveStats(); saveTotalScore(); saveRecentScores(); flushCloudSave();
    updateLevelUI(); updatePrestigeUI(); renderProfileStats();
    if (highScoreEl) highScoreEl.innerText = `РЕКОРД: ${highScore}`;
    hideModal(prestigeConfirmScreen, { restoreMenu: false });
    playSound('prestige_activate'); triggerHaptic('success');
    flashTransition('rgba(255, 215, 0, 0.7)', 500);
    setTimeout(showPrestigeChestOpening, 800);
}

// Престиж-сундуки: звёздность соответствует уже выпавшей награде
function isPrestigeRewardRare(reward) {
    if (!reward) return false;
    if (reward.legendary || reward.rare) return true;
    if (reward.type === 'super_boost' || reward.type === 'mega_chest') return true;
    if (reward.type === 'prestige_skin' && (reward.tier || 1) >= 2) return true;
    return false;
}

function getPrestigeRewardStars(reward) {
    if (!reward) return 1;
    if (reward.legendary) return 4;
    if (reward.rare || reward.type === 'prestige_skin' || reward.type === 'permanent_buff' || reward.type === 'mega_chest' || reward.type === 'super_boost') return 3;
    if (reward.type === 'powerup') return 2;
    return 2;
}

function applyPrestigeChestReward(reward) {
    if (!reward) return;
    applyPrestigeReward(reward, {
        addCoins: (a) => addCoins(a),
        addPowerup: (pu, c) => { ownedPowerups[pu] = (ownedPowerups[pu] || 0) + c; savePowerups(); },
        addSkin: (id) => {
            if (!unlockedSkins.includes(id)) {
                unlockedSkins.push(id);
                safeSetItem(STORAGE_KEYS.SKINS, unlockedSkins);
                if (cosmeticsSave && Array.isArray(cosmeticsSave.ownedSkins) && !cosmeticsSave.ownedSkins.includes(id)) {
                    cosmeticsSave.ownedSkins.push(id);
                }
                scheduleCloudSave();
            }
        },
        addChest: (t, m) => addChest(t, m),
        addPermanentBuff: (effect, value) => {
            const bonus = getPrestigeBonus();
            if (effect === 'coin_boost') bonus.coinMult += value;
            else if (effect === 'xp_boost') bonus.xpMult += value;
            else if (effect === 'all_boost') bonus.allMult += value;
            setPrestigeBonus(bonus); scheduleCloudSave();
        },
    });
    updateCoinUI(); updatePrestigeUI(); checkAchievements();
}

// Престиж-сундуки открываются в том же окне и по той же механике, что и сундуки заданий
function showPrestigeChestOpening() {
    if (pendingPrestigeRewards.length === 0) {
        chestMode = 'normal';
        startScreen.style.display = 'flex';
        updateCoinUI();
        return;
    }
    chestMode = 'prestige';
    startScreen.style.display = 'none';
    showModal(chestScreen);
    prepareChestStage();
}

function handleLevelMilestones(oldLevel, newLevel) {
    checkNewMilestones(oldLevel, newLevel).forEach((mLvl, i) => {
        setTimeout(() => {
            const n = document.createElement('div');
            n.className = 'milestone-notification';
            n.innerHTML = `<div class="milestone-notification-icon">${icon('chest', 'ic-lg ic-gold')}</div><div class="milestone-notification-title">УРОВЕНЬ ${mLvl}!</div><div class="milestone-notification-desc">Получен редкий сундук</div>`;
            document.body.appendChild(n);
            requestAnimationFrame(() => n.classList.add('show'));
            setTimeout(() => { n.classList.remove('show'); setTimeout(() => n.remove(), 500); }, 2500);
            addChest('milestone', { level: mLvl, rare: true });
            playSound('chest'); triggerHaptic('success');
        }, i * 1500);
    });
}

// ============ СОБЫТИЯ ============
function initEvents() {
    if (!isEventsSystemActive()) return;
    currentEvent = getCurrentEvent();
    renderEventBanner();
    if (eventNotificationInterval) clearInterval(eventNotificationInterval);
    eventNotificationInterval = setInterval(() => {
        const nextEv = getCurrentEvent();
        if (nextEv?.id !== currentEvent?.id) currentEvent = nextEv;
        renderEventBanner();
    }, 5 * 60 * 1000);
}

function shadeEventColor(hex, percent) {
    const num = parseInt(hex.replace('#', ''), 16);
    const r = Math.max(0, Math.min(255, (num >> 16) + percent));
    const g = Math.max(0, Math.min(255, ((num >> 8) & 0x00FF) + percent));
    const b = Math.max(0, Math.min(255, (num & 0x0000FF) + percent));
    return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
}

function renderEventBanner() {
    if (!eventBannerEl) return;
    if (!currentEvent) { eventBannerEl.style.display = 'none'; return; }
    eventBannerEl.style.display = 'block';
    eventBannerEl.style.setProperty('--event-color', currentEvent.color);
    eventBannerEl.style.setProperty('--event-color-dark', shadeEventColor(currentEvent.color, -30));
    eventBannerEl.classList.toggle('holiday', Boolean(currentEvent.isHoliday));
    if (eventIconEl) eventIconEl.innerHTML = renderIcon(currentEvent.icon, 'ic-md');
    if (eventLabelEl) eventLabelEl.textContent = currentEvent.isHoliday ? 'ПРАЗДНИК' : 'СЕЗОН';
    if (eventNameEl) eventNameEl.textContent = currentEvent.name;
    if (eventDescEl) eventDescEl.textContent = currentEvent.description;
    const progress = getEventProgress(currentEvent), evStats = getEventStats(currentEvent);
    if (eventBadgeEl) { eventBadgeEl.textContent = `${evStats.claimed}/${evStats.total}`; eventBadgeEl.classList.toggle('holiday-badge', Boolean(currentEvent.isHoliday)); }
    if (eventProgressFillEl) eventProgressFillEl.style.width = `${progress.progress}%`;
    if (eventProgressTextEl) eventProgressTextEl.textContent = `День ${progress.currentDay}`;
}

function showEventDetails() {
    if (!currentEvent) return;
    if (eventModalIconEl) eventModalIconEl.innerHTML = renderIcon(currentEvent.icon, 'ic-xl');
    if (eventTitleEl) eventTitleEl.textContent = currentEvent.name;
    if (eventModalDescEl) eventModalDescEl.textContent = currentEvent.description;
    if (eventModalDatesEl) eventModalDatesEl.textContent = formatEventDate(currentEvent);
    renderEventRewardsTimeline();
    showModal(eventScreen);
}

function renderEventRewardsTimeline() {
    if (!eventRewardsTimelineEl || !currentEvent) return;
    eventRewardsTimelineEl.innerHTML = '';
    getAvailableRewards(currentEvent).forEach(reward => {
        const item = document.createElement('div');
        item.className = 'event-reward-item ' + (reward.isClaimed ? 'claimed' : reward.isAvailable ? 'available' : 'locked');
        const actionHtml = reward.isClaimed
            ? `<span class="event-claimed-badge">${icon('check', 'ic-xs')} Получено</span>`
            : reward.canClaim
                ? `<button class="event-claim-btn" data-reward-index="${reward.index}">ЗАБРАТЬ</button>`
                : `<span class="event-locked-badge">День ${reward.day}</span>`;
        const iconName = { coins: 'coin', powerup: 'zap', skin: 'palette', chest: 'chest' }[reward.type] || 'gift';
        item.innerHTML = `<div class="event-reward-day">${reward.day}</div><div class="event-reward-content"><span class="event-reward-text">${icon(iconName, 'ic-xs ic-gold')} ${reward.text}</span><span class="event-reward-sub">${reward.isAvailable ? 'Доступно' : `Откроется на день ${reward.day}`}</span></div><div class="event-reward-action">${actionHtml}</div>`;
        eventRewardsTimelineEl.appendChild(item);
    });
    eventRewardsTimelineEl.querySelectorAll('.event-claim-btn').forEach(btn => {
        safeClick(btn, () => {
            const res = claimEventReward(currentEvent.id, parseInt(btn.dataset.rewardIndex), {
                addCoins: (a) => addCoins(a),
                addPowerup: (pu, c) => { ownedPowerups[pu] = (ownedPowerups[pu] || 0) + c; savePowerups(); },
                addSkin: (id) => { if (!unlockedSkins.includes(id)) { unlockedSkins.push(id); safeSetItem(STORAGE_KEYS.SKINS, unlockedSkins); scheduleCloudSave(); } },
                addChest: (t, m) => addChest(t, m),
            });
            if (res.success) {
                stats.eventsRewards = (stats.eventsRewards || 0) + 1; saveStats();
                playSound('event_reward'); triggerHaptic('success');
                showPopup(bonusText, res.reward.text, 1500, 'gift');
                renderEventRewardsTimeline(); renderEventBanner(); updateCoinUI(); checkAchievements();
            }
        });
    });
}

// ============ МИНИ-ИГРЫ И ОБЛАКО ============
function stopActiveMinigame() { if (activeMinigame?.destroy) activeMinigame.destroy(); activeMinigame = null; }
function stopMinigamesCooldownTimer() { if (minigamesCooldownInterval) { clearInterval(minigamesCooldownInterval); minigamesCooldownInterval = null; } }

function renderMinigamesList() {
    if (!minigamesListEl || !minigamesStatusEl) return;
    stopActiveMinigame();
    minigameStageEl.style.display = 'none'; minigameStageEl.innerHTML = '';
    minigameResultEl.style.display = 'none'; minigamesListEl.style.display = 'flex';
    const status = canPlayMinigame(), playsLeft = getRemainingDailyPlays();
    minigamesStatusEl.classList.toggle('cooldown', !status.canPlay);
    minigamesStatusEl.textContent = status.canPlay ? `Доступно сегодня: ${playsLeft} / 10` : status.reason === 'cooldown' ? `Перезарядка: ${formatCooldown(getCooldownRemaining())} · Осталось: ${playsLeft}` : 'Дневной лимит мини-игр исчерпан. Возвращайся завтра';
    minigamesListEl.innerHTML = '';
    MINIGAMES.forEach(mg => {
        const card = document.createElement('div');
        card.className = 'minigame-card' + (status.canPlay ? '' : ' disabled');
        card.innerHTML = `<div class="minigame-card-icon" style="background:${mg.color}">${renderIcon(mg.icon, 'ic-md')}</div><div class="minigame-card-info"><span class="minigame-card-name">${mg.name}</span><span class="minigame-card-desc">${mg.desc}</span><span class="minigame-card-reward">до +${Math.round(mg.reward.coins * 1.5)} монет · +${Math.round(mg.reward.xp * 1.5)} XP</span></div><button class="minigame-play-btn" data-mg-id="${mg.id}" ${status.canPlay ? '' : 'disabled'}>ИГРАТЬ</button>`;
        minigamesListEl.appendChild(card);
    });
    minigamesListEl.querySelectorAll('.minigame-play-btn').forEach(btn => { if (!btn.disabled) safeClick(btn, () => startMinigame(btn.dataset.mgId)); });
}

function startMinigame(gameId) {
    const gameDef = MINIGAMES.find(m => m.id === gameId);
    if (!gameDef || !canPlayMinigame().canPlay) return;
    stopMinigamesCooldownTimer();
    minigamesListEl.style.display = 'none'; minigameResultEl.style.display = 'none'; minigameStageEl.style.display = 'flex';
    minigamesStatusEl.textContent = gameDef.name;
    activeMinigame = createMinigame(gameId, minigameStageEl, (result) => {
        activeMinigame = null; recordMinigamePlay();
        updateMissionProgress(missions, 'minigame_play', 1);
        const reward = calculateMinigameReward(gameDef, result);
        if (reward.coins > 0) addCoins(reward.coins);
        if (reward.xp > 0) addXP(reward.xp);
        if (result.success) { stats.minigamesWon = (stats.minigamesWon || 0) + 1; saveStats(); checkAchievements(); }
        playSound(result.success ? 'quest' : 'drop'); triggerHaptic(result.success ? 'success' : 'light');
        minigameStageEl.style.display = 'none'; minigameResultEl.style.display = 'flex';
        minigameResultEl.innerHTML = `<div class="minigame-result-title">${result.success ? 'Отлично!' : 'Неплохо!'}</div><div class="minigame-result-msg">${result.message}</div><div class="minigame-result-reward">+${reward.coins} монет · +${reward.xp} XP</div><button id="minigame-back-btn" class="btn-primary">К СПИСКУ ИГР</button>`;
        safeClick($('minigame-back-btn'), () => { renderMinigamesList(); startMinigamesCooldownTimer(); });
    });
}

function startMinigamesCooldownTimer() {
    stopMinigamesCooldownTimer();
    minigamesCooldownInterval = setInterval(() => {
        if (!minigamesScreen?.classList.contains('open') || activeMinigame) { stopMinigamesCooldownTimer(); return; }
        const st = canPlayMinigame();
        if (st.reason === 'cooldown') minigamesStatusEl.textContent = `Перезарядка: ${formatCooldown(getCooldownRemaining())} · Осталось: ${getRemainingDailyPlays()}`;
        else if (st.canPlay && minigamesListEl.style.display !== 'none') { renderMinigamesList(); stopMinigamesCooldownTimer(); }
    }, 1000);
}

function updateCloudStatusUI() {
    const statusEl = $('cloud-sync-status'), syncBtn = $('cloud-sync-btn');
    if (statusEl) statusEl.textContent = getCloudStatus();
    if (syncBtn) {
        const av = isCloudStorageAvailable();
        syncBtn.dataset.on = String(av); syncBtn.disabled = !av; syncBtn.textContent = av ? 'СИНХР.' : 'НЕТ';
    }
}

function reloadFromLocalAfterCloudMerge() {
    cosmeticsSave = null;
    coins = safeParseInt(safeGetItem(STORAGE_KEYS.COINS, '0'), 0);
    highScore = safeParseInt(safeGetItem(STORAGE_KEYS.HIGH_SCORE, '0'), 0);
    bestHeight = safeParseInt(safeGetItem('towerBestHeight', String(highScore)), highScore);
    level = safeParseInt(safeGetItem(STORAGE_KEYS.LEVEL, '1'), 1);
    xpTotal = safeParseInt(safeGetItem(STORAGE_KEYS.XP, '0'), 0);
    streak = safeParseInt(safeGetItem(STORAGE_KEYS.STREAK, '0'), 0);
    lastVisitDate = safeGetItem(STORAGE_KEYS.LAST_VISIT, '') || '';
    currentSkin = typeof safeGetItem(STORAGE_KEYS.SKIN, 'default') === 'string' ? safeGetItem(STORAGE_KEYS.SKIN, 'default') : 'default';
    if (!SKINS[currentSkin]) currentSkin = 'default';
    ({ currentPet, currentHitEffect } = readActiveLoadoutFromSave());
    syncCompanionDroneMesh();
    unlockedSkins = validateArray(safeGetItem(STORAGE_KEYS.SKINS, ['default']), ['default']);
    unlockedFeatures = validateObject(safeGetItem(STORAGE_KEYS.FEATURES, {}), {});
    settings = { ...DEFAULT_SETTINGS, ...validateObject(safeGetItem(STORAGE_KEYS.SETTINGS, null), DEFAULT_SETTINGS) };
    stats = { ...DEFAULT_STATS, ...validateObject(safeGetItem(STORAGE_KEYS.STATS, null), DEFAULT_STATS) };
    if (!stats.modeMax || typeof stats.modeMax !== 'object') stats.modeMax = {};
    if (!stats.modeGames || typeof stats.modeGames !== 'object') stats.modeGames = {};
    if (stats.duelsWon === undefined) stats.duelsWon = 0;
    if (stats.duelsPlayed === undefined) stats.duelsPlayed = 0;
    if (stats.totalBlocks === undefined) stats.totalBlocks = stats.totalPerfect || 0;
    if (stats.gambleWins === undefined) stats.gambleWins = 0;
    if (stats.gamblePlayed === undefined) stats.gamblePlayed = 0;
    if (stats.bombsDefused === undefined) stats.bombsDefused = 0;
    unlockedAchievements = validateArray(safeGetItem(STORAGE_KEYS.ACHIEVEMENTS, []), []);
    leaderboard = validateArray(safeGetItem(STORAGE_KEYS.LEADERBOARD, []), []);
    ownedPowerups = { ...DEFAULTS.POWERUPS, ...validateObject(safeGetItem(STORAGE_KEYS.POWERUPS, null), {}) };
    chests = validateArray(safeGetItem(STORAGE_KEYS.CHESTS, []), []);
    loadUpgrades();
    syncBPSeason();
    bpState = loadBPState(activeBPSeason.id);
    if (highScoreEl) highScoreEl.innerText = `РЕКОРД: ${highScore}`;
    applyGraphicsMode();
    updateCoinUI(); updateLevelUI(); updateStreakUI(); updateChestUI(); updateWheelUI(); updateBPBannerUI(); updateSettingsUI(); renderProfileStats();
    applyBackground(); applySkinEffect();
    if (currentMenuTab === 'shop') renderShop();
    if (currentMenuTab === 'tasks') renderMissions();
    if (gameState === GAME_STATES.MENU) buildMenuShowcase();
}

// ============ THREE.JS СЦЕНА ============
function makeBlock(w, h, d, color, type = BLOCK_TYPES.NORMAL) {
    const activeKey = getActiveSceneSkinKey();
    return createBlockMesh(w, h, d, color, type, {
        skin: activeKey,
        pattern: SKINS[activeKey]?.pattern || 'none',
        redTheme: Boolean(unlockedFeatures.redTheme),
        glowTexture,
    });
}

function initThree() {
    scene = new THREE.Scene();
    const initialBg = getBgColors()[0];
    scene.background = new THREE.Color(initialBg);
    scene.fog = new THREE.Fog(initialBg, 20, 50);

    const aspect = window.innerWidth / window.innerHeight;
    const d = safeGetAdaptiveD(aspect);
    camera = new THREE.OrthographicCamera(-d * aspect, d * aspect, d, -d, 1, 1000);
    camera.position.set(12, 12, 12);
    camera.lookAt(0, 0, 0);

    renderer = new THREE.WebGLRenderer({ antialias: !IS_MOBILE, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, IS_MOBILE ? 1.5 : 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.body.appendChild(renderer.domElement);

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x3b3355, 0.78);
    scene.add(hemiLight);
    const keyLight = new THREE.DirectionalLight(0xffffff, 0.85);
    keyLight.position.set(12, 26, 16);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0xd8e8ff, 0.35);
    rimLight.position.set(-14, 14, -10);
    scene.add(rimLight);
    sceneLights = { hemi: hemiLight, key: keyLight, rim: rimLight };

    landingShadow = new THREE.Mesh(
        PARTICLE_GEOS.wave,
        new THREE.MeshBasicMaterial({
            color: 0x000000,
            transparent: true,
            opacity: 0.22,
            depthWrite: false,
        })
    );
    landingShadow.rotation.x = -Math.PI / 2;
    landingShadow.visible = false;
    landingShadow.renderOrder = 2;
    scene.add(landingShadow);

    glowTexture = createGlowTexture();
    perfectWaveTexture = createPerfectWaveTexture();
    applyBackground();
    applySkinEffect();
}

function getBlockVisuals(type, stepIndex = blocks.length) {
    if (type !== BLOCK_TYPES.NORMAL && BLOCK_COLORS[type]) return { color: BLOCK_COLORS[type] };
    const activeKey = getActiveSceneSkinKey();
    const palette = SKINS[activeKey]?.colors || BASE_COLORS;
    return { color: palette[stepIndex % palette.length] };
}

function generateNextBlockData() {
    let type = BLOCK_TYPES.NORMAL;
    if (dailyModifiers.onlyType) type = dailyModifiers.onlyType;
    else if (!dailyModifiers.noSpecials && blocks.length >= 2) {
        const upg = activeDuel ? { luckMult: 0, secretLuckBonus: 0 } : getUpgradeBonuses();
        const luckMult = activeDuel ? 1 : (activePowerups.luck ? 2 : 1) * (1 + upg.luckMult);
        const r = runRng();
        const secretChance = 0.015 * (luckMult + (upg.secretLuckBonus || 0));
        const goldChance = dailyModifiers.noGolden ? 0 : 0.09 * luckMult;
        const bombChance = (dailyModifiers.noBombs || activePowerups.luck) ? 0 : 0.07;
        if (r < secretChance) type = [BLOCK_TYPES.RAINBOW, BLOCK_TYPES.DRAGON, BLOCK_TYPES.DIAMOND][Math.floor(runRng() * 3)];
        else if (r < secretChance + goldChance) type = BLOCK_TYPES.GOLDEN;
        else if (r < secretChance + goldChance + bombChance) type = BLOCK_TYPES.BOMB;
    }
    return { type, color: getBlockVisuals(type, blocks.length + 1).color };
}

function updateNextBlockPreview(type, color) {
    const preview = $('next-block-preview');
    if (!preview) return;
    preview.style.background = color;
    const map = { bomb: 'bomb', golden: 'crown', rainbow: 'sparkles', dragon: 'flame', diamond: 'gem' };
    preview.innerHTML = map[type] ? icon(map[type], 'ic-sm') : '';
}

function disposeRecordLine() {
    if (!recordLineGroup) return;
    recordLineGroup.traverse(obj => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) { if (obj.material.map) obj.material.map.dispose(); obj.material.dispose(); }
    });
    scene.remove(recordLineGroup);
    recordLineGroup = null;
}

function createRecordLine() {
    disposeRecordLine();
    recordLinePassed = false;
    const targetHeight = Math.max(bestHeight, 0);
    if (targetHeight < 3 || highScore <= 0) return;
    const group = new THREE.Group();
    group.position.set(0, targetHeight * BLOCK_HEIGHT + BLOCK_HEIGHT * 0.5, 0);
    const half = currentBaseSize * 0.5 + 0.7;
    const pts = [new THREE.Vector3(-half, 0, -half), new THREE.Vector3(half, 0, -half), new THREE.Vector3(half, 0, half), new THREE.Vector3(-half, 0, half)];
    const lineMat = new THREE.LineBasicMaterial({ color: 0xFFD700, transparent: true, opacity: 0.9 });
    group.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), lineMat));

    const canvas = document.createElement('canvas'); canvas.width = 256; canvas.height = 64;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'rgba(251, 191, 36, 0.95)'; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4;
    if (typeof ctx.roundRect === 'function') { ctx.beginPath(); ctx.roundRect(6, 8, 244, 48, 24); ctx.fill(); ctx.stroke(); }
    else { ctx.fillRect(6, 8, 244, 48); ctx.strokeRect(6, 8, 244, 48); }
    ctx.fillStyle = '#1C1917'; ctx.font = '900 22px Rubik, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`РЕКОРД: ${highScore}`, 128, 33);

    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true, depthTest: false }));
    sprite.position.set(half + 1.8, 0.45, -half * 0.4); sprite.scale.set(4.4, 1.1, 1);
    group.add(sprite);
    group.userData = { ringMat: lineMat, sprite };
    scene.add(group);
    recordLineGroup = group;
}

function disposeDuelLine() {
    if (!duelLineGroup) return;
    duelLineGroup.traverse(obj => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) { if (obj.material.map) obj.material.map.dispose(); obj.material.dispose(); }
    });
    scene.remove(duelLineGroup);
    duelLineGroup = null;
}

function createDuelLine() {
    disposeDuelLine();
    clearHitEffectParticles();
    duelLinePassed = false;
    if (!activeDuel) return;

    const duelTarget = getDuelTargetScore(activeDuel);
    if (duelTarget <= 0) return;
    const targetHeight = Math.max(1, duelTarget);
    const group = new THREE.Group();
    group.position.set(0, targetHeight * BLOCK_HEIGHT + BLOCK_HEIGHT * 0.5, 0);

    const half = currentBaseSize * 0.5 + 0.85;
    const pts = [
        new THREE.Vector3(-half, 0, -half), new THREE.Vector3(half, 0, -half),
        new THREE.Vector3(half, 0, half), new THREE.Vector3(-half, 0, half),
    ];
    const lineMat = new THREE.LineBasicMaterial({ color: 0xF43F5E, transparent: true, opacity: 0.95 });
    group.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), lineMat));

    const canvas = document.createElement('canvas');
    canvas.width = 300; canvas.height = 64;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'rgba(244, 63, 94, 0.95)';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4;
    if (typeof ctx.roundRect === 'function') { ctx.beginPath(); ctx.roundRect(6, 8, 288, 48, 24); ctx.fill(); ctx.stroke(); }
    else { ctx.fillRect(6, 8, 288, 48); ctx.strokeRect(6, 8, 288, 48); }
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 22px Rubik, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`VS ${activeDuel.challenger}: ${duelTarget} ОЧК.`, 150, 33);

    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true, depthTest: false }));
    sprite.position.set(-half - 1.9, 0.45, half * 0.4);
    sprite.scale.set(5.2, 1.1, 1);
    group.add(sprite);

    group.userData = { ringMat: lineMat, sprite };
    scene.add(group);
    duelLineGroup = group;
}

function updateDuelHUD() {
    if (!duelHudEl) return;
    if (!activeDuel || gameState !== GAME_STATES.PLAYING) {
        duelHudEl.style.display = 'none';
        return;
    }
    const duelTarget = getDuelTargetScore(activeDuel);
    duelHudEl.style.display = 'inline-flex';
    duelHudEl.classList.toggle('won', score > duelTarget);
    const label = score > duelTarget
        ? `${activeDuel.challenger} повержен (${score} > ${duelTarget} очк.)`
        : `vs ${activeDuel.challenger}: ${score} / ${duelTarget} очк.`;
    duelHudEl.innerHTML = `${icon('swords', 'ic-xs ic-danger')} ${label}`;
}

function showDuelInviteModal(duel) {
    if (!duel || !duelInviteScreen) return;
    const duelTarget = getDuelTargetScore(duel);
    pendingDuelInvite = { ...duel, targetScore: duelTarget };
    if (duelInviteTitleEl) duelInviteTitleEl.textContent = `${duel.challenger} бросил вызов`;
    if (duelInviteDescEl) duelInviteDescEl.textContent = `Набери больше ${duelTarget} очков на том же раскладе блоков.`;
    if (duelInviteModeEl) duelInviteModeEl.textContent = duel.modeLabel;
    if (duelInviteTargetEl) duelInviteTargetEl.textContent = `${duelTarget} очк.`;
    showModal(duelInviteScreen);
}

function acceptDuelInvite() {
    if (!pendingDuelInvite) return;
    activeDuel = { ...pendingDuelInvite, targetScore: getDuelTargetScore(pendingDuelInvite) };
    pendingDuelInvite = null;
    activePowerups = { ...DEFAULTS.ACTIVE_POWERUPS };
    activeContract = null;
    dailyChallengeActive = false;
    dailyModifiers = {};
    hideModal(duelInviteScreen, { restoreMenu: false });
    startGame(activeDuel.mode);
}

function disposeCompanionDrone() {
    if (!companionDroneGroup || !scene) return;
    companionDroneGroup.traverse(obj => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) obj.material.dispose();
    });
    scene.remove(companionDroneGroup);
    companionDroneGroup = null;
}

function syncCompanionDroneMesh() {
    disposeCompanionDrone();
    if (!scene || !currentPet || !PETS[currentPet]) return;
    const pet = PETS[currentPet];
    const evolutionLevel = getPetEvolutionLevel(currentPet);
    const hexColor = new THREE.Color(pet.color || '#38BDF8');
    // Эволюция дрона слегка меняет облик: свечение, размер и дополнительные детали корпуса
    const accentColor = new THREE.Color(pet.color || '#38BDF8').lerp(new THREE.Color('#FDE68A'), evolutionLevel === 3 ? 0.55 : evolutionLevel === 2 ? 0.3 : 0);

    const group = new THREE.Group();
    const glowMat = new THREE.MeshBasicMaterial({
        color: hexColor,
        transparent: true,
        opacity: 0.25 + (evolutionLevel - 1) * 0.08,
        depthWrite: false,
        depthTest: false,
    });
    const glowMesh = new THREE.Mesh(new THREE.SphereGeometry(1.55 + (evolutionLevel - 1) * 0.16, 18, 18), glowMat);
    glowMesh.renderOrder = 1000;
    group.add(glowMesh);

    const bodyMat = new THREE.MeshStandardMaterial({
        color: hexColor,
        emissive: hexColor,
        emissiveIntensity: 2.2 + (evolutionLevel - 1) * 0.35,
        roughness: 0.18,
        metalness: 0.55,
        depthTest: false,
        depthWrite: false,
    });
    const bodyMesh = new THREE.Mesh(new THREE.OctahedronGeometry(1.05 + (evolutionLevel - 1) * 0.05, 2), bodyMat);
    bodyMesh.renderOrder = 1001;
    group.add(bodyMesh);

    // Ур. 2+: внешняя гранёная оболочка-каркас
    if (evolutionLevel >= 2) {
        const shellMat = new THREE.MeshBasicMaterial({
            color: accentColor,
            wireframe: true,
            transparent: true,
            opacity: 0.55,
            depthTest: false,
            depthWrite: false,
        });
        const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(1.32, 0), shellMat);
        shell.renderOrder = 1001;
        group.add(shell);
    }

    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false, depthWrite: false });
    const eyeMesh = new THREE.Mesh(new THREE.SphereGeometry(0.24 + (evolutionLevel - 1) * 0.03, 12, 12), eyeMat);
    eyeMesh.position.set(0.55, 0.18, 0.55);
    eyeMesh.renderOrder = 1002;
    group.add(eyeMesh);

    // Ур. 2+: второй сенсор-глаз
    if (evolutionLevel >= 2) {
        const secondEye = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), new THREE.MeshBasicMaterial({ color: accentColor, depthTest: false, depthWrite: false }));
        secondEye.position.set(0.55, 0.18, -0.55);
        secondEye.renderOrder = 1002;
        group.add(secondEye);
    }

    const cockpitMat = new THREE.MeshBasicMaterial({
        color: 0xDFF7FF,
        transparent: true,
        opacity: 0.95,
        depthTest: false,
        depthWrite: false,
    });
    const cockpit = new THREE.Mesh(new THREE.SphereGeometry(0.52, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), cockpitMat);
    cockpit.position.set(0, 0.52, 0);
    cockpit.renderOrder = 1002;
    group.add(cockpit);

    const ringMat = new THREE.MeshBasicMaterial({
        color: hexColor,
        transparent: true,
        opacity: 0.95,
        side: THREE.DoubleSide,
        depthTest: false,
        depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.075, 10, 32), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.renderOrder = 1000;
    group.add(ring);

    // Ур. 2+: дополнительное наклонное кольцо-орбита
    if (evolutionLevel >= 2) {
        const ring2Mat = new THREE.MeshBasicMaterial({
            color: accentColor,
            transparent: true,
            opacity: 0.8,
            side: THREE.DoubleSide,
            depthTest: false,
            depthWrite: false,
        });
        const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.055, 8, 28), ring2Mat);
        ring2.rotation.x = Math.PI / 2.6;
        ring2.rotation.y = 0.6;
        ring2.renderOrder = 1000;
        group.add(ring2);
    }

    // Ур. 3: третье кольцо и «корона»-импульс вокруг антенны
    if (evolutionLevel >= 3) {
        const ring3Mat = new THREE.MeshBasicMaterial({
            color: 0xFDE68A,
            transparent: true,
            opacity: 0.7,
            side: THREE.DoubleSide,
            depthTest: false,
            depthWrite: false,
        });
        const ring3 = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.045, 8, 24), ring3Mat);
        ring3.rotation.x = Math.PI / 2.6;
        ring3.rotation.y = -0.7;
        ring3.renderOrder = 1000;
        group.add(ring3);
    }

    const antennaMat = new THREE.MeshBasicMaterial({ color: hexColor, depthTest: false, depthWrite: false });
    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.055, 1.05, 8), antennaMat);
    antenna.position.set(0, 1.18, 0);
    antenna.renderOrder = 1001;
    group.add(antenna);
    const antennaTip = new THREE.Mesh(new THREE.SphereGeometry(0.16 + (evolutionLevel - 1) * 0.04, 10, 10), evolutionLevel >= 3 ? new THREE.MeshBasicMaterial({ color: 0xFDE68A, depthTest: false, depthWrite: false }) : eyeMat);
    antennaTip.position.set(0, 1.72, 0);
    antennaTip.renderOrder = 1002;
    group.add(antennaTip);

    // Ур. 3: три мини-спутника на орбите
    if (evolutionLevel >= 3) {
        const orbMat = new THREE.MeshBasicMaterial({ color: 0xFDE68A, depthTest: false, depthWrite: false });
        for (let i = 0; i < 3; i++) {
            const angle = (Math.PI * 2 * i) / 3;
            const orb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), orbMat);
            orb.position.set(Math.cos(angle) * 1.3, 0.25, Math.sin(angle) * 1.3);
            orb.renderOrder = 1002;
            group.add(orb);
        }
    }

    group.traverse(obj => { obj.renderOrder = Math.max(obj.renderOrder || 0, 1000); });
    group.visible = false;
    scene.add(group);
    companionDroneGroup = group;
}

function updateCompanionDrone3D(timeSec) {
    if (!companionDroneGroup || !currentPet || !PETS[currentPet]) return;
    if (gameState !== GAME_STATES.PLAYING) {
        companionDroneGroup.visible = false;
        return;
    }
    companionDroneGroup.visible = true;
    const anchor = currentBlock?.position;
    const w = currentBlock?.userData?.w || BLOCK_SIZE;
    const d = currentBlock?.userData?.d || BLOCK_SIZE;
    const bobY = Math.sin(timeSec * 2.5) * 0.14;
    const orbitAngle = timeSec * 1.33;
    const radius = Math.max(2.8, Math.max(w, d) * 0.5 + 1.15);

    companionDroneGroup.position.set(
        (anchor?.x || 0) + Math.cos(orbitAngle) * radius,
        (anchor?.y ?? BLOCK_HEIGHT) + 2.8 + bobY,
        (anchor?.z || 0) + Math.sin(orbitAngle) * radius
    );
    companionDroneGroup.rotation.y += 0.042;
    const petEvolutionLevel = getPetEvolutionLevel(currentPet);
    companionDroneGroup.scale.setScalar(0.7 + (petEvolutionLevel - 1) * 0.035);
}

function spawn3DHitEffect(x, y, z, w, d, isPerfect) {
    if (!scene) return;
    const eff = HIT_EFFECTS[currentHitEffect] || HIT_EFFECTS.none;
    if (!eff || eff.id === 'none') return;

    const color = new THREE.Color(eff.color || '#FFFFFF');
    const count = lowPerfMode ? (isPerfect ? 6 : 3) : (isPerfect ? 14 : 7);
    const maxCount = lowPerfMode ? 24 : 48;

    for (let i = 0; i < count; i++) {
        if (hitEffectParticles.length >= maxCount) {
            const oldest = hitEffectParticles.shift();
            if (oldest) {
                if (oldest.material) oldest.material.dispose();
                scene.remove(oldest);
            }
        }
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.3;
        const speed = (isPerfect ? 0.14 : 0.085) + Math.random() * 0.09;
        const mat = new THREE.MeshBasicMaterial({
            color,
            transparent: true,
            opacity: 0.95,
            depthWrite: false,
        });
        const geo = eff.trailStyle === 'frost' ? PARTICLE_GEOS.confetti : PARTICLE_GEOS.bomb;
        const mesh = new THREE.Mesh(geo, mat);
        const scale = eff.trailStyle === 'ring' ? 0.35 : (0.22 + Math.random() * 0.16);
        mesh.scale.setScalar(scale);
        mesh.position.set(
            x + (Math.random() - 0.5) * Math.min(w, 1.5),
            y + BLOCK_HEIGHT * 0.35,
            z + (Math.random() - 0.5) * Math.min(d, 1.5)
        );
        mesh.userData = {
            vel: new THREE.Vector3(Math.cos(angle) * speed, 0.09 + Math.random() * 0.12, Math.sin(angle) * speed),
            life: 1.0,
            decay: isPerfect ? 0.032 : 0.045,
        };
        scene.add(mesh);
        hitEffectParticles.push(mesh);
    }
}

function clearHitEffectParticles() {
    hitEffectParticles.forEach(p => {
        if (p.material) p.material.dispose();
        scene.remove(p);
    });
    hitEffectParticles = [];
}

function clearScene() {
    blocks.forEach(m => disposeMesh(m, scene));
    debris.forEach(m => disposeMesh(m, scene));
    confetti.forEach(m => disposeMesh(m, scene));
    perfectWaves.forEach(w => { if (w.material) w.material.dispose(); scene.remove(w); });
    seamFlashes.forEach(f => { if (f.material) f.material.dispose(); scene.remove(f); });
    clearHitEffectParticles();
    disposeRecordLine();
    disposeDuelLine();
    try { disposeAtmosphereLayers(scene); } catch (e) {}
    try { disposeHeightProps(scene); } catch (e) {}
    try { disposePedestal(scene); } catch (e) {}
    if (landingShadow) landingShadow.visible = false;
    if (currentBlock) { disposeMesh(currentBlock, scene); currentBlock = null; }
    blocks = []; debris = []; confetti = []; perfectWaves = []; seamFlashes = [];
}

function buildMenuShowcase() {
    if (!scene || !camera) return;
    clearScene();
    resetDynamicLighting(sceneLights);

    const showcaseBg = '#11162B';
    targetBgColor.set(showcaseBg);
    scene.background.set(showcaseBg);
    if (scene.fog) {
        scene.fog.color.set(showcaseBg);
        scene.fog.near = 24;
        scene.fog.far = 64;
    }

    const activeKey = getActiveSceneSkinKey();
    const showcaseBase = BLOCK_SIZE * 0.92;
    const levels = 7;
    for (let i = 0; i < levels; i++) {
        const size = Math.max(1.8, showcaseBase - i * 0.22);
        const type = i === levels - 1 ? BLOCK_TYPES.GOLDEN : BLOCK_TYPES.NORMAL;
        const { color } = getBlockVisuals(type, i);
        const block = makeBlock(size, BLOCK_HEIGHT, size, color, type);
        block.position.set(0, i * BLOCK_HEIGHT, 0);
        Object.assign(block.userData, { w: size, d: size, color, blockType: type });
        scene.add(block);
        blocks.push(block);
    }

    try {
        initPedestal(scene, activeKey, SKINS[activeKey], showcaseBase, BLOCK_HEIGHT, lowPerfMode);
    } catch (e) {}

    camera.zoom = 0.92;
    camera.updateProjectionMatrix();
    startRenderLoop();
}

// ============ ВЕТЕР И ПОПАПЫ ============
function updateWindUI() {
    if (!windIndicatorEl || !windFillEl) return;
    if (gameMode !== GAME_MODES.STORM || gameState !== GAME_STATES.PLAYING) { windIndicatorEl.style.display = 'none'; return; }
    windIndicatorEl.style.display = 'flex';
    const pct = Math.min(100, Math.round((Math.abs(windStrength) / 0.085) * 100));
    windFillEl.style.width = `${pct}%`;
    const l = $('wind-left'), r = $('wind-right');
    if (l) l.classList.toggle('active', windDirection < 0 && windStrength > 0.005);
    if (r) r.classList.toggle('active', windDirection > 0 && windStrength > 0.005);
    windIndicatorEl.classList.toggle('wind-strong', pct >= 65);
}

function startWindSystem() {
    stopWindSystem();
    if (gameMode !== GAME_MODES.STORM) return;
    const windResist = activeDuel ? 0 : getUpgradeBonuses().windResist;
    windStrength = 0.02 * (1 - windResist);
    windDirection = runRng() < 0.5 ? -1 : 1;
    updateWindUI();
    windGustTimer = setInterval(() => {
        if (gameState !== GAME_STATES.PLAYING) return;
        windDirection = runRng() < 0.5 ? -1 : 1;
        const heightScale = Math.min(1, score / 45);
        windStrength = (0.02 + runRng() * (0.04 + heightScale * 0.025)) * (1 - windResist);
        if (windStrength > 0.055) playSound('gust');
        updateWindUI();
    }, 4500);
}

function stopWindSystem() {
    if (windGustTimer) { clearInterval(windGustTimer); windGustTimer = null; }
    windStrength = 0;
    setWindVolume(0);
    updateWindUI();
}

const popupTimers = new WeakMap();
function showPopup(el, text, duration = 900, iconName = null) {
    if (!el) return;
    if (iconName) el.innerHTML = `${renderIcon(iconName, 'ic-sm')} ${text}`;
    else el.innerText = text;
    el.classList.remove('show-popup');
    const prev = popupTimers.get(el);
    if (prev) clearTimeout(prev);
    requestAnimationFrame(() => {
        el.classList.add('show-popup');
        popupTimers.set(el, setTimeout(() => { el.classList.remove('show-popup'); popupTimers.delete(el); }, duration));
    });
}
function triggerScreenFlash(duration = 120) {
    if (!screenFlash) return;
    screenFlash.style.opacity = '0.55';
    setTimeout(() => { screenFlash.style.opacity = '0'; }, duration);
}

// ============ СТАРТ ИГРЫ И ХОД ============
function createBaseBlock() {
    const { color } = getBlockVisuals(BLOCK_TYPES.NORMAL, 0);
    const base = makeBlock(currentBaseSize, BLOCK_HEIGHT, currentBaseSize, color, BLOCK_TYPES.NORMAL);
    base.position.set(0, 0, 0);
    Object.assign(base.userData, { w: currentBaseSize, d: currentBaseSize, color, blockType: BLOCK_TYPES.NORMAL });
    scene.add(base); blocks.push(base);
    try { initPedestal(scene, currentSkin, SKINS[currentSkin], currentBaseSize, BLOCK_HEIGHT, lowPerfMode); } catch (e) {}
}

function spawnNewBlock(overrideSize = null) {
    const top = blocks[blocks.length - 1];
    movingAxis = blocks.length % 2 === 1 ? 'x' : 'z';
    let { type, color } = nextBlockData;
    nextBlockData = generateNextBlockData();
    updateNextBlockPreview(nextBlockData.type, nextBlockData.color);

    if (overrideSize && type === BLOCK_TYPES.BOMB) {
        type = BLOCK_TYPES.NORMAL;
        color = getBlockVisuals(BLOCK_TYPES.NORMAL).color;
    }

    const w = overrideSize ? overrideSize.w : top.userData.w;
    const d = overrideSize ? overrideSize.d : top.userData.d;

    const isReversed = gameMode === GAME_MODES.MIRROR ||
        (gameMode === MODE_ANTIGRAVITY && Math.floor((blocks.length - 1) / 15) % 2 === 1);
    direction = isReversed ? -1 : 1;

    let sx = top.position.x, sz = top.position.z;
    if (movingAxis === 'x') sx = -CFG.MOVE_RANGE * direction;
    else sz = -CFG.MOVE_RANGE * direction;

    currentBlock = makeBlock(w, BLOCK_HEIGHT, d, color, type);
    currentBlock.position.set(sx, top.position.y + BLOCK_HEIGHT, sz);
    Object.assign(currentBlock.userData, { w, d, moving: true, color, blockType: type, squash: 1 });
    scene.add(currentBlock);
}

function startGame(mode = gameMode) {
    clearGameOverTimers();
    if (secondChanceRaf) { cancelAnimationFrame(secondChanceRaf); secondChanceRaf = null; }
    if (timeAttackTimer) { clearInterval(timeAttackTimer); timeAttackTimer = null; }

    syncBPSeason();
    gameMode = mode;
    gameState = GAME_STATES.PLAYING;
    document.body.classList.add('in-game');
    document.body.classList.remove('fury-active');

    startScreen.style.display = 'none';
    hideModal(gameOverEl, { restoreMenu: false });
    hideModal(pauseScreen, { restoreMenu: false });
    hideModal(secondChanceOverlay, { restoreMenu: false });
    hideTowerHeightBanner();

    clearScene();
    resetDynamicLighting(sceneLights);
    if (bgStarsGroup) {
        scene.remove(bgStarsGroup);
        if (bgStarsGroup.geometry) bgStarsGroup.geometry.dispose();
        if (bgStarsGroup.material) bgStarsGroup.material.dispose();
        bgStarsGroup = null;
    }

    ({ currentPet, currentHitEffect } = readActiveLoadoutFromSave());
    syncCompanionDroneMesh();
    currentRunSeed = activeDuel ? activeDuel.seed : generateRunSeed();
    runRng = createSeededRng(currentRunSeed);
    if (activeDuel) {
        activePowerups = { ...DEFAULTS.ACTIVE_POWERUPS };
        activeContract = null;
    }

    score = 0; combo = 0; runPerfects = 0;
    runStartPerfects = 0; runStartBroken = false;
    runFury = 0; runRotations = 0; runGoalDone = false;
    sessionCoins = 0; sessionXP = 0;
    direction = 1; isFury = false; furyBlocksLeft = 0;
    secondChanceUsed = false; secondChanceActive = false;
    overviewActive = false; overviewSkipped = false;
    shakeIntensity = 0; cameraZoomPulse = 0; hitStopUntil = 0; currentBiomeIndex = 0;
    cameraAngle = Math.PI / 4; targetCameraAngle = Math.PI / 4;

    const upg = activeDuel
        ? { baseSizeMult: 0, extraTime: 0, luckMult: 0, perfectMult: 0, windResist: 0, comboScoreMult: 0 }
        : getUpgradeBonuses();

    let baseSize = dailyModifiers.baseSize || BLOCK_SIZE;
    if (activePowerups.foundation) baseSize *= 1.35;
    baseSize *= (1 + upg.baseSizeMult);
    currentBaseSize = baseSize;

    const skinMods = getSkinModifiers();
    let startSpeed = dailyModifiers.startSpeed || BASE_SPEED;
    if (gameMode === GAME_MODES.STORM) startSpeed *= 1.1;
    if (gameMode === GAME_MODES.MIRROR || gameMode === MODE_ANTIGRAVITY) startSpeed *= 1.12;
    if (dailyModifiers.speedMult) startSpeed *= dailyModifiers.speedMult;
    if (!activeDuel && skinMods.speedMult) startSpeed *= skinMods.speedMult;
    const smartDiff = activeDuel ? 1 : getSmartDifficultyMultiplier();
    currentSpeed = startSpeed * smartDiff;
    // Потолок скорости тоже подстраивается под игрока: слабым достается ниже, сильным — выше
    dynamicMaxSpeed = CFG.DEFAULT_MAX_SPEED * smartDiff;

    const bgColors = getBgColors();
    targetBgColor.set(bgColors[0]);
    if (scene) scene.background.set(bgColors[0]);
    if (scene?.fog) { scene.fog.color.set(bgColors[0]); scene.fog.near = 20; scene.fog.far = 50; }
    document.body.style.background = bgColors[0];
    syncTelegramTheme(bgColors[0]);

    camera.zoom = 1;
    camera.position.set(12, 12, 12);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();

    if (scoreEl) scoreEl.innerText = '0';
    if (highScoreEl) highScoreEl.innerText = `РЕКОРД: ${highScore}`;
    if (modeLabel) {
        if (activeDuel) modeLabel.innerHTML = `${icon('swords', 'ic-xs ic-danger')} ДУЭЛЬ · ${activeDuel.modeLabel.toUpperCase()}`;
        else if (dailyChallengeActive) modeLabel.innerHTML = `${icon('calendar', 'ic-xs ic-gold')} ${getDailyChallenge().name.toUpperCase()}`;
        else if (gameMode === MODE_ANTIGRAVITY) modeLabel.innerHTML = `${icon('orbit', 'ic-xs ic-accent')} АНТИГРАВИТАЦИЯ`;
        else modeLabel.innerText = (GAME_MODE_NAMES[gameMode] || 'КЛАССИКА');
    }
    updateCoinUI(); updateComboIndicator(); updateActivePowerupsUI(); updateContractHUD(); updateDuelHUD(); cacheCoinPopupAnchor();

    const timeLimit = dailyModifiers.timeLimit || (gameMode === GAME_MODES.TIME ? CFG.DEFAULT_TIME_LIMIT + upg.extraTime : 0);
    if (timeLimit > 0 && timerEl) {
        timeLeft = timeLimit; timerEl.style.display = 'inline-flex'; timerEl.innerHTML = `${icon('clock', 'ic-xs')} ${timeLeft}`;
        timeAttackTimer = setInterval(() => {
            if (gameState !== GAME_STATES.PLAYING) return;
            timeLeft--; timerEl.innerHTML = `${icon('clock', 'ic-xs')} ${timeLeft}`;
            if (timeLeft <= 0) { clearInterval(timeAttackTimer); timeAttackTimer = null; triggerGameOver(); }
        }, 1000);
    } else if (timerEl) timerEl.style.display = 'none';

    if (tutorialEl) tutorialEl.style.display = showTutorialHint ? 'block' : 'none';

    createBaseBlock();
    createRecordLine();
    createDuelLine();
    syncCompanionDroneMesh();
    try { initAtmosphereLayers(scene, BLOCK_HEIGHT, lowPerfMode); } catch (e) {}
    try { initHeightProps(scene, BLOCK_HEIGHT, lowPerfMode); } catch (e) {}
    nextBlockData = generateNextBlockData();
    spawnNewBlock();

    initAudio(); startMusic(CFG.MUSIC_BASE_TEMPO); startWindSystem(); startRenderLoop();

    stats.totalGames = (stats.totalGames || 0) + 1;
    stats.modeGames[gameMode] = (stats.modeGames[gameMode] || 0) + 1;
    saveStats();
    updateBPSeasonTasks(bpState, 'gamesPlayed', 1);
    updateQuest('games', 1);
    if (gameMode === GAME_MODES.TIME) updateQuest('time_game', 1);
    updateMissionProgress(missions, 'games', 1);
    updateTelegramBackButton();
}

function createDebris(diff, origSize, newSize, axis, top) {
    const dSize = origSize - newSize;
    if (dSize <= 0.01) return;
    const mesh = new THREE.Mesh(SHARED_UNIT_BOX_GEO, getDebrisMaterial(currentBlock.userData.color));
    mesh.scale.set(axis === 'x' ? dSize : currentBlock.userData.w, BLOCK_HEIGHT, axis === 'z' ? dSize : currentBlock.userData.d);
    const px = axis === 'x' ? (diff > 0 ? top.position.x + origSize / 2 + dSize / 2 : top.position.x - origSize / 2 - dSize / 2) : currentBlock.position.x;
    const pz = axis === 'z' ? (diff > 0 ? top.position.z + origSize / 2 + dSize / 2 : top.position.z - origSize / 2 - dSize / 2) : currentBlock.position.z;
    mesh.position.set(px, currentBlock.position.y, pz);
    mesh.userData = { sharedGeometry: true, sharedMaterial: true, vel: new THREE.Vector3(axis === 'x' ? (diff > 0 ? 0.15 : -0.15) : 0, 0.1, axis === 'z' ? (diff > 0 ? 0.15 : -0.15) : 0), rotSpeed: new THREE.Vector3((Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.3) };
    scene.add(mesh); debris.push(mesh);
    enforceParticleLimits(scene, debris, m => disposeMesh(m, scene), lowPerfMode ? 12 : PARTICLE_LIMITS.MAX_DEBRIS);
}

function spawnPerfectWave(x, y, z, w, d, color = '#FFFFFF') {
    if (lowPerfMode) return;
    const wave = new THREE.Mesh(PARTICLE_GEOS.wave, new THREE.MeshBasicMaterial({
        map: perfectWaveTexture,
        color: unlockedFeatures.goldenTrail ? '#FFD700' : color,
        transparent: true,
        opacity: 1,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
    }));
    wave.rotation.x = -Math.PI / 2;
    wave.position.set(x, y - BLOCK_HEIGHT * 0.45, z);
    wave.scale.set(w * 1.28, d * 1.28, 1);
    wave.userData = { age: 0, baseW: w * 1.28, baseD: d * 1.28 };
    scene.add(wave); perfectWaves.push(wave);
    if (sceneLights?.key) {
        sceneLights.key.intensity = Math.min(5.5, sceneLights.key.intensity + 1.25);
        setTimeout(() => { if (sceneLights?.key) sceneLights.key.intensity = Math.max(2.2, sceneLights.key.intensity - 1.25); }, 90);
    }
}

function spawnSeamFlash(x, y, z, w, d) {
    if (lowPerfMode) return;
    const mat = new THREE.MeshBasicMaterial({
        color: unlockedFeatures.goldenTrail ? 0xFFF59D : 0xFFFFFF,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
    });
    const flash = new THREE.Mesh(SHARED_UNIT_BOX_GEO, mat);
    flash.position.set(x, y - BLOCK_HEIGHT * 0.5, z);
    flash.scale.set(w + 0.08, 0.075, d + 0.08);
    flash.userData = { age: 0, baseW: w, baseD: d };
    scene.add(flash);
    seamFlashes.push(flash);
}

function updateLandingShadow() {
    if (!landingShadow) return;
    if (gameState !== GAME_STATES.PLAYING || !currentBlock?.userData.moving || blocks.length === 0) {
        landingShadow.visible = false;
        return;
    }
    const top = blocks[blocks.length - 1];
    const cw = currentBlock.userData.w, cd = currentBlock.userData.d;
    const tw = top.userData.w, td = top.userData.d;
    const minX = Math.max(currentBlock.position.x - cw * 0.5, top.position.x - tw * 0.5);
    const maxX = Math.min(currentBlock.position.x + cw * 0.5, top.position.x + tw * 0.5);
    const minZ = Math.max(currentBlock.position.z - cd * 0.5, top.position.z - td * 0.5);
    const maxZ = Math.min(currentBlock.position.z + cd * 0.5, top.position.z + td * 0.5);

    const ovW = maxX - minX;
    const ovD = maxZ - minZ;
    if (ovW > 0.02 && ovD > 0.02) {
        const overlapRatio = Math.min(1, (ovW * ovD) / Math.max(0.01, tw * td));
        landingShadow.visible = true;
        landingShadow.scale.set(ovW, ovD, 1);
        landingShadow.position.set(
            (minX + maxX) * 0.5,
            top.position.y + BLOCK_HEIGHT * 0.5 + 0.008,
            (minZ + maxZ) * 0.5
        );
        landingShadow.material.opacity = 0.16 + overlapRatio * 0.14;
    } else {
        landingShadow.visible = false;
    }
}

function spawnConfetti(count = 16, originPos = null) {
    if (lowPerfMode) count = Math.min(count, 6);
    const top = originPos || (blocks.length > 0 ? blocks[blocks.length - 1].position : new THREE.Vector3());
    for (let i = 0; i < count; i++) {
        const m = new THREE.Mesh(PARTICLE_GEOS.confetti, getParticleMaterial(CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)]));
        m.position.set(top.x + (Math.random() - 0.5) * 2.5, top.y + 0.5 + Math.random() * 1.5, top.z + (Math.random() - 0.5) * 2.5);
        m.userData = { sharedGeometry: true, sharedMaterial: true, vel: new THREE.Vector3((Math.random() - 0.5) * 0.28, 0.18 + Math.random() * 0.25, (Math.random() - 0.5) * 0.28), rot: new THREE.Vector3(Math.random() * 0.3, Math.random() * 0.3, Math.random() * 0.3), life: 1.0 };
        scene.add(m); confetti.push(m);
    }
    enforceParticleLimits(scene, confetti, m => disposeMesh(m, scene), lowPerfMode ? 24 : PARTICLE_LIMITS.MAX_CONFETTI);
}

function spawnBombParticles() {
    const pos = currentBlock ? currentBlock.position : new THREE.Vector3();
    const colors = ['#FF1744', '#FF9100', '#FFD600', '#212121'];
    for (let i = 0; i < (lowPerfMode ? 8 : 18); i++) {
        const m = new THREE.Mesh(PARTICLE_GEOS.bomb, getParticleMaterial(colors[i % 4]));
        m.position.copy(pos);
        m.userData = { sharedGeometry: true, sharedMaterial: true, vel: new THREE.Vector3((Math.random() - 0.5) * 0.4, 0.15 + Math.random() * 0.35, (Math.random() - 0.5) * 0.4), rot: new THREE.Vector3(Math.random() * 0.4, Math.random() * 0.4, Math.random() * 0.4), life: 0.9 };
        scene.add(m); confetti.push(m);
    }
    shakeIntensity = Math.max(shakeIntensity, 0.65); triggerScreenFlash(160);
    enforceParticleLimits(scene, confetti, m => disposeMesh(m, scene), lowPerfMode ? 24 : PARTICLE_LIMITS.MAX_CONFETTI);
}

function activateFury() {
    if (dailyModifiers.noFury) return;
    const upg = activeDuel ? { furyExtraBlocks: 0 } : getUpgradeBonuses();
    isFury = true; furyBlocksLeft = CFG.FURY_BLOCKS + (upg.furyExtraBlocks || 0);
    runFury++;
    document.body.classList.add('fury-active');
    showPopup(comboText, 'РЕЖИМ ЯРОСТИ! x2 ОЧКИ', 1400, 'flame');
    playSound('fury'); triggerHaptic('heavy'); triggerHitStop(45);
    stats.totalFury = (stats.totalFury || 0) + 1; saveStats();
    updateBPSeasonTasks(bpState, 'furyCount', 1);
    updateQuest('fury', 1); updateMissionProgress(missions, 'fury', 1); checkAchievements();
}

function triggerMilestone(points) {
    const bgColors = getBgColors(), newBiome = Math.floor(points / 10) % bgColors.length;
    stats.biomesReached = Math.max(stats.biomesReached || 0, newBiome + 1);
    saveStats();
    if (newBiome !== currentBiomeIndex) {
        updateMissionProgress(missions, 'biome_reach', 1);
        currentBiomeIndex = newBiome; targetBgColor.set(bgColors[newBiome]);
        document.body.style.background = bgColors[newBiome]; syncTelegramTheme(bgColors[newBiome]);
        if (newBiome >= 4 && !bgStarsGroup) createStars();
    }
    const biome = BIOME_DETAILS[newBiome] || BIOME_DETAILS[0];
    const cinematic = $('milestone-cinematic');
    if (cinematic) {
        cinematic.classList.remove('show');
        void cinematic.offsetWidth;
        const heightEl = cinematic.querySelector('.milestone-cinematic-height');
        const titleEl = cinematic.querySelector('.milestone-cinematic-title');
        const subtitleEl = cinematic.querySelector('.milestone-cinematic-subtitle');
        if (heightEl) heightEl.textContent = `${points}`;
        if (titleEl) titleEl.textContent = biome.name;
        if (subtitleEl) subtitleEl.textContent = biome.subtitle;
        cinematic.style.setProperty('--milestone-accent', biome.accent);
        cinematic.classList.add('show');
        setTimeout(() => cinematic.classList.remove('show'), 1500);
    }
    playSound('milestone'); spawnConfetti(14); triggerHaptic('success');
}

// ============ ВТОРОЙ ШАНС, HIT-STOP, ОДОМЕТР, РИСК И GAME OVER ============
function canOfferSecondChance() {
    if (activeDuel || secondChanceUsed || secondChanceActive || dailyChallengeActive) return false;
    if (coins < getSecondChanceCost()) return false;
    return score >= CFG.SECOND_CHANCE_MIN_SCORE || (highScore > 0 && score >= Math.max(5, highScore - CFG.SECOND_CHANCE_NEAR_RECORD));
}

function offerSecondChance() {
    secondChanceActive = true; gameState = GAME_STATES.PAUSED; document.body.classList.remove('in-game');
    if (timeAttackTimer) { clearInterval(timeAttackTimer); timeAttackTimer = null; }
    if (secondChanceSubEl) secondChanceSubEl.textContent = `Промах! Отличная башня (${score} очк.) — продолжить?`;
    if (secondChanceBuyBtn) secondChanceBuyBtn.innerHTML = `${icon('heart', 'ic-sm')} ПРОДОЛЖИТЬ (${getSecondChanceCost()} ${icon('coin', 'ic-xs')})`;
    showModal(secondChanceOverlay);
    secondChanceEndTime = performance.now() + CFG.SECOND_CHANCE_DURATION;
    function tick(now) {
        if (!secondChanceActive) return;
        const left = Math.max(0, secondChanceEndTime - now);
        if (secondChanceTimerFill) secondChanceTimerFill.style.transform = `scaleX(${left / CFG.SECOND_CHANCE_DURATION})`;
        if (left <= 0) { declineSecondChance(); return; }
        secondChanceRaf = requestAnimationFrame(tick);
    }
    secondChanceRaf = requestAnimationFrame(tick);
}

function acceptSecondChance() {
    const cost = getSecondChanceCost();
    if (!secondChanceActive || coins < cost) { declineSecondChance(); return; }
    secondChanceActive = false; secondChanceUsed = true;
    if (secondChanceRaf) { cancelAnimationFrame(secondChanceRaf); secondChanceRaf = null; }
    coins -= cost; safeSetItem(STORAGE_KEYS.COINS, coins); scheduleCloudSave(); updateCoinUI();
    if (currentBlock) { disposeMesh(currentBlock, scene); currentBlock = null; }
    hideModal(secondChanceOverlay, { restoreMenu: false });
    gameState = GAME_STATES.PLAYING; document.body.classList.add('in-game'); combo = 0; updateComboIndicator();
    const s = currentBaseSize * (0.4 + Math.random() * 0.1);
    spawnNewBlock({ w: s, d: s });
    if (gameMode === GAME_MODES.TIME && timeLeft > 0) {
        timeAttackTimer = setInterval(() => {
            if (gameState !== GAME_STATES.PLAYING) return;
            timeLeft--; if (timerEl) timerEl.innerHTML = `${icon('clock', 'ic-xs')} ${timeLeft}`;
            if (timeLeft <= 0) { clearInterval(timeAttackTimer); timeAttackTimer = null; triggerGameOver(); }
        }, 1000);
    }
    playSound('quest'); triggerHaptic('success'); showPopup(bonusText, 'ВТОРОЙ ШАНС!', 1200, 'heart'); updateTelegramBackButton();
}

function declineSecondChance() {
    if (!secondChanceActive) return;
    secondChanceActive = false; secondChanceUsed = true;
    if (secondChanceRaf) { cancelAnimationFrame(secondChanceRaf); secondChanceRaf = null; }
    hideModal(secondChanceOverlay, { restoreMenu: false });
    triggerGameOver();
}

function showTowerHeightBanner(meters) {
    if (!towerHeightBanner) return;
    if (towerHeightMetersEl) towerHeightMetersEl.textContent = `Высота: ${meters} м`;
    if (towerHeightCompareEl) towerHeightCompareEl.textContent = getHeightComparison(meters);
    towerHeightBanner.classList.add('show');
}
function hideTowerHeightBanner() { if (towerHeightBanner) towerHeightBanner.classList.remove('show'); }
function skipTowerOverview() {
    if (gameState !== GAME_STATES.GAMEOVER || !overviewActive || overviewSkipped || performance.now() < overviewSkipReadyAt) return;
    overviewSkipped = true; clearGameOverTimers(); hideTowerHeightBanner(); playLoseAnimation();
    gameOverTimers.push(setTimeout(() => openGameOverModal(), 120));
}
function playLoseAnimation() { if (currentBlock) currentBlock.userData.falling = true; shakeIntensity = Math.max(shakeIntensity, 0.55); }

function triggerHitStop(ms = 42) {
    hitStopUntil = Math.max(hitStopUntil, performance.now() + ms);
}

function animateOdometer(el, targetValue, { prefix = '', suffix = '', duration = 520, tickSound = false } = {}) {
    if (!el) return;
    const endVal = Math.max(0, Math.round(targetValue || 0));
    if (endVal === 0) {
        el.innerText = `${prefix}0${suffix}`;
        return;
    }
    const startTime = performance.now();
    let lastTick = 0;

    function step(now) {
        const t = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const cur = Math.round(endVal * eased);
        el.innerText = `${prefix}${cur}${suffix}`;

        if (tickSound && t < 1 && now - lastTick > 70) {
            lastTick = now;
            playSound('ui_click');
        }
        if (t < 1) {
            const id = requestAnimationFrame(step);
            odometerRafs.push(id);
        } else {
            el.innerText = `${prefix}${endVal}${suffix}`;
        }
    }
    const id = requestAnimationFrame(step);
    odometerRafs.push(id);
}

function openGameOverModal() {
    showModal(gameOverEl);
    if (!pendingGameOverStats) return;
    const { scoreVal, coinsVal, xpVal, contractNote } = pendingGameOverStats;
    animateOdometer(finalScoreVal, scoreVal, { duration: 540, tickSound: true });
    animateOdometer(gameCoinsEarnedEl, coinsVal, { prefix: '+', suffix: ` монет${contractNote}`, duration: 580 });
    animateOdometer(gameXPEarnedEl, xpVal, { prefix: '+', suffix: ' опыта', duration: 600 });
}

function setupGambleUI(pot, contractNote) {
    gamblePot = pot;
    gambleUsed = false;
    gambleContractNote = contractNote || '';
    if (!gambleBoxEl || !gambleBtn || !gambleResultEl) return;

    const minLoss = Math.floor(pot / 2);
    if (pot >= 40 && coins >= minLoss) {
        gambleBoxEl.style.display = 'flex';
        gambleBtn.disabled = false;
        gambleBtn.classList.remove('rolling');
        gambleBtn.innerHTML = `${icon('dice', 'ic-sm')} РИСКНУТЬ КУШЕМ (${pot} → x2 или ÷2)`;
        gambleResultEl.textContent = '';
        gambleResultEl.className = 'gamble-result';
    } else {
        gambleBoxEl.style.display = 'none';
    }
}

function handleGamble() {
    if (gambleUsed || gamblePot < 40 || !gambleBtn) return;
    gambleUsed = true;
    gambleBtn.disabled = true;
    gambleBtn.classList.add('rolling');
    gambleBtn.innerHTML = `${icon('dice', 'ic-sm')} БРОСАЕМ КОСТИ...`;
    if (gambleResultEl) {
        gambleResultEl.textContent = '';
        gambleResultEl.className = 'gamble-result';
    }
    playSound('ui_click');
    triggerHaptic('medium');

    const rollTimer = setTimeout(() => {
        gambleBtn.classList.remove('rolling');
        const winChance = 0.5 + (getUpgradeBonuses().gambleWinBonus || 0);
        const isWin = Math.random() < winChance;
        stats.gamblePlayed = (stats.gamblePlayed || 0) + 1;

        if (isWin) {
            stats.gambleWins = (stats.gambleWins || 0) + 1;
            const gambleBonusMult = 1 + (getUpgradeBonuses().gambleRewardMult || 0);
            const bonus = Math.round(gamblePot * gambleBonusMult);
            coins += bonus;
            sessionCoins += bonus;
            safeSetItem(STORAGE_KEYS.COINS, coins);
            scheduleCloudSave();
            updateCoinUI();
            updatePowerupReplayButton();
            if (gameCoinsEarnedEl) gameCoinsEarnedEl.innerText = `+${sessionCoins} монет${gambleContractNote}`;
            gambleBtn.innerHTML = `${icon('sparkles', 'ic-sm')} УДВОЕНО (+${bonus})`;
            if (gambleResultEl) {
                gambleResultEl.textContent = `Куш удвоен! Всего за забег: +${sessionCoins} монет`;
                gambleResultEl.className = 'gamble-result win';
            }
            playSound('victory');
            triggerHaptic('success');
            showCoinPopup(bonus);
        } else {
            const lost = Math.floor(gamblePot / 2);
            coins = Math.max(0, coins - lost);
            sessionCoins = Math.max(0, sessionCoins - lost);
            safeSetItem(STORAGE_KEYS.COINS, coins);
            scheduleCloudSave();
            updateCoinUI();
            updatePowerupReplayButton();
            if (gameCoinsEarnedEl) gameCoinsEarnedEl.innerText = `+${sessionCoins} монет${gambleContractNote}`;
            gambleBtn.textContent = `ПОЛОВИНА (-${lost})`;
            if (gambleResultEl) {
                gambleResultEl.textContent = `Не повезло. Осталось за забег: +${sessionCoins} монет`;
                gambleResultEl.className = 'gamble-result lose';
            }
            playSound('gameover');
            triggerHaptic('error');
        }
        saveStats();
        checkAchievements();
    }, 450);
    gameOverTimers.push(rollTimer);
}

function triggerGameOver() {
    if (gameState === GAME_STATES.GAMEOVER) return;
    if (dailyHeightDuelActive) {
        const won = score >= dailyHeightDuelTarget;
        updateMissionProgress(missions, 'daily_duel', 1);
        if (won) {
            addCoins(500, { raw: true });
            showPopup(bonusText, 'ДУЭЛЬ ДНЯ ПРОЙДЕНА! +500', 1800, 'trophy');
        } else {
            showPopup(bonusText, `Цель дуэли: ${dailyHeightDuelTarget}`, 1800, 'clock');
        }
        safeSetItem(`towerDailyHeightDuel_${new Date().toDateString()}`, won ? 'won' : 'played');
    }
    dailyHeightDuelActive = false;
    gameState = GAME_STATES.GAMEOVER;
    document.body.classList.remove('in-game', 'fury-active');
    stopMusic(); stopWindSystem();
    if (timeAttackTimer) { clearInterval(timeAttackTimer); timeAttackTimer = null; }
    playSound('gameover'); triggerHaptic('error');

    const isNewRecord = score > highScore;
    if (isNewRecord) {
        highScore = score; safeSetItem(STORAGE_KEYS.HIGH_SCORE, highScore);
        if (highScoreEl) highScoreEl.innerText = `РЕКОРД: ${highScore}`;
        if (victoryCrownEl) { victoryCrownEl.classList.remove('show'); requestAnimationFrame(() => victoryCrownEl.classList.add('show')); playSound('victory'); }
    }
    const builtMeters = Math.max(0, blocks.length - 1);
    if (builtMeters > bestHeight) { bestHeight = builtMeters; safeSetItem('towerBestHeight', String(bestHeight)); }
    if (score > (stats.maxScore || 0)) stats.maxScore = score;
    if (score > (stats.modeMax[gameMode] || 0)) stats.modeMax[gameMode] = score;
    if (gameMode === GAME_MODES.TIME && score > (stats.maxTimeScore || 0)) stats.maxTimeScore = score;
    saveStats(); totalScoreAllTime += score; saveTotalScore(); trackGameScore(score); addToLeaderboard(score, gameMode);

    updateBPSeasonTasks(bpState, 'scoreSum', score);
    updateBPBannerUI();
    addXP(Math.max(5, Math.round(score * 3 + combo * 2)));
    updateMissionProgress(missions, 'score', score, true);
    checkAchievements();

    let contractNote = '';
    if (activeContract) {
        contractNote = activeContract.completed
            ? ` · Контракт +${activeContract.finalReward}`
            : ` · Контракт провален`;
        activeContract = null;
        updateContractHUD();
    }

    if (activeDuel) {
        const duelTarget = getDuelTargetScore(activeDuel);
        const duelWon = score > duelTarget;
        const duelDraw = score === duelTarget;
        stats.duelsPlayed = (stats.duelsPlayed || 0) + 1;
        if (duelWon) stats.duelsWon = (stats.duelsWon || 0) + 1;
        if (duelWon) {
            updateBPSeasonTasks(bpState, 'duelsWon', 1);
            updateBPBannerUI();
            addCoins(75, { raw: true });
        } else if (duelDraw) {
            addCoins(25, { raw: true });
        }
        if (duelResultBoxEl) {
            duelResultBoxEl.style.display = 'block';
            if (duelWon) {
                duelResultBoxEl.className = 'duel-result-box win';
                if (duelResultTitleEl) duelResultTitleEl.textContent = 'ПОБЕДА В ДУЭЛИ! +75 монет';
                if (duelResultSubEl) duelResultSubEl.textContent = `Ты обошёл ${activeDuel.challenger} (${score} vs ${duelTarget} очк.)`;
            } else if (duelDraw) {
                duelResultBoxEl.className = 'duel-result-box draw';
                if (duelResultTitleEl) duelResultTitleEl.textContent = 'НИЧЬЯ! +25 монет';
                if (duelResultSubEl) duelResultSubEl.textContent = `Ровно ${score} очк., как у ${activeDuel.challenger}`;
            } else {
                const diff = duelTarget - score;
                duelResultBoxEl.className = 'duel-result-box lose';
                if (duelResultTitleEl) duelResultTitleEl.textContent = `${activeDuel.challenger} удержал победу`;
                if (duelResultSubEl) duelResultSubEl.textContent = `Не хватило ${diff} очк. — жми «Заново» для реванша`;
            }
        }
        saveStats();
        checkAchievements();
    } else if (duelResultBoxEl) {
        duelResultBoxEl.style.display = 'none';
    }
    updateDuelHUD();
    flushCloudSave();

    pendingGameOverStats = {
        scoreVal: score,
        coinsVal: sessionCoins,
        xpVal: sessionXP,
        contractNote,
    };
    if (finalScoreVal) finalScoreVal.innerText = '0';
    if (gameCoinsEarnedEl) gameCoinsEarnedEl.innerText = `+0 монет${contractNote}`;
    if (gameXPEarnedEl) gameXPEarnedEl.innerText = '+0 опыта';
    if (gameOverHeightEl) gameOverHeightEl.innerText = builtMeters > 0 ? `Высота: ${builtMeters} м · ${getHeightComparison(builtMeters)}` : '';
    const nrEl = $('new-record'); if (nrEl) nrEl.style.display = isNewRecord ? 'inline-flex' : 'none';
    setupGambleUI(sessionCoins, contractNote);

    dailyChallengeActive = false; dailyModifiers = {};
    updatePowerupReplayButton(); clearGameOverTimers();

    if (builtMeters >= 3) {
        if (scene?.fog) { scene.fog.near = 45; scene.fog.far = 160; }
        const d = safeGetAdaptiveD(window.innerWidth / window.innerHeight);
        const topY = blocks.length > 0 ? blocks[blocks.length - 1].position.y : 0;
        overviewTargetY = topY * 0.5;
        overviewTargetZoom = Math.max(0.24, Math.min(1, (d * 1.45) / Math.max(1, topY + 5)));
        overviewActive = true; overviewSkipped = false; overviewSkipReadyAt = performance.now() + 250;
        blocks.forEach(b => { b.visible = true; });
        showTowerHeightBanner(builtMeters);
        gameOverTimers.push(setTimeout(() => { hideTowerHeightBanner(); playLoseAnimation(); }, 1650));
        gameOverTimers.push(setTimeout(() => openGameOverModal(), 2050));
    } else {
        playLoseAnimation();
        gameOverTimers.push(setTimeout(() => openGameOverModal(), 450));
    }
    updateTelegramBackButton();
}

// ============ DROP BLOCK ============
// Восстановление ширины блока к базовому: вызывается на идеалах, чтобы умелый игрок мог «выправить» башню
function recoverBlockWidth(amount) {
    if (!currentBlock) return false;
    const curW = currentBlock.userData.w, curD = currentBlock.userData.d;
    if (curW >= currentBaseSize - 0.01 && curD >= currentBaseSize - 0.01) return false;
    const nw = Math.min(currentBaseSize, curW + amount);
    const nd = Math.min(currentBaseSize, curD + amount);
    if (nw <= curW && nd <= curD) return false;
    const pos = currentBlock.position.clone();
    const { color, blockType } = currentBlock.userData;
    disposeMesh(currentBlock, scene);
    const grown = makeBlock(nw, BLOCK_HEIGHT, nd, color, blockType);
    grown.position.copy(pos);
    Object.assign(grown.userData, { w: nw, d: nd, color, blockType, squash: 0 });
    scene.add(grown);
    currentBlock = grown;
    return true;
}

function dropBlock() {
    if (gameState !== GAME_STATES.PLAYING || !currentBlock || !currentBlock.userData.moving) return;
    if (showTutorialHint && !tutorialHasDropped) {
        tutorialHasDropped = true;
        if (tutorialEl) {
            tutorialEl.textContent = 'Теперь останови блок так, чтобы края совпали';
            tutorialEl.style.display = 'block';
        }
    }

    currentBlock.userData.moving = false;
    const top = blocks[blocks.length - 1];
    const bType = currentBlock.userData.blockType, prevColor = currentBlock.userData.color;
    const diffX = currentBlock.position.x - top.position.x, diffZ = currentBlock.position.z - top.position.z;
    const absDiffX = Math.abs(diffX), absDiffZ = Math.abs(diffZ);
    const maxDiff = movingAxis === 'x' ? absDiffX : absDiffZ;
    const sizeX = currentBlock.userData.w, sizeZ = currentBlock.userData.d;

    const missX = movingAxis === 'x' && absDiffX >= sizeX - 0.08;
    const missZ = movingAxis === 'z' && absDiffZ >= sizeZ - 0.08;
    const noCutActive = Boolean(dailyModifiers.noCut);

    const upg = activeDuel
        ? { perfectMult: 0, comboScoreMult: 0, bombDefuseChance: 0, furyScoreBonus: 0, goldenExtraCoins: 0, perfectCoinBonus: 0, scoreMult: 0, stormScoreBonus: 0, bombDefuseBonus: 0 }
        : getUpgradeBonuses();

    // Относительный порог идеала: на сузившемся блоке зона идеала сжимается пропорционально (с нижним порогом)
    let perfectThreshold = dailyModifiers.tightThreshold
        || Math.max(0.08, CFG.PERFECT_THRESHOLD * ((movingAxis === 'x' ? sizeX : sizeZ) / BLOCK_SIZE));
    if (activePowerups.focus) perfectThreshold = Math.min(Math.max(perfectThreshold * 3.5, 0.55), (movingAxis === 'x' ? sizeX : sizeZ) * 0.45);
    perfectThreshold *= (1 + upg.perfectMult);

    const isDiamondAuto = (bType === BLOCK_TYPES.DIAMOND && !missX && !missZ);
    if (missX || missZ) {
        currentBlock.userData.falling = true;
        if (canOfferSecondChance()) { offerSecondChance(); return; }
        triggerGameOver(); return;
    }
    if (noCutActive && !isDiamondAuto && maxDiff >= perfectThreshold) { currentBlock.userData.falling = true; triggerGameOver(); return; }

    const isPerfect = isDiamondAuto || maxDiff < perfectThreshold;
    // Tight-perfect: крайне точное попадание внутри зоны идеала — даёт бонус монет
    const isTightPerfect = isPerfect && !isDiamondAuto && maxDiff < CFG.TIGHT_THRESHOLD;
    const skinMods = getSkinModifiers(), prestigeBonus = getPrestigeBonus();
    let basePoints = 1;

    if (isPerfect) {
        if (showTutorialHint && tutorialHasDropped) {
            showTutorialHint = false;
            safeSetItem(STORAGE_KEYS.TUTORIAL_SHOWN, true);
            if (tutorialEl) {
                tutorialEl.textContent = 'Идеал! Повтори совпадение края за краем';
                tutorialEl.style.display = 'block';
            }
            setTimeout(() => { if (tutorialEl) tutorialEl.style.display = 'none'; }, 2200);
        }
        currentBlock.position.x = top.position.x; currentBlock.position.z = top.position.z; currentBlock.userData.squash = 0;
        runPerfects++;
        // «Дыхание»: каждые 10 идеалов подряд — лёгкий спад скорости как передышка (в дуэлях выключено)
        if (!activeDuel && runPerfects % 10 === 0) currentSpeed = Math.max(BASE_SPEED, currentSpeed - 0.015);
        addBPStars(bpState, BP_STARS_PER_PERFECT);
        updateBPSeasonTasks(bpState, 'perfects', 1);
        updateBPBannerUI();
        updateQuest('perfect_run', runPerfects, true);
        updateMissionProgress(missions, 'perfect_run', runPerfects, true);
        if (!runStartBroken) {
            runStartPerfects++;
            updateQuest('perfect_start', runStartPerfects, true);
            updateMissionProgress(missions, 'perfect_start', runStartPerfects, true);
        }

        if (!dailyModifiers.noCombo) {
            const oldCombo = combo; combo++;
            if (combo > (stats.maxCombo || 0)) stats.maxCombo = combo;
            updateBPSeasonTasks(bpState, 'maxCombo', combo, true);
            const upgrade = checkTierUpgrade(oldCombo, combo);
            if (upgrade) { playSound(upgrade.sound); showPopup(comboText, `${upgrade.name}! x${upgrade.mult}`, 1100, 'zap'); }
            if (combo >= 5) cameraZoomPulse = Math.min(0.055, 0.025 + (combo - 5) * 0.004);
        }
        if (combo > 0 && combo % 5 === 0) {
            // Крупное восстановление ширины на каждые 5 комбо + праздничный попап
            if (recoverBlockWidth(0.35)) {
                showPopup(bonusText, 'ШИРИНА +', 900, 'sparkles');
                updateQuest('width_grow', 1);
                updateMissionProgress(missions, 'width_grow', 1);
            }
        } else {
            // Тихое восстановление на обычных идеалах: умелый игрок постепенно выравнивает башню
            recoverBlockWidth(0.1);
        }
        if (combo === CFG.FURY_THRESHOLD && !isFury) activateFury();

        if (bType === BLOCK_TYPES.GOLDEN) { basePoints = 3; addCoins(5 + (upg.goldenExtraCoins || 0)); stats.totalGolden = (stats.totalGolden || 0) + 1; updateQuest('golden', 1); updateMissionProgress(missions, 'golden', 1); }
        else if (bType === BLOCK_TYPES.BOMB) { basePoints = 2; stats.totalBomb = (stats.totalBomb || 0) + 1; updateQuest('bomb', 1); updateMissionProgress(missions, 'bomb', 1); }
        else if (bType === BLOCK_TYPES.RAINBOW) { basePoints = 10; addCoins(15); playSound('secret'); stats.totalSecret = (stats.totalSecret || 0) + 1; updateQuest('secret', 1); updateMissionProgress(missions, 'secret', 1); }
        else if (bType === BLOCK_TYPES.DRAGON) { basePoints = 10; spawnConfetti(20); playSound('secret'); stats.totalSecret = (stats.totalSecret || 0) + 1; updateQuest('secret', 1); updateMissionProgress(missions, 'secret', 1); }
        else if (bType === BLOCK_TYPES.DIAMOND) { basePoints = 5; addCoins(8); playSound('secret'); stats.totalSecret = (stats.totalSecret || 0) + 1; updateQuest('secret', 1); updateMissionProgress(missions, 'secret', 1); }
        else addCoins(2);

        // Гильдия купцов: доплата за каждое идеальное попадание
        if ((upg.perfectCoinBonus || 0) > 0) addCoins(upg.perfectCoinBonus);

        // Бонус за крайне точный идеал (в пределах TIGHT_THRESHOLD)
        if (isTightPerfect) { addCoins(3); updateQuest('tight_perfect', 1); updateMissionProgress(missions, 'tight_perfect', 1); }

        if (gameMode === GAME_MODES.TIME && timerEl && !dailyHeightDuelActive) { timeLeft += 2; timerEl.innerHTML = `${icon('clock', 'ic-xs')} ${timeLeft}`; }
        if (gameMode === GAME_MODES.STORM) { windStrength = Math.max(0.01, windStrength * 0.72); updateWindUI(); }

        blocks.push(currentBlock);
        spawnPerfectWave(currentBlock.position.x, currentBlock.position.y, currentBlock.position.z, currentBlock.userData.w, currentBlock.userData.d, prevColor);
        spawn3DHitEffect(currentBlock.position.x, currentBlock.position.y, currentBlock.position.z, currentBlock.userData.w, currentBlock.userData.d, true);
        spawnSeamFlash(currentBlock.position.x, currentBlock.position.y, currentBlock.position.z, currentBlock.userData.w, currentBlock.userData.d);
        playSound('perfect', combo + (isTightPerfect ? 5 : 0)); triggerHaptic(isTightPerfect ? 'heavy' : 'medium');
        showPopup(perfectText, isTightPerfect ? `В ЯБЛОЧКО! x${combo}` : (combo > 1 ? `ИДЕАЛЬНО x${combo}` : 'ИДЕАЛЬНО!'), 750);
        stats.totalPerfect = (stats.totalPerfect || 0) + 1;
        updateQuest('perfect', 1); updateQuest('combo', combo, true);
        updateMissionProgress(missions, 'perfect', 1); updateMissionProgress(missions, 'combo', combo, true);
    } else {
        combo = 0;
        runStartBroken = true;
        if (isFury) { isFury = false; furyBlocksLeft = 0; document.body.classList.remove('fury-active'); }
        const newW = movingAxis === 'x' ? sizeX - absDiffX : sizeX;
        const newD = movingAxis === 'z' ? sizeZ - absDiffZ : sizeZ;
        if (newW < 0.08 || newD < 0.08) {
            currentBlock.userData.falling = true;
            if (canOfferSecondChance()) { offerSecondChance(); return; }
            triggerGameOver(); return;
        }
        createDebris(movingAxis === 'x' ? diffX : diffZ, movingAxis === 'x' ? sizeX : sizeZ, movingAxis === 'x' ? newW : newD, movingAxis, top);
        const newX = movingAxis === 'x' ? top.position.x + diffX / 2 : currentBlock.position.x;
        const newZ = movingAxis === 'z' ? top.position.z + diffZ / 2 : currentBlock.position.z;
        const posY = currentBlock.position.y;
        disposeMesh(currentBlock, scene);
        const nm = makeBlock(newW, BLOCK_HEIGHT, newD, prevColor, BLOCK_TYPES.NORMAL);
        nm.position.set(newX, posY, newZ); Object.assign(nm.userData, { w: newW, d: newD, color: prevColor, blockType: BLOCK_TYPES.NORMAL, squash: 0 });
        scene.add(nm); blocks.push(nm); currentBlock = nm;

        if (bType === BLOCK_TYPES.BOMB) {
            if ((upg.bombDefuseChance || 0) > 0 && Math.random() < upg.bombDefuseChance) {
                stats.bombsDefused = (stats.bombsDefused || 0) + 1;
                playSound('quest'); triggerHaptic('medium');
                const defuseReward = 2 + (upg.bombDefuseBonus || 0);
                showPopup(bonusText, `ОБЕЗВРЕЖЕНО! +${defuseReward}`, 1000, 'shield');
                addCoins(defuseReward);
            } else {
                basePoints = -1; playSound('bomb'); spawnBombParticles(); triggerHaptic('error'); triggerHitStop(50);
                showPopup(bonusText, 'ВЗРЫВ! -1', 900, 'bomb');
            }
        } else {
            playSound('drop'); triggerHaptic('light'); shakeIntensity = Math.max(shakeIntensity, 0.14); addCoins(1);
            // Сильный срез (за пределами SOFT_THRESHOLD) — более заметная тряска как отклик
            if (maxDiff >= CFG.SOFT_THRESHOLD) shakeIntensity = Math.max(shakeIntensity, 0.3);
        }
        spawn3DHitEffect(nm.position.x, nm.position.y, nm.position.z, newW, newD, false);
        updateQuest('cut', 1);
        updateMissionProgress(missions, 'cut', 1);
    }

    // Защищённый расчёт очков (без NaN)
    let pointsGain = basePoints;
    if (pointsGain > 0) {
        try {
            const comboRes = applyComboMultiplier(pointsGain, combo);
            if (typeof comboRes === 'number' && Number.isFinite(comboRes)) pointsGain = comboRes;
            else if (comboRes && typeof comboRes === 'object') {
                const val = comboRes.points ?? comboRes.score ?? comboRes.value ?? comboRes.result;
                if (Number.isFinite(val)) pointsGain = val;
                else if (Number.isFinite(comboRes.multiplier)) pointsGain *= comboRes.multiplier;
            } else {
                const tier = typeof getComboTier === 'function' ? getComboTier(combo) : null;
                if (tier && Number.isFinite(tier.multiplier)) pointsGain *= tier.multiplier;
            }
        } catch (e) {}
        if (combo >= 2 && Number.isFinite(upg.comboScoreMult) && upg.comboScoreMult > 0) pointsGain *= (1 + upg.comboScoreMult);
        if (isFury) pointsGain *= (2 + (upg.furyScoreBonus || 0));
        if (!activeDuel && Number.isFinite(upg.scoreMult) && upg.scoreMult > 0) pointsGain *= (1 + upg.scoreMult);
        if (!activeDuel && gameMode === GAME_MODES.STORM && Number.isFinite(upg.stormScoreBonus) && upg.stormScoreBonus > 0) pointsGain *= (1 + upg.stormScoreBonus);
        if (Number.isFinite(dailyModifiers.scoreMult)) pointsGain *= dailyModifiers.scoreMult;
        if (!activeDuel && Number.isFinite(skinMods.scoreMult)) pointsGain *= skinMods.scoreMult;
        if (!activeDuel && Number.isFinite(prestigeBonus?.scoreMult) && prestigeBonus.scoreMult > 0) pointsGain *= (1 + prestigeBonus.scoreMult);
        if (!activeDuel && Number.isFinite(prestigeBonus?.allMult) && prestigeBonus.allMult > 0) pointsGain *= (1 + prestigeBonus.allMult);
        pointsGain = Number.isFinite(pointsGain) ? Math.max(1, Math.round(pointsGain)) : Math.max(1, Math.round(basePoints));
    }

    stats.totalBlocks = (stats.totalBlocks || 0) + 1;
    const prevScore = Number.isFinite(score) ? score : 0;
    score = Math.max(0, prevScore + (Number.isFinite(pointsGain) ? pointsGain : 0));
    if (scoreEl) { scoreEl.innerText = score; scoreEl.classList.remove('score-pop'); requestAnimationFrame(() => scoreEl.classList.add('score-pop')); }

    updateQuest('score_run', score, true);
    if (!Object.values(activePowerups).some(Boolean)) {
        updateQuest('clean_score', score, true);
        updateMissionProgress(missions, 'clean_score', score, true);
    }
    if (gameMode === GAME_MODES.STORM) { updateQuest('storm_score', score, true); updateMissionProgress(missions, 'storm_score', score, true); }
    else if (gameMode === GAME_MODES.TIME) { updateMissionProgress(missions, 'time_score', score, true); }
    else if (gameMode === GAME_MODES.MIRROR) { updateQuest('mirror_score', score, true); updateMissionProgress(missions, 'mirror_score', score, true); }
    else if (gameMode === MODE_ANTIGRAVITY) { updateMissionProgress(missions, 'antigrav_score', score, true); }

    const floors = blocks.length - 1;
    if (gameMode === MODE_ANTIGRAVITY && floors > 0 && floors % 15 === 0) {
        targetCameraAngle += Math.PI / 2;
        runRotations++;
        showPopup(bonusText, 'ПОВОРОТ КАМЕРЫ 90°', 1200, 'orbit');
        playSound('gust');
        triggerHaptic('medium');
        updateQuest('antigrav_rot', 1);
        updateMissionProgress(missions, 'antigrav_rot', 1);
    }

    // Цель-победа мини-режима: при достижении — гарантированная награда и праздничный отклик
    const modeGoal = MODE_GOALS[gameMode];
    if (modeGoal && !runGoalDone) {
        let goalValue = 0;
        if (modeGoal.metric === 'score') goalValue = score;
        else if (modeGoal.metric === 'perfects') goalValue = runPerfects;
        else if (modeGoal.metric === 'floors') goalValue = floors;
        if (goalValue >= modeGoal.target) {
            runGoalDone = true;
            addCoins(modeGoal.reward, { raw: true });
            playSound('victory'); triggerHaptic('success');
            spawnConfetti(26);
            showPopup(milestoneText, `ЦЕЛЬ ВЫПОЛНЕНА: ${modeGoal.label}! +${modeGoal.reward}`, 1800, modeGoal.icon);
            updateMissionProgress(missions, 'mode_goal', 1);
            checkAchievements();
        }
    }

    if (activeContract) {
        const cRes = updateContractTracker(activeContract, {
            score,
            combo,
            runPerfects,
            floors,
            runStartPerfects,
            runFury,
            rotations: runRotations,
        });
        if (cRes.justCompleted) {
            addCoins(cRes.reward, { raw: true });
            stats.contractsWon = (stats.contractsWon || 0) + 1;
            saveStats();
            updateBPSeasonTasks(bpState, 'duelsWon', 1);
            updateBPBannerUI();
            playSound('victory'); triggerHaptic('success');
            showPopup(milestoneText, `КОНТРАКТ +${cRes.reward}`, 1700, 'scroll');
            updateQuest('contract_win', 1);
            updateMissionProgress(missions, 'contract_win', 1);
            // Контракт дня выполняется один раз в сутки
            if (activeContract.contract.daily) {
                dailyContractState = { date: new Date().toDateString(), completedId: activeContract.contract.id };
                safeSetItem(STORAGE_KEYS.DAILY_CONTRACT, dailyContractState);
            }
            checkAchievements();
        }
        updateContractHUD();
    }

    if (!recordLinePassed && recordLineGroup && (score > highScore || floors > bestHeight)) {
        recordLinePassed = true;
        if (recordLineGroup.userData?.ringMat) { recordLineGroup.userData.ringMat.color.setHex(0x10B981); recordLineGroup.userData.ringMat.opacity = 0.45; }
        playSound('record_break'); spawnConfetti(28, recordLineGroup.position); showPopup(milestoneText, 'РЕКОРД ПОБИТ!', 1500, 'crown'); triggerHaptic('success'); triggerHitStop(45);
    }

    if (activeDuel) {
        const duelTarget = getDuelTargetScore(activeDuel);
        updateDuelHUD();
        if (!duelLinePassed && score > duelTarget) {
            duelLinePassed = true;
            if (duelLineGroup?.userData?.ringMat) {
                duelLineGroup.userData.ringMat.color.setHex(0x10B981);
                duelLineGroup.userData.ringMat.opacity = 0.5;
            }
            playSound('record_break');
            spawnConfetti(28, duelLineGroup ? duelLineGroup.position : null);
            showPopup(milestoneText, `${activeDuel.challenger} ПОВЕРЖЕН!`, 1600, 'swords');
            triggerHaptic('success');
            triggerHitStop(45);
        }
    }

    if (isFury) { furyBlocksLeft--; if (furyBlocksLeft <= 0) { isFury = false; document.body.classList.remove('fury-active'); if (!activeDuel) currentSpeed = Math.max(BASE_SPEED, currentSpeed * 0.94); } }
    if (Math.floor(score / 10) > Math.floor(prevScore / 10) && score >= 10) triggerMilestone(Math.floor(score / 10) * 10);

    updateComboIndicator();
    updateQuest('stack', floors, true);
    updateMissionProgress(missions, 'blocks', 1);
    if (blocks.length > 32) blocks[blocks.length - 33].visible = false;

    const accel = CFG.SPEED_INCREMENT * (dailyModifiers.accelMult || 1);
    currentSpeed = Math.min(dynamicMaxSpeed, currentSpeed + accel);
    setMusicTempo(Math.min(155, CFG.MUSIC_BASE_TEMPO + score * 0.45));

    spawnNewBlock();
}

// ============ НАВИГАЦИЯ, КАМЕРА И ЦИКЛ ============
function togglePause() {
    if (gameState === GAME_STATES.PLAYING) { saveStats(); gameState = GAME_STATES.PAUSED; document.body.classList.remove('in-game'); stopMusic(); showModal(pauseScreen); }
    else if (gameState === GAME_STATES.PAUSED && pauseScreen.classList.contains('open')) {
        hideModal(pauseScreen, { restoreMenu: false }); gameState = GAME_STATES.PLAYING; document.body.classList.add('in-game');
        clock.getDelta(); startMusic(CFG.MUSIC_BASE_TEMPO); updateTelegramBackButton();
    }
}

function goToMenu() {
    clearGameOverTimers();
    // Сохраняем счётчики статистики, даже если игрок вышел из забега через паузу
    saveStats();
    if (secondChanceRaf) { cancelAnimationFrame(secondChanceRaf); secondChanceRaf = null; }
    if (timeAttackTimer) { clearInterval(timeAttackTimer); timeAttackTimer = null; }
    gameState = GAME_STATES.MENU; secondChanceActive = false; overviewActive = false; overviewSkipped = false; cameraZoomPulse = 0; hitStopUntil = 0; activeContract = null; activeDuel = null;
    document.body.classList.remove('in-game', 'fury-active');
    stopMusic(); stopWindSystem(); hideTowerHeightBanner(); updateContractHUD(); updateDuelHUD();
    dailyChallengeActive = false; dailyModifiers = {};
    document.querySelectorAll('.screen.modal.open').forEach(m => { m.classList.remove('open'); updateAriaAttributes(m, false); });
    clearScene(); clearVisualCaches();
    if (bgStarsGroup) {
        scene.remove(bgStarsGroup);
        if (bgStarsGroup.geometry) bgStarsGroup.geometry.dispose();
        if (bgStarsGroup.material) bgStarsGroup.material.dispose();
        bgStarsGroup = null;
    }
    document.body.style.background = DARK_THEME_HEX;
    syncTelegramTheme(DARK_THEME_HEX);
    startScreen.style.display = 'flex';
    buildMenuShowcase();
    updateCoinUI(); updateLevelUI(); updateChestUI(); updateWheelUI(); updateBPBannerUI(); updateMissionsBadge(); renderDailyChallenge(); renderProfileStats();
    if (currentMenuTab === 'shop') renderShop();
    if (currentMenuTab === 'tasks') renderMissions();
    updateTelegramBackButton();
}

function updateCamera(dt = 1) {
    if (!camera) return;

    if (gameState === GAME_STATES.MENU) {
        cameraAngle += 0.0045 * dt;
        targetCameraAngle = cameraAngle;
        const camX = Math.cos(cameraAngle) * CAMERA_RADIUS;
        const camZ = Math.sin(cameraAngle) * CAMERA_RADIUS;
        camera.position.set(camX, 11.2, camZ);
        camera.lookAt(0, 2.0, 0);
        return;
    }

    cameraAngle += (targetCameraAngle - cameraAngle) * Math.min(1, 0.06 * dt);
    const camX = Math.cos(cameraAngle) * CAMERA_RADIUS;
    const camZ = Math.sin(cameraAngle) * CAMERA_RADIUS;

    if (overviewActive) {
        camera.position.set(camX, camera.position.y + ((overviewTargetY + 12) - camera.position.y) * Math.min(1, 0.08 * dt), camZ);
        camera.zoom += (overviewTargetZoom - camera.zoom) * Math.min(1, 0.08 * dt);
        camera.lookAt(0, overviewTargetY, 0);
        camera.updateProjectionMatrix();
        return;
    }

    const targetY = blocks.length > 0 ? blocks[blocks.length - 1].position.y : 0;
    const speedRatio = Math.max(0, Math.min(1, (currentSpeed - BASE_SPEED) / Math.max(0.01, dynamicMaxSpeed - BASE_SPEED)));
    const heightRatio = Math.min(1, Math.max(0, blocks.length - 1) / 80);
    const adaptiveLift = speedRatio * 2.2 + heightRatio * 2.8;

    camera.position.y += ((targetY + 12 + adaptiveLift) - camera.position.y) * Math.min(1, 0.1 * dt);
    if (shakeIntensity > 0.01) {
        camera.position.x = camX + (Math.random() - 0.5) * shakeIntensity;
        camera.position.z = camZ + (Math.random() - 0.5) * shakeIntensity;
        shakeIntensity *= Math.pow(0.85, dt);
    } else {
        camera.position.x = camX; camera.position.z = camZ; shakeIntensity = 0;
    }
    camera.lookAt(0, targetY, 0);

    if (cameraZoomPulse > 0.0005 || Math.abs(camera.zoom - 1) > 0.0005) {
        cameraZoomPulse *= Math.pow(0.84, dt);
        if (cameraZoomPulse < 0.0005) cameraZoomPulse = 0;
        camera.zoom += ((1 + cameraZoomPulse) - camera.zoom) * Math.min(1, 0.28 * dt);
        camera.updateProjectionMatrix();
    }
}

function startRenderLoop() { if (rafId !== null) return; clock.getDelta(); rafId = requestAnimationFrame(animate); }
function stopRenderLoop() { if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; } }

function animate() {
    if (document.hidden) { rafId = null; return; }
    rafId = requestAnimationFrame(animate);
    try {
        const rawDelta = clock.getDelta(), dt = Math.min(rawDelta * 60, 2.5), now = performance.now();

        if (now < hitStopUntil) {
            updateCamera(0.35);
            renderer.render(scene, camera);
            return;
        }

        try {
            updateFpsCounter();
            if (!settings.lowPerf && now - lastPerfCheck > 2000) {
                lastPerfCheck = now;
                const fps = getCurrentFps();
                if (fps > 0 && fps < 34) {
                    if (++lowFpsStrikes >= 2 && !lowPerfMode) {
                        lowPerfMode = true;
                        try { removeEnvironmentParticles(scene); } catch (e) {}
                        try { disposeAtmosphereLayers(scene); } catch (e) {}
                        try { disposeHeightProps(scene); } catch (e) {}
                        renderer.setPixelRatio(1);
                    }
                } else lowFpsStrikes = 0;
            }
        } catch (e) {}

        if (scene?.background) scene.background.lerp(targetBgColor, Math.min(1, 0.03 * dt));
        if (scene?.fog) scene.fog.color.copy(scene.background);
        updateAnimatedMaterials(dt, now, lowPerfMode);
        updatePedestal(rawDelta, now);
        if (gameState !== GAME_STATES.MENU) {
            updateDynamicLighting(sceneLights, Math.max(0, blocks.length - 1), gameMode, dt, now);
        }

        if (gameState === GAME_STATES.PLAYING && currentBlock?.userData.moving) {
            let speed = currentSpeed;
            if (isFury) speed *= 0.6;
            const step = speed * direction * dt + (gameMode === GAME_MODES.STORM ? windStrength * windDirection * dt : 0);
            if (movingAxis === 'x') {
                currentBlock.position.x += step;
                if (currentBlock.position.x > CFG.MOVE_RANGE) { currentBlock.position.x = CFG.MOVE_RANGE; direction = -1; }
                else if (currentBlock.position.x < -CFG.MOVE_RANGE) { currentBlock.position.x = -CFG.MOVE_RANGE; direction = 1; }
            } else {
                currentBlock.position.z += step;
                if (currentBlock.position.z > CFG.MOVE_RANGE) { currentBlock.position.z = CFG.MOVE_RANGE; direction = -1; }
                else if (currentBlock.position.z < -CFG.MOVE_RANGE) { currentBlock.position.z = -CFG.MOVE_RANGE; direction = 1; }
            }
        }

        if (currentBlock?.userData.falling) { currentBlock.position.y -= 0.32 * dt; currentBlock.rotation.x += 0.06 * dt; currentBlock.rotation.z += 0.04 * dt; }

        for (let i = Math.max(0, blocks.length - 5); i < blocks.length; i++) {
            const b = blocks[i];
            if (b.userData.squash !== undefined && b.userData.squash < 1) {
                b.userData.squash = Math.min(1, b.userData.squash + 0.1 * dt);
                const sy = 1 - Math.sin(b.userData.squash * Math.PI) * 0.3, sxz = 1 + Math.sin(b.userData.squash * Math.PI) * 0.15;
                b.scale.set(b.userData.w * sxz, BLOCK_HEIGHT * sy, b.userData.d * sxz);
            }
        }

        for (let i = debris.length - 1; i >= 0; i--) {
            const m = debris[i]; m.userData.vel.y -= 0.018 * dt; m.position.addScaledVector(m.userData.vel, dt);
            m.rotation.x += m.userData.rotSpeed.x * dt; m.rotation.y += m.userData.rotSpeed.y * dt; m.rotation.z += m.userData.rotSpeed.z * dt;
            if (m.position.y < camera.position.y - 28) { disposeMesh(m, scene); debris.splice(i, 1); }
        }
        for (let i = confetti.length - 1; i >= 0; i--) {
            const c = confetti[i]; c.userData.vel.y -= 0.012 * dt; c.position.addScaledVector(c.userData.vel, dt);
            c.rotation.x += c.userData.rot.x * dt; c.rotation.y += c.userData.rot.y * dt; c.userData.life -= 0.016 * dt;
            if (c.userData.life <= 0) { disposeMesh(c, scene); confetti.splice(i, 1); }
        }
        for (let i = perfectWaves.length - 1; i >= 0; i--) {
            const w = perfectWaves[i]; w.userData.age += 0.055 * dt; const t = w.userData.age;
            w.scale.set(w.userData.baseW * (1.05 + t * 0.75), w.userData.baseD * (1.05 + t * 0.75), 1);
            w.material.opacity = Math.max(0, 0.9 * (1 - t));
            if (t >= 1) { w.material.dispose(); scene.remove(w); perfectWaves.splice(i, 1); }
        }
        for (let i = seamFlashes.length - 1; i >= 0; i--) {
            const f = seamFlashes[i];
            f.userData.age += 0.085 * dt;
            const t = f.userData.age;
            f.scale.set(
                f.userData.baseW + 0.08 + t * 0.24,
                Math.max(0.012, 0.075 * (1 - t * 0.72)),
                f.userData.baseD + 0.08 + t * 0.24
            );
            f.material.opacity = Math.max(0, 0.95 * (1 - t));
            if (t >= 1) { f.material.dispose(); scene.remove(f); seamFlashes.splice(i, 1); }
        }
        updateLandingShadow();

        if (recordLineGroup && !recordLinePassed && recordLineGroup.userData?.sprite) {
            recordLineGroup.userData.sprite.position.y = 0.45 + Math.sin(now * 0.004) * 0.16;
        }
        if (duelLineGroup && !duelLinePassed && duelLineGroup.userData?.sprite) {
            duelLineGroup.userData.sprite.position.y = 0.45 + Math.sin(now * 0.0045 + 1.4) * 0.16;
        }
        if (!lowPerfMode) {
            try { updateEnvironmentParticles(rawDelta); } catch (e) {}
            if (gameState !== GAME_STATES.MENU) {
                try { updateAtmosphereLayers(rawDelta, Math.max(0, blocks.length - 1), BLOCK_HEIGHT); } catch (e) {}
                try { updateHeightProps(rawDelta, now, Math.max(0, blocks.length - 1)); } catch (e) {}
            }
        }
        updateCompanionDrone3D(now * 0.001);
        for (let i = hitEffectParticles.length - 1; i >= 0; i--) {
            const p = hitEffectParticles[i];
            p.userData.vel.y -= 0.006 * dt;
            p.position.addScaledVector(p.userData.vel, dt);
            p.rotation.x += 0.08 * dt;
            p.rotation.y += 0.08 * dt;
            p.userData.life -= p.userData.decay * dt;
            p.material.opacity = Math.max(0, p.userData.life);
            if (p.userData.life <= 0) {
                if (p.material) p.material.dispose();
                scene.remove(p);
                hitEffectParticles.splice(i, 1);
            }
        }
        updateCamera(dt);
        renderer.render(scene, camera);
    } catch (err) { console.error('[animate]', err); }
}

// ============ ВВОД, RESIZE, ПОДАРКИ И INIT ============
const onResize = throttle(() => {
    if (!camera || !renderer) return;
    const aspect = window.innerWidth / window.innerHeight, d = safeGetAdaptiveD(aspect);
    camera.left = -d * aspect; camera.right = d * aspect; camera.top = d; camera.bottom = -d;
    camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth, window.innerHeight); cacheCoinPopupAnchor();
    if (gameState === GAME_STATES.MENU) renderer.render(scene, camera);
}, 120);
window.addEventListener('resize', onResize);

function handleInput(e) {
    const t = e.target;
    if (t?.closest && t.closest('button, .mode-btn, .mini-mode-btn, #top-right-controls, .modal, .powerup-item, .contract-item, .daily-challenge-banner, .lb-mode-tab, .event-banner, .ach-tab, #start-screen')) return;
    if (isAnyModalOpen()) return;
    if (gameState === GAME_STATES.PLAYING) { if (e.type === 'touchstart') e.preventDefault(); dropBlock(); }
    else if (gameState === GAME_STATES.GAMEOVER && overviewActive) { if (e.type === 'touchstart') e.preventDefault(); skipTowerOverview(); }
}
window.addEventListener('touchstart', handleInput, { passive: false });
window.addEventListener('mousedown', handleInput);
window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'Enter') {
        if (gameState === GAME_STATES.PLAYING && !isAnyModalOpen()) { e.preventDefault(); dropBlock(); }
        else if (gameState === GAME_STATES.GAMEOVER && !isAnyModalOpen() && overviewActive) { e.preventDefault(); skipTowerOverview(); }
        else if (gameState === GAME_STATES.GAMEOVER && gameOverEl?.classList.contains('open')) { e.preventDefault(); activePowerups = { ...DEFAULTS.ACTIVE_POWERUPS }; hideModal(gameOverEl, { restoreMenu: false }); startGame(); }
    } else if ((e.code === 'KeyP' || e.code === 'Escape') && (gameState === GAME_STATES.PLAYING || (gameState === GAME_STATES.PAUSED && pauseScreen.classList.contains('open')))) {
        e.preventDefault(); togglePause();
    }
});
document.addEventListener('visibilitychange', () => {
    if (document.hidden) { stopRenderLoop(); if (gameState === GAME_STATES.PLAYING) togglePause(); flushCloudSave(); }
    else startRenderLoop();
});
window.addEventListener('pagehide', () => flushCloudSave());

function shareChallenge() {
    const builtMeters = Math.max(1, blocks.length - 1);
    const duelUrl = score > 0
        ? buildDuelShareUrl(TELEGRAM_APP_URL, {
            mode: gameMode,
            seed: currentRunSeed,
            score,
            floors: builtMeters,
            name: getPlayerDisplayName(tg),
        })
        : TELEGRAM_APP_URL;

    const text = score > 0
        ? `Бросаю вызов в «Башне хайпа»! Мой результат: ${score} очк. (${builtMeters} м). Пройди ровно тот же расклад блоков и побей мой счёт!`
        : `Построй самую высокую 3D-башню в «Башне хайпа»!`;

    const shareLink = `https://t.me/share/url?url=${encodeURIComponent(duelUrl)}&text=${encodeURIComponent(text)}`;
    try {
        if (tg?.openTelegramLink) tg.openTelegramLink(shareLink);
        else if (navigator.share) navigator.share({ title: 'Башня хайпа — Дуэль', text, url: duelUrl }).catch(() => {});
        else window.open(shareLink, '_blank');
    } catch (e) {}
}

// ============ ПОДАРОЧНЫЕ ССЫЛКИ И АДМИН-ПАНЕЛЬ ============
let lastGeneratedGiftUrl = '';
// Секретный код админки: 5 тапов по лого + этот PIN
const ADMIN_PIN = '4123';
const ADMIN_LOGO_TAPS_REQUIRED = 5;
let adminUnlocked = false;
let adminLogoTaps = 0;
let adminLogoTapTimer = null;

function hasAdminAccess() {
    return isAdmin(tg) || adminUnlocked;
}

function setupAdminVisibility() {
    if (!adminPanelBtn) return;
    adminPanelBtn.style.display = isAdmin(tg) ? 'inline-flex' : 'none';
}

function openAdminPinModal() {
    if (!adminPinScreen) return;
    const input = $('admin-pin-input');
    const errEl = $('admin-pin-error');
    if (input) input.value = '';
    if (errEl) errEl.textContent = '';
    showModal(adminPinScreen);
    setTimeout(() => { if (input) input.focus(); }, 150);
}

function submitAdminPin() {
    const input = $('admin-pin-input');
    const errEl = $('admin-pin-error');
    const val = (input?.value || '').trim();
    if (val === ADMIN_PIN) {
        adminUnlocked = true;
        if (input) input.value = '';
        if (errEl) errEl.textContent = '';
        hideModal(adminPinScreen);
        openAdminPanel();
        return;
    }
    if (errEl) errEl.textContent = 'Неверный код';
    if (input) input.value = '';
    triggerHaptic('error');
}

function handleAdminLogoTap() {
    adminLogoTaps++;
    if (adminLogoTapTimer) clearTimeout(adminLogoTapTimer);
    adminLogoTapTimer = setTimeout(() => { adminLogoTaps = 0; adminLogoTapTimer = null; }, 2500);
    if (adminLogoTaps >= ADMIN_LOGO_TAPS_REQUIRED) {
        adminLogoTaps = 0;
        clearTimeout(adminLogoTapTimer);
        adminLogoTapTimer = null;
        openAdminPinModal();
    }
}

function openAdminPanel() {
    if (!hasAdminAccess() || !adminScreen) return;
    const myId = getTelegramUserId(tg);
    if (adminMyIdEl) adminMyIdEl.textContent = `Твой Telegram ID: ${myId}`;
    if (adminErrorEl) adminErrorEl.textContent = '';
    if (adminResultBox) adminResultBox.style.display = 'none';
    hideModal(settingsScreen, { restoreMenu: false });
    showModal(adminScreen);
}

function handleAdminGenerateLink() {
    if (!hasAdminAccess()) return;
    if (adminErrorEl) adminErrorEl.textContent = '';
    try {
        const url = buildGiftLink(TELEGRAM_APP_URL, {
            tgId: adminTgIdInput?.value,
            coins: adminCoinsInput?.value,
            levelMode: adminLevelModeSelect?.value || 'none',
            levelVal: adminLevelValInput?.value,
        });
        lastGeneratedGiftUrl = url;
        if (adminLinkOutput) adminLinkOutput.value = url;
        if (adminResultBox) adminResultBox.style.display = 'flex';
        playSound('quest');
        triggerHaptic('success');
    } catch (err) {
        if (adminErrorEl) adminErrorEl.textContent = err.message || 'Ошибка генерации';
        if (adminResultBox) adminResultBox.style.display = 'none';
        triggerHaptic('error');
    }
}

function processIncomingGift() {
    const gift = getIncomingGift(tg);
    if (!gift) return;

    if (gift.error) {
        showPopup(bonusText, 'Недействительная подарочная ссылка', 2400);
        return;
    }

    const myId = getTelegramUserId(tg);
    if (!myId || gift.tgId !== myId) {
        showPopup(bonusText, 'Этот подарок предназначен другому игроку', 2600, 'lock');
        return;
    }

    if (isGiftAlreadyClaimed(gift.nonce)) {
        showPopup(bonusText, 'Этот подарок уже был получен', 2200, 'check');
        return;
    }

    const rewardParts = [];

    if (gift.coins > 0) {
        coins += gift.coins;
        safeSetItem(STORAGE_KEYS.COINS, coins);
        rewardParts.push(`+${gift.coins} монет`);
    }

    if (gift.levelMode === 'set' && gift.levelVal > 0) {
        level = Math.min(LIMITS.MAX_LEVEL, gift.levelVal);
        xpTotal = 0;
        saveLevelProgress();
        rewardParts.push(`Уровень ${level}`);
    } else if (gift.levelMode === 'add' && gift.levelVal > 0) {
        level = Math.min(LIMITS.MAX_LEVEL, level + gift.levelVal);
        saveLevelProgress();
        rewardParts.push(`+${gift.levelVal} ур.`);
    }

    markGiftClaimed(gift.nonce);
    updateCoinUI();
    updateLevelUI();
    renderProfileStats();
    checkAchievements();
    flushCloudSave();

    showPopup(milestoneText, `ПОДАРОК! ${rewardParts.join(' · ')}`, 3600, 'gift');
    playSound('victory');
    triggerHaptic('success');
}

function bindEvents() {
    document.querySelectorAll('.nav-tab-btn').forEach(b => safeClick(b, () => switchMenuTab(b.dataset.menuTab)));
    document.querySelectorAll('.shop-tab').forEach(t => safeClick(t, () => switchShopTab(t.dataset.tab)));
    document.querySelectorAll('.lb-mode-tab').forEach(t => safeClick(t, () => { currentLbMode = t.dataset.mode; renderLeaderboard(); }));
    document.querySelectorAll('.ach-tab').forEach(t => safeClick(t, () => { currentAchCategory = t.dataset.achCat; renderAchievements(); }));
    document.querySelectorAll('.bp-subtab').forEach(t => safeClick(t, () => switchBPTab(t.dataset.bpTab)));
    safeClick($('skin-drop-close'), hideSkinDropReveal);
    safeClick($('skin-drop-reveal')?.querySelector('.skin-drop-backdrop'), hideSkinDropReveal);
    safeClick(dailyHeightDuelBtn, startDailyHeightDuel);

    safeClick(bpOpenBtn, openBattlePassModal);
    safeClick($('close-battlepass'), () => hideModal(battlepassScreen));
    safeClick(bpBuyPremiumBtn, () => {
        syncBPSeason();
        if (bpState.premiumUnlocked || coins < BP_PREMIUM_PRICE) {
            triggerHaptic('error');
            return;
        }
        coins -= BP_PREMIUM_PRICE;
        safeSetItem(STORAGE_KEYS.COINS, coins);
        bpState.premiumUnlocked = true;
        import('./battle-pass.js?v=43').then(({ saveBPState }) => saveBPState(bpState)).catch(() => {});
        scheduleCloudSave();
        playSound('buy');
        triggerHaptic('success');
        showPopup(bonusText, 'ПРЕМИУМ БП АКТИВИРОВАН!', 1600, 'crown');
        updateCoinUI();
        renderBattlePassModal();
        updateBPBannerUI();
    });
    safeClick(bpClaimAllBtn, () => {
        syncBPSeason();
        const cnt = claimAllAvailableBPRewards(bpState, activeBPSeason, getBPRewardCallbacks());
        if (cnt > 0) {
            playSound('quest');
            triggerHaptic('success');
            showPopup(bonusText, `Получено наград: ${cnt}`, 1500, 'gift');
            updateCoinUI();
            renderBattlePassModal();
            updateBPBannerUI();
        }
    });

    safeClick($('shop-preview-reset'), () => {
        clearShopPreview();
        renderShop();
        if (gameState === GAME_STATES.MENU) buildMenuShowcase();
    });

    safeClick($('btn-classic'), () => showPowerupSelection(GAME_MODES.CLASSIC));
    safeClick($('btn-time'), () => showPowerupSelection(GAME_MODES.TIME));
    document.querySelectorAll('.mini-mode-btn').forEach(btn => {
        safeClick(btn, () => showPowerupSelection(btn.dataset.mode));
    });
    safeClick(dailyPlayBtn, startDailyChallenge);

    safeClick(pauseBtn, togglePause);
    safeClick(menuToggleBtn, goToMenu);
    safeClick(muteBtn, () => {
        const on = !(settings.musicEnabled || settings.sfxEnabled);
        settings.musicEnabled = on; settings.sfxEnabled = on; saveSettings(); updateSettingsUI();
        if (on && gameState === GAME_STATES.PLAYING) startMusic(CFG.MUSIC_BASE_TEMPO); else stopMusic();
    });

    safeClick(gambleBtn, handleGamble);
    safeClick(restartPowerupsBtn, restartWithSamePowerups);
    safeClick($('restart-btn'), () => { activePowerups = { ...DEFAULTS.ACTIVE_POWERUPS }; activeContract = null; hideModal(gameOverEl, { restoreMenu: false }); startGame(); });
    safeClick($('menu-btn'), goToMenu);
    safeClick($('challenge-btn'), shareChallenge);
    safeClick($('share-card-btn'), async () => {
        const builtMeters = Math.max(1, blocks.length - 1);
        const equipped = getEquippedTitle(getTitleContext());
        const skin = SKINS[currentSkin] || SKINS.default;
        const ok = await shareOrDownloadRecordCard({
            score,
            meters: builtMeters,
            compareText: getHeightComparison(builtMeters),
            modeName: gameMode === MODE_ANTIGRAVITY ? 'АНТИГРАВИТАЦИЯ' : (GAME_MODE_NAMES[gameMode] || 'КЛАССИКА'),
            titleName: equipped.name,
            playerName: getPlayerDisplayName(tg),
            skinName: skin.name,
            skinColors: skin.colors,
            isNewRecord: score > 0 && score >= highScore,
        });
        if (ok) {
            showPopup(bonusText, 'Карточка готова!', 1500, 'share');
            triggerHaptic('success');
        }
    });
    safeClick(secondChanceBuyBtn, acceptSecondChance);
    safeClick(secondChanceSkipBtn, declineSecondChance);
    safeClick($('pause-resume'), togglePause);
    safeClick($('pause-menu'), goToMenu);
    safeClick($('start-with-powerups'), startGameWithPowerups);
    safeClick($('close-powerups'), () => { pendingGameMode = null; selectedContractId = null; hideModal(powerupsScreen); });

    safeClick($('duel-accept-btn'), acceptDuelInvite);
    safeClick($('duel-decline-btn'), () => { pendingDuelInvite = null; hideModal(duelInviteScreen); });
    safeClick(profileTitleBtn, () => { renderTitlesModal(); showModal(titlesScreen); });
    safeClick($('close-titles'), () => hideModal(titlesScreen));

    safeClick($('ach-btn'), () => { renderAchievements(); showModal(achScreen); });
    safeClick($('close-achievements'), () => hideModal(achScreen));
    safeClick($('lb-btn'), () => { renderLeaderboard(); showModal(lbScreen); });
    safeClick($('close-leaderboard'), () => hideModal(lbScreen));
    safeClick($('rules-btn'), () => showModal(rulesScreen));
    safeClick($('close-rules'), () => hideModal(rulesScreen));
    safeClick($('settings-btn'), () => { disarmResetAccount(); updateSettingsUI(); showModal(settingsScreen); });
    safeClick($('close-settings'), () => { disarmResetAccount(); hideModal(settingsScreen); });
    safeClick($('reset-account-btn'), handleResetAccountClick);
    safeClick($('toggle-music'), () => { settings.musicEnabled = !settings.musicEnabled; saveSettings(); updateSettingsUI(); if (!settings.musicEnabled) stopMusic(); });
    safeClick($('toggle-sfx'), () => { settings.sfxEnabled = !settings.sfxEnabled; saveSettings(); updateSettingsUI(); });
    safeClick($('toggle-haptics'), () => { settings.hapticsEnabled = !settings.hapticsEnabled; saveSettings(); updateSettingsUI(); if (settings.hapticsEnabled) triggerHaptic('light'); });
    safeClick($('toggle-lowperf'), () => {
        settings.lowPerf = !settings.lowPerf;
        saveSettings();
        applyGraphicsMode();
        updateSettingsUI();
    });
    safeClick($('cloud-sync-btn'), async () => { const s = $('cloud-sync-status'); if (s) s.textContent = 'Синхронизация...'; await flushCloudSave(); updateCloudStatusUI(); triggerHaptic('success'); });
    safeClick($('claim-daily'), () => { if (dailyRewardPending) { dailyRewardPending = false; addCoins(dailyRewardAmount); playSound('quest'); triggerHaptic('success'); } hideModal(dailyScreen); });
    safeClick($('chest-btn'), showChestOpening);
    safeClick($('open-chest-btn'), handleChestButton);
    safeClick($('chest-stage'), tapChest);
    safeClick($('close-chest'), () => { resetChestState(); chestMode = 'normal'; hideModal(chestScreen); });
    safeClick(prestigeActivateBtnEl, showPrestigeConfirm);
    safeClick(prestigeConfirmBtn, activatePrestige);
    safeClick(prestigeCancelBtn, () => hideModal(prestigeConfirmScreen));
    safeClick(eventBannerEl, showEventDetails);
    safeClick($('close-event'), () => hideModal(eventScreen));
    safeClick(rerollMissionsBtn, handleRerollMissions);
    safeClick($('wheel-btn'), openWheelModal);
    safeClick($('close-wheel'), closeWheelModal);
    safeClick(wheelSpinBtn, () => {
        if (!wheelController || wheelController.isSpinning() || !canSpinWheel()) return;
        wheelSpinBtn.disabled = true; wheelSpinBtn.textContent = 'КРУТИТСЯ...'; wheelController.spin();
    });
    safeClick($('minigames-btn'), () => { renderMinigamesList(); showModal(minigamesScreen); startMinigamesCooldownTimer(); });
    safeClick($('close-minigames'), () => { stopActiveMinigame(); stopMinigamesCooldownTimer(); hideModal(minigamesScreen); });

    safeClick(adminPanelBtn, openAdminPanel);
    safeClick($('close-admin'), () => hideModal(adminScreen));
    const menuLogoEl = $('menu-logo');
    if (menuLogoEl) menuLogoEl.addEventListener('click', handleAdminLogoTap);
    safeClick($('admin-pin-submit'), submitAdminPin);
    safeClick($('admin-pin-cancel'), () => hideModal(adminPinScreen));
    const adminPinInputEl = $('admin-pin-input');
    if (adminPinInputEl) {
        adminPinInputEl.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') { e.preventDefault(); submitAdminPin(); }
        });
    }
    safeClick($('admin-fill-self'), () => {
        const myId = getTelegramUserId(tg);
        if (myId && adminTgIdInput) adminTgIdInput.value = String(myId);
    });
    safeClick($('admin-add-100k-btn'), () => {
        if (!hasAdminAccess()) { triggerHaptic('error'); return; }
        addCoins(100000, { raw: true });
        if (adminErrorEl) adminErrorEl.textContent = 'Тестовые 100 000 монет выданы.';
        playSound('buy');
        triggerHaptic('success');
    });
    const getAdminGrantCount = () => {
        const el = $('admin-grant-count');
        const n = Math.floor(Number(el?.value));
        return Number.isFinite(n) && n > 0 ? Math.min(n, 50) : 0;
    };
    safeClick($('admin-grant-chests-btn'), () => {
        if (!hasAdminAccess()) { triggerHaptic('error'); return; }
        const count = getAdminGrantCount();
        const statusEl = $('admin-grant-status');
        if (!count) { if (statusEl) statusEl.textContent = 'Укажи количество от 1 до 50.'; triggerHaptic('error'); return; }
        for (let i = 0; i < count; i++) addChest('admin', { silent: true });
        if (statusEl) statusEl.textContent = `Выдано сундуков: ${count}`;
        playSound('quest');
        triggerHaptic('success');
    });
    safeClick($('admin-grant-spins-btn'), () => {
        if (!hasAdminAccess()) { triggerHaptic('error'); return; }
        const count = getAdminGrantCount();
        const statusEl = $('admin-grant-status');
        if (!count) { if (statusEl) statusEl.textContent = 'Укажи количество от 1 до 50.'; triggerHaptic('error'); return; }
        addBonusWheelSpins(count);
        updateWheelUI();
        if (statusEl) statusEl.textContent = `Выдано круток колеса: ${count}`;
        playSound('quest');
        triggerHaptic('success');
    });
    safeClick($('admin-generate-btn'), handleAdminGenerateLink);
    safeClick($('admin-copy-btn'), async () => {
        if (!lastGeneratedGiftUrl) return;
        try {
            await navigator.clipboard.writeText(lastGeneratedGiftUrl);
            showPopup(bonusText, 'Ссылка скопирована', 1400, 'copy');
            triggerHaptic('success');
        } catch (e) {
            if (adminLinkOutput) { adminLinkOutput.select(); document.execCommand('copy'); }
            showPopup(bonusText, 'Ссылка выделена', 1400, 'copy');
        }
    });
    safeClick($('admin-share-btn'), () => {
        if (!lastGeneratedGiftUrl) return;
        const text = 'Тебе персональный подарок в «Башне хайпа»! Открой ссылку, чтобы забрать награду:';
        const shareLink = `https://t.me/share/url?url=${encodeURIComponent(lastGeneratedGiftUrl)}&text=${encodeURIComponent(text)}`;
        if (tg?.openTelegramLink) tg.openTelegramLink(shareLink);
        else window.open(shareLink, '_blank');
    });
}

function init() {
    hydrateIcons();
    initThree(); applyGraphicsMode(); loadUpgrades(); bindEvents(); initSeason(); loadQuests(); initMissions(); initEvents(); updateBPBannerUI();
    checkDailyStreak(); renderDailyChallenge(); renderDailyHeightDuel();
    updateCoinUI(); updateLevelUI(); updateStreakUI(); updateChestUI(); updateWheelUI(); updateSettingsUI(); setupAdminVisibility(); renderProfileStats();
    normalizeFontSizes(); syncTelegramTheme(DARK_THEME_HEX);
    buildMenuShowcase();
    if (splashScreen) { requestAnimationFrame(() => { splashScreen.classList.add('splash-hidden'); setTimeout(() => splashScreen.remove(), 450); }); }
    if (dailyRewardPending) setTimeout(showDailyReward, 450);

    if (wipeResult.wiped) {
        const msg = wipeResult.gotSkin
            ? 'ОБНОВЛЕНИЕ! +500 монет и облик «Первый вайп»'
            : 'ОБНОВЛЕНИЕ! Компенсация +500 монет';
        setTimeout(() => {
            showPopup(milestoneText, msg, 3500, 'crown');
            playSound('victory');
            triggerHaptic('success');
        }, 700);
    }

    const incomingDuel = getIncomingDuel(tg);
    if (incomingDuel) {
        setTimeout(() => showDuelInviteModal(incomingDuel), 650);
    }

    initCloudSync(() => {
        reloadFromLocalAfterCloudMerge();
        updateCloudStatusUI();
    }).then(() => {
        updateCloudStatusUI();
        processIncomingGift();
    });
}

init();
