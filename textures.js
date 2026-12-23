/* ==========================================================================
   БАШНЯ ХАЙПА — Neo-Glass Arcade Design System (Adaptive + High-Contrast HUD)
   ========================================================================== */

:root {
    --bg-deep: #0B0D17;
    --surface: rgba(16, 19, 34, 0.78);
    --surface-dark-hud: rgba(14, 17, 32, 0.88);
    --surface-hover: rgba(28, 33, 58, 0.92);
    --surface-solid: #14182B;
    --border: rgba(255, 255, 255, 0.12);
    --border-strong: rgba(255, 255, 255, 0.24);
    --text: #F8FAFC;
    --text-muted: rgba(226, 232, 240, 0.72);

    --accent: #8B5CF6;
    --accent-2: #6366F1;
    --accent-glow: rgba(139, 92, 246, 0.45);
    --cyan: #06B6D4;
    --gold: #FBBF24;
    --gold-glow: rgba(251, 191, 36, 0.45);
    --success: #10B981;
    --danger: #F43F5E;
    --orange: #F97316;

    --blur: blur(18px);
    --radius-sm: 12px;
    --radius-md: 16px;
    --radius-lg: 22px;
    --radius-xl: 26px;

    --safe-top: env(safe-area-inset-top, 0px);
    --safe-bottom: env(safe-area-inset-bottom, 0px);
    --tg-content-top: 0px;
    --hud-side: clamp(10px, 3.2vw, 18px);
}

* {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
    -webkit-tap-highlight-color: transparent;
    user-select: none;
    -webkit-user-select: none;
}

html, body {
    width: 100%;
    height: 100%;
    height: 100dvh;
    overflow-y: auto;
    overflow-x: hidden;
    font-family: 'Rubik', -apple-system, BlinkMacSystemFont, sans-serif;
    background: var(--bg-deep);
    color: var(--text);
    touch-action: manipulation;
    transition: background 0.6s ease;
}

canvas {
    display: block;
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: 1;
}

/* Векторные иконки */
.ic {
    display: inline-block;
    width: 20px;
    height: 20px;
    flex-shrink: 0;
    vertical-align: middle;
}
.ic-xs { width: 14px; height: 14px; }
.ic-sm { width: 18px; height: 18px; }
.ic-md { width: 22px; height: 22px; }
.ic-lg { width: 28px; height: 28px; }
.ic-xl { width: 40px; height: 40px; }
.ic-2xl { width: 56px; height: 56px; }

.ic-gold { color: var(--gold); }
.ic-cyan { color: var(--cyan); }
.ic-accent { color: #A78BFA; }
.ic-success { color: var(--success); }
.ic-danger { color: var(--danger); }
.ic-orange { color: var(--orange); }

.icon-slot {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    line-height: 1;
}

/* ==========================================================================
   СПЛЭШ-ЭКРАН И ЭФФЕКТЫ ЭКРАНА
   ========================================================================== */
#splash-screen {
    position: fixed;
    inset: 0;
    z-index: 9999;
    background: radial-gradient(circle at 50% 35%, #1E1B4B 0%, #0B0D17 75%);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 16px;
    padding: 20px;
    transition: opacity 0.45s ease, transform 0.45s ease;
}
#splash-screen.splash-hidden {
    opacity: 0;
    transform: scale(1.04);
    pointer-events: none;
}
.splash-logo {
    width: clamp(64px, 18vw, 82px);
    height: clamp(64px, 18vw, 82px);
    border-radius: 24px;
    background: linear-gradient(135deg, rgba(139, 92, 246, 0.3), rgba(6, 182, 212, 0.2));
    border: 1px solid rgba(255, 255, 255, 0.2);
    display: flex;
    align-items: center;
    justify-content: center;
    color: #FFFFFF;
    box-shadow: 0 16px 40px rgba(139, 92, 246, 0.35);
    animation: floatLogo 2.4s ease-in-out infinite;
}
.splash-title {
    font-size: clamp(22px, 6vw, 28px);
    font-weight: 900;
    letter-spacing: 1.5px;
    background: linear-gradient(135deg, #FFFFFF 20%, #C4B5FD 60%, #67E8F9 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
}
.splash-loader {
    width: 120px;
    height: 4px;
    border-radius: 99px;
    background: rgba(255, 255, 255, 0.12);
    overflow: hidden;
    position: relative;
}
.splash-loader::after {
    content: '';
    position: absolute;
    inset: 0;
    width: 45%;
    background: linear-gradient(90deg, var(--accent), var(--cyan));
    border-radius: 99px;
    animation: loaderSlide 1.1s ease-in-out infinite;
}
@keyframes loaderSlide {
    0% { transform: translateX(-100%); }
    50% { transform: translateX(140%); }
    100% { transform: translateX(-100%); }
}
@keyframes floatLogo {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-6px); }
}

#screen-flash {
    position: fixed;
    inset: 0;
    background: #FFFFFF;
    opacity: 0;
    pointer-events: none;
    z-index: 45;
    transition: opacity 0.12s ease-out;
}

#victory-crown {
    position: fixed;
    top: calc(var(--safe-top) + var(--tg-content-top) + 74px);
    left: 50%;
    transform: translateX(-50%) translateY(-20px) scale(0.5);
    color: var(--gold);
    filter: drop-shadow(0 6px 24px var(--gold-glow));
    opacity: 0;
    pointer-events: none;
    z-index: 48;
}
#victory-crown.show {
    animation: crownDrop 2.4s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
@keyframes crownDrop {
    0% { opacity: 0; transform: translateX(-50%) translateY(-28px) scale(0.5) rotate(-12deg); }
    20% { opacity: 1; transform: translateX(-50%) translateY(0) scale(1.15) rotate(4deg); }
    35% { transform: translateX(-50%) translateY(0) scale(1) rotate(0deg); }
    80% { opacity: 1; transform: translateX(-50%) translateY(0) scale(1); }
    100% { opacity: 0; transform: translateX(-50%) translateY(-14px) scale(0.9); }
}

body.fury-active #hud::after {
    content: '';
    position: fixed;
    inset: 0;
    pointer-events: none;
    box-shadow: inset 0 0 65px rgba(244, 63, 94, 0.45), inset 0 0 24px rgba(251, 191, 36, 0.3);
    z-index: 5;
    animation: furyPulse 0.8s ease-in-out infinite alternate;
}
@keyframes furyPulse {
    from { opacity: 0.65; }
    to { opacity: 1; }
}

/* ==========================================================================
   ИГРОВОЙ HUD (КОНТРАСТНЫЙ ДЛЯ ЛЮБОГО ФОНА НЕБА)
   ========================================================================== */
#hud {
    position: fixed;
    inset: 0;
    pointer-events: none;
    z-index: 10;
    opacity: 0;
    transition: opacity 0.3s ease;
}
body.in-game #hud {
    opacity: 1;
}

#top-left-hud {
    position: fixed;
    top: calc(var(--safe-top) + var(--tg-content-top) + 10px);
    left: var(--hud-side);
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 5px;
    z-index: 20;
    max-width: 46vw;
}

#mode-label {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 4px 10px;
    border-radius: 999px;
    background: var(--surface-dark-hud);
    border: 1px solid rgba(255, 255, 255, 0.22);
    backdrop-filter: var(--blur);
    -webkit-backdrop-filter: var(--blur);
    font-size: clamp(10px, 2.8vw, 11px);
    font-weight: 800;
    letter-spacing: 0.7px;
    text-transform: uppercase;
    color: #FFFFFF;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.25);
    white-space: nowrap;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
}

#high-score {
    display: inline-flex;
    align-items: center;
    padding: 3px 9px;
    border-radius: 999px;
    background: rgba(14, 17, 32, 0.76);
    border: 1px solid rgba(255, 255, 255, 0.16);
    font-size: clamp(10px, 2.8vw, 11px);
    font-weight: 800;
    color: #F8FAFC;
    white-space: nowrap;
}

#game-coins {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 5px 11px;
    border-radius: 999px;
    background: var(--surface-dark-hud);
    border: 1.5px solid rgba(251, 191, 36, 0.65);
    backdrop-filter: var(--blur);
    -webkit-backdrop-filter: var(--blur);
    font-size: clamp(12px, 3.2vw, 13px);
    font-weight: 900;
    color: #FDE047;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.28);
    transition: transform 0.2s ease;
}
#game-coins.coin-pulse {
    transform: scale(1.12);
}

#timer {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 5px 11px;
    border-radius: 999px;
    background: rgba(32, 12, 24, 0.90);
    border: 1.5px solid rgba(244, 63, 94, 0.75);
    backdrop-filter: var(--blur);
    -webkit-backdrop-filter: var(--blur);
    font-size: clamp(12px, 3.4vw, 14px);
    font-weight: 900;
    color: #FDA4AF;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.28);
}

#top-right-controls {
    position: fixed;
    top: calc(var(--safe-top) + var(--tg-content-top) + 10px);
    right: var(--hud-side);
    display: flex;
    align-items: center;
    gap: clamp(5px, 1.8vw, 8px);
    pointer-events: auto;
    z-index: 25;
}

#next-block-preview {
    width: clamp(30px, 8.2vw, 36px);
    height: clamp(30px, 8.2vw, 36px);
    border-radius: 11px;
    border: 2px solid rgba(255, 255, 255, 0.65);
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
    display: flex;
    align-items: center;
    justify-content: center;
    color: #FFFFFF;
    transition: transform 0.2s ease, background 0.25s ease;
}

.hud-icon-btn {
    width: clamp(34px, 9vw, 38px);
    height: clamp(34px, 9vw, 38px);
    border-radius: 12px;
    background: var(--surface-dark-hud);
    border: 1px solid rgba(255, 255, 255, 0.22);
    backdrop-filter: var(--blur);
    -webkit-backdrop-filter: var(--blur);
    color: #FFFFFF;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.25);
    transition: transform 0.15s ease, background 0.2s ease, border-color 0.2s ease;
}
.hud-icon-btn:active {
    transform: scale(0.9);
    background: var(--surface-hover);
}

#score {
    position: fixed;
    top: calc(var(--safe-top) + var(--tg-content-top) + clamp(54px, 11vh, 66px));
    left: 50%;
    transform: translateX(-50%);
    font-size: clamp(42px, 11.5vw, 68px);
    font-weight: 900;
    line-height: 1;
    letter-spacing: -1px;
    color: #FFFFFF;
    -webkit-text-stroke: 1.5px rgba(14, 17, 32, 0.32);
    text-shadow: 0 4px 16px rgba(11, 13, 23, 0.55), 0 2px 4px rgba(0, 0, 0, 0.45);
    z-index: 15;
    transition: transform 0.16s cubic-bezier(0.34, 1.56, 0.64, 1);
}
#score.score-pop {
    transform: translateX(-50%) scale(1.18);
}

#combo-indicator {
    position: fixed;
    top: calc(var(--safe-top) + var(--tg-content-top) + clamp(118px, 21vh, 140px));
    left: 50%;
    transform: translateX(-50%) translateY(-6px);
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 5px 12px;
    border-radius: 999px;
    background: var(--surface-dark-hud);
    border: 1px solid rgba(255, 255, 255, 0.22);
    backdrop-filter: var(--blur);
    -webkit-backdrop-filter: var(--blur);
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.3);
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.25s ease, transform 0.25s ease;
    z-index: 15;
}
#combo-indicator.active {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
}
#combo-multiplier-text {
    font-size: 13px;
    font-weight: 900;
    letter-spacing: 0.4px;
}
.combo-progress-bar {
    width: clamp(50px, 16vw, 68px);
    height: 5px;
    border-radius: 99px;
    background: rgba(255, 255, 255, 0.16);
    overflow: hidden;
}
#combo-progress-fill {
    height: 100%;
    width: 0%;
    border-radius: 99px;
    transition: width 0.2s ease;
}
.fury-charge-text {
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0.3px;
    color: #FBBF24;
    white-space: nowrap;
}
.fury-charge-text:empty {
    display: none;
}
.fury-charge-text.fury-ready {
    color: #F43F5E;
    animation: furyPulse 0.8s ease-in-out infinite alternate;
}

#wind-indicator {
    position: fixed;
    top: calc(var(--safe-top) + var(--tg-content-top) + clamp(152px, 26vh, 176px));
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 5px 12px;
    border-radius: 999px;
    background: var(--surface-dark-hud);
    border: 1px solid rgba(255, 255, 255, 0.22);
    backdrop-filter: var(--blur);
    -webkit-backdrop-filter: var(--blur);
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.3);
    z-index: 15;
}
#wind-left, #wind-right {
    color: var(--text-muted);
    display: inline-flex;
    transition: color 0.2s ease, transform 0.2s ease;
}
#wind-left.active, #wind-right.active {
    color: var(--cyan);
    transform: scale(1.2);
}
.wind-bar {
    width: clamp(60px, 18vw, 76px);
    height: 5px;
    border-radius: 99px;
    background: rgba(255, 255, 255, 0.16);
    overflow: hidden;
}
#wind-fill {
    height: 100%;
    width: 0%;
    background: linear-gradient(90deg, var(--cyan), var(--accent));
    border-radius: 99px;
    transition: width 0.25s ease;
}
#wind-indicator.wind-strong #wind-fill {
    background: linear-gradient(90deg, var(--orange), var(--danger));
}

#active-powerups {
    position: fixed;
    top: calc(var(--safe-top) + var(--tg-content-top) + 114px);
    right: var(--hud-side);
    display: flex;
    flex-direction: column;
    gap: 6px;
    z-index: 15;
}
.pu-active-badge {
    width: 32px;
    height: 32px;
    border-radius: 10px;
    background: rgba(24, 18, 48, 0.90);
    border: 1.5px solid rgba(167, 139, 250, 0.65);
    backdrop-filter: var(--blur);
    -webkit-backdrop-filter: var(--blur);
    display: flex;
    align-items: center;
    justify-content: center;
    color: #EDE9FE;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

/* Контрастная плашка контракта для любого (в т.ч. светлого) фона игры */
.contract-hud {
    position: fixed;
    bottom: calc(var(--safe-bottom) + clamp(16px, 3vh, 26px));
    left: 50%;
    transform: translateX(-50%);
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 8px 16px;
    border-radius: 999px;
    background: rgba(14, 17, 32, 0.92);
    border: 1.5px solid rgba(251, 191, 36, 0.85);
    backdrop-filter: var(--blur);
    -webkit-backdrop-filter: var(--blur);
    font-size: clamp(11px, 3vw, 13px);
    font-weight: 900;
    letter-spacing: 0.2px;
    color: #FDE047;
    text-shadow: 0 1px 4px rgba(0, 0, 0, 0.65);
    box-shadow: 0 8px 24px rgba(11, 13, 23, 0.45), 0 0 0 1px rgba(0, 0, 0, 0.25);
    max-width: calc(100vw - 24px);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    z-index: 24;
}
.contract-hud .ic {
    color: #FBBF24;
    filter: drop-shadow(0 1px 3px rgba(0, 0, 0, 0.6));
}
.contract-hud.done {
    background: rgba(10, 32, 26, 0.94);
    border-color: rgba(16, 185, 129, 0.9);
    color: #6EE7B7;
}
.contract-hud.done .ic {
    color: #34D399;
}

/* Контрастная плашка дуэли */
.duel-hud {
    position: fixed;
    bottom: calc(var(--safe-bottom) + clamp(54px, 8vh, 66px));
    left: 50%;
    transform: translateX(-50%);
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 8px 16px;
    border-radius: 999px;
    background: rgba(24, 12, 22, 0.92);
    border: 1.5px solid rgba(244, 63, 94, 0.85);
    backdrop-filter: var(--blur);
    -webkit-backdrop-filter: var(--blur);
    font-size: clamp(11px, 3vw, 13px);
    font-weight: 900;
    color: #FECDD3;
    text-shadow: 0 1px 4px rgba(0, 0, 0, 0.65);
    box-shadow: 0 8px 24px rgba(11, 13, 23, 0.45);
    max-width: calc(100vw - 24px);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    z-index: 24;
}
.duel-hud.won {
    background: rgba(10, 32, 26, 0.94);
    border-color: rgba(16, 185, 129, 0.9);
    color: #6EE7B7;
}

/* Мини-квесты в левой части HUD */
#quests {
    position: fixed;
    top: calc(var(--safe-top) + var(--tg-content-top) + 120px);
    left: var(--hud-side);
    bottom: auto;
    transform: none;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 5px;
    max-width: clamp(140px, 42vw, 186px);
    max-height: 34vh;
    overflow-y: auto;
    overflow-x: hidden;
    scrollbar-width: none;
    z-index: 22;
}
#quests::-webkit-scrollbar {
    display: none;
}
.quest-chip {
    padding: 5px 10px;
    border-radius: 999px;
    background: var(--surface-dark-hud);
    border: 1px solid rgba(255, 255, 255, 0.2);
    backdrop-filter: var(--blur);
    -webkit-backdrop-filter: var(--blur);
    font-size: clamp(10px, 2.7vw, 11px);
    font-weight: 800;
    color: #E2E8F0;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.24);
    white-space: nowrap;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    display: inline-flex;
    align-items: center;
    gap: 4px;
}
.quest-chip.done {
    border-color: rgba(16, 185, 129, 0.72);
    color: #6EE7B7;
}

#tutorial {
    position: fixed;
    bottom: calc(var(--safe-bottom) + 96px);
    left: 50%;
    transform: translateX(-50%);
    padding: 8px 16px;
    border-radius: 999px;
    background: var(--surface-dark-hud);
    border: 1px solid rgba(255, 255, 255, 0.24);
    backdrop-filter: var(--blur);
    -webkit-backdrop-filter: var(--blur);
    font-size: clamp(11px, 3vw, 12px);
    font-weight: 800;
    color: #FFFFFF;
    box-shadow: 0 8px 22px rgba(0, 0, 0, 0.35);
    max-width: calc(100vw - 28px);
    text-align: center;
    white-space: nowrap;
    z-index: 20;
}

.milestone-cinematic {
    --milestone-accent: #38BDF8;
    position: fixed;
    inset: 0;
    z-index: 35;
    display: grid;
    place-content: center;
    justify-items: center;
    gap: 4px;
    pointer-events: none;
    opacity: 0;
    visibility: hidden;
    background: radial-gradient(circle at 50% 52%, color-mix(in srgb, var(--milestone-accent) 22%, transparent), transparent 38%);
    text-shadow: 0 3px 18px rgba(0, 0, 0, 0.7);
}
.milestone-cinematic.show {
    visibility: visible;
    animation: milestoneCinematic 2.2s ease both;
}
.milestone-cinematic-rays {
    position: absolute;
    width: 260px;
    height: 260px;
    border-radius: 50%;
    background: repeating-conic-gradient(from 0deg, color-mix(in srgb, var(--milestone-accent) 48%, transparent) 0 7deg, transparent 7deg 15deg);
    opacity: 0.28;
    animation: dropRaysSpin 6s linear infinite;
}
.milestone-cinematic-height {
    position: relative;
    color: #FFFFFF;
    font-size: clamp(72px, 18vw, 112px);
    line-height: 0.82;
    font-weight: 900;
    letter-spacing: -4px;
    -webkit-text-stroke: 3px var(--milestone-accent);
}
.milestone-cinematic-title {
    position: relative;
    margin-top: 12px;
    font-size: clamp(16px, 4.6vw, 22px);
    font-weight: 900;
    color: #FFFFFF;
}
.milestone-cinematic-subtitle {
    position: relative;
    color: rgba(248, 250, 252, 0.78);
    font-size: 12px;
    font-weight: 700;
}
.prestige-trophies {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 6px;
}
.prestige-trophy {
    display: flex;
    align-items: center;
    gap: 6px;
    min-height: 38px;
    padding: 7px 8px;
    border-radius: 10px;
    border: 1px solid var(--border);
    background: rgba(255,255,255,.04);
    color: var(--text-muted);
    opacity: 0.48;
    font-size: 9px;
    font-weight: 800;
}
.prestige-trophy.unlocked {
    opacity: 1;
    color: #FDE68A;
    border-color: rgba(251,191,36,.48);
    background: rgba(251,191,36,.12);
}
@keyframes milestoneCinematic {
    0% { opacity: 0; transform: scale(0.78); }
    18%, 72% { opacity: 1; transform: scale(1); }
    100% { opacity: 0; transform: scale(1.08); }
}

/* Всплывающие попапы */
.game-popup {
    position: fixed;
    top: 34%;
    left: 50%;
    transform: translate(-50%, -50%) scale(0.75);
    padding: 8px 18px;
    border-radius: 999px;
    background: rgba(14, 17, 32, 0.92);
    border: 1.5px solid rgba(255, 255, 255, 0.28);
    backdrop-filter: var(--blur);
    -webkit-backdrop-filter: var(--blur);
    font-size: clamp(14px, 3.8vw, 16px);
    font-weight: 900;
    letter-spacing: 0.5px;
    color: #FFFFFF;
    max-width: calc(100vw - 24px);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    opacity: 0;
    pointer-events: none;
    z-index: 42;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);
}
.game-popup.show-popup {
    animation: popupFloat 0.95s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
@keyframes popupFloat {
    0% { opacity: 0; transform: translate(-50%, -35%) scale(0.75); }
    18% { opacity: 1; transform: translate(-50%, -50%) scale(1.06); }
    80% { opacity: 1; transform: translate(-50%, -62%) scale(1); }
    100% { opacity: 0; transform: translate(-50%, -76%) scale(0.92); }
}

.coin-popup {
    position: fixed;
    transform: translateX(-50%);
    font-size: 13px;
    font-weight: 900;
    color: var(--gold);
    text-shadow: 0 2px 10px rgba(0, 0, 0, 0.75);
    pointer-events: none;
    z-index: 44;
    display: inline-flex;
    align-items: center;
    gap: 3px;
    animation: coinRise 0.85s ease-out forwards;
}
@keyframes coinRise {
    0% { opacity: 1; transform: translate(-50%, 0) scale(0.9); }
    100% { opacity: 0; transform: translate(-50%, -28px) scale(1.05); }
}

.tower-height-banner {
    position: fixed;
    top: calc(var(--safe-top) + var(--tg-content-top) + 84px);
    left: 50%;
    transform: translateX(-50%) translateY(-10px);
    padding: 12px 20px;
    border-radius: var(--radius-lg);
    background: var(--surface-dark-hud);
    border: 1px solid var(--border-strong);
    backdrop-filter: var(--blur);
    -webkit-backdrop-filter: var(--blur);
    text-align: center;
    max-width: calc(100vw - 28px);
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.25s ease, transform 0.25s ease;
    z-index: 35;
}
.tower-height-banner.show {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
}
.tower-height-meters {
    font-size: clamp(16px, 4.5vw, 18px);
    font-weight: 900;
}
.tower-height-compare {
    font-size: 12px;
    color: var(--text-muted);
    margin-top: 2px;
}
.tower-height-skip {
    font-size: 10px;
    color: var(--cyan);
    margin-top: 6px;
    text-transform: uppercase;
    letter-spacing: 0.7px;
}

/* ==========================================================================
   ГЛАВНОЕ МЕНЮ (NEO-GLASS OVERLAY + ПОЛНАЯ АДАПТАЦИЯ)
   ========================================================================== */
#start-screen {
    position: fixed;
    inset: 0;
    z-index: 20;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding-top: calc(var(--safe-top) + var(--tg-content-top) + 10px);
    padding-bottom: calc(var(--safe-bottom) + 10px);
    padding-left: var(--hud-side);
    padding-right: var(--hud-side);
    background: linear-gradient(180deg, rgba(11, 13, 23, 0.34) 0%, rgba(11, 13, 23, 0.16) 45%, rgba(11, 13, 23, 0.74) 100%);
    pointer-events: none;
}
#start-screen > * {
    pointer-events: auto;
}

.menu-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: clamp(8px, 2.2vw, 11px) clamp(10px, 3vw, 14px);
    border-radius: var(--radius-lg);
    background: var(--surface);
    border: 1px solid var(--border);
    backdrop-filter: var(--blur);
    -webkit-backdrop-filter: var(--blur);
    flex-shrink: 0;
    min-width: 0;
}
.menu-brand {
    display: flex;
    align-items: center;
    gap: clamp(8px, 2.2vw, 10px);
    min-width: 0;
    flex: 1;
}
.menu-brand > div {
    min-width: 0;
    flex: 1;
}
.menu-logo {
    width: clamp(34px, 9.5vw, 40px);
    height: clamp(34px, 9.5vw, 40px);
    border-radius: 13px;
    background: linear-gradient(135deg, var(--accent), var(--accent-2));
    display: flex;
    align-items: center;
    justify-content: center;
    color: #FFFFFF;
    flex-shrink: 0;
    box-shadow: 0 6px 18px var(--accent-glow);
}
.menu-title {
    font-size: clamp(14px, 4.1vw, 17px);
    font-weight: 900;
    letter-spacing: 0.3px;
    line-height: 1.15;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
.season-pill {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    margin-top: 2px;
    font-size: clamp(8.5px, 2.4vw, 10px);
    font-weight: 700;
    color: var(--cyan);
    line-height: 1.2;
    max-width: 100%;
}
.menu-currencies {
    display: flex;
    align-items: center;
    gap: 5px;
    flex-shrink: 0;
}
.streak-pill, .coins-pill {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: clamp(5px, 1.4vw, 6px) clamp(8px, 2.4vw, 11px);
    border-radius: 999px;
    font-size: clamp(11px, 3vw, 13px);
    font-weight: 800;
    backdrop-filter: var(--blur);
    -webkit-backdrop-filter: var(--blur);
    white-space: nowrap;
}
.streak-pill {
    background: rgba(249, 115, 22, 0.18);
    border: 1px solid rgba(249, 115, 22, 0.38);
    color: #FDBA74;
}
.coins-pill {
    background: rgba(251, 191, 36, 0.16);
    border: 1px solid rgba(251, 191, 36, 0.35);
    color: var(--gold);
}
.hidden {
    display: none !important;
}

/* Вьюпорт вкладок */
#tab-viewport {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    overflow-x: hidden;
    padding: 8px 0;
    scrollbar-width: none;
}
#tab-viewport::-webkit-scrollbar {
    display: none;
}

.tab-pane {
    display: none;
    flex-direction: column;
    gap: clamp(8px, 1.8vh, 10px);
    min-height: 100%;
}
.tab-pane.active {
    display: flex;
    animation: tabFadeIn 0.22s ease;
}
@keyframes tabFadeIn {
    from { opacity: 0; transform: translateY(6px); }
    to { opacity: 1; transform: translateY(0); }
}

#tab-play {
    justify-content: flex-start;
}

/* Баннер события */
.event-banner {
    padding: clamp(10px, 2.2vh, 12px) 14px;
    border-radius: var(--radius-md);
    background: linear-gradient(135deg, rgba(139, 92, 246, 0.25), rgba(16, 19, 34, 0.84));
    border: 1px solid rgba(255, 255, 255, 0.16);
    backdrop-filter: var(--blur);
    -webkit-backdrop-filter: var(--blur);
    cursor: pointer;
}
.event-banner-top {
    display: flex;
    align-items: center;
    gap: 10px;
}
.event-icon {
    width: 36px;
    height: 36px;
    border-radius: 11px;
    background: rgba(255, 255, 255, 0.12);
    display: flex;
    align-items: center;
    justify-content: center;
    color: #FFFFFF;
    flex-shrink: 0;
}
.event-banner-info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
}
.event-label {
    font-size: 9px;
    font-weight: 800;
    letter-spacing: 0.9px;
    text-transform: uppercase;
    color: var(--cyan);
}
.event-name {
    font-size: clamp(13px, 3.6vw, 14px);
    font-weight: 800;
}
.event-desc {
    font-size: 11px;
    color: var(--text-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
.event-badge {
    padding: 4px 9px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.14);
    font-size: 11px;
    font-weight: 800;
    flex-shrink: 0;
}
.event-progress-wrap {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 7px;
}
.event-progress-bar {
    flex: 1;
    height: 5px;
    border-radius: 99px;
    background: rgba(255, 255, 255, 0.14);
    overflow: hidden;
}
#event-progress-fill {
    height: 100%;
    width: 0%;
    background: linear-gradient(90deg, var(--cyan), var(--gold));
    border-radius: 99px;
}
#event-progress-text {
    font-size: 10px;
    font-weight: 700;
    color: var(--text-muted);
}

/* Испытание дня */
.daily-challenge-banner {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: clamp(9px, 2vh, 11px) 13px;
    border-radius: var(--radius-md);
    background: var(--surface);
    border: 1px solid var(--border);
    backdrop-filter: var(--blur);
    -webkit-backdrop-filter: var(--blur);
}
.daily-challenge-banner.played {
    opacity: 0.72;
}
.daily-height-duel {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 10px 13px;
    border-radius: var(--radius-md);
    border: 1px solid rgba(56, 189, 248, 0.32);
    background: linear-gradient(135deg, rgba(56, 189, 248, 0.16), rgba(139, 92, 246, 0.14));
}
.daily-height-duel-copy {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
}
.daily-height-duel-label {
    color: #7DD3FC;
    font-size: 9px;
    font-weight: 900;
    letter-spacing: 0.8px;
}
.daily-height-duel-target {
    color: var(--text);
    font-size: 12px;
    font-weight: 800;
}
.daily-height-duel-btn {
    border: none;
    border-radius: 10px;
    padding: 7px 11px;
    background: linear-gradient(135deg, #38BDF8, #8B5CF6);
    color: #FFFFFF;
    font-family: inherit;
    font-size: 11px;
    font-weight: 900;
    cursor: pointer;
}
.daily-icon {
    width: 36px;
    height: 36px;
    border-radius: 11px;
    background: rgba(251, 191, 36, 0.15);
    color: var(--gold);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}
.daily-info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
}
.daily-label {
    font-size: 9px;
    font-weight: 800;
    letter-spacing: 0.8px;
    color: var(--gold);
    text-transform: uppercase;
}
.daily-name {
    font-size: clamp(13px, 3.6vw, 14px);
    font-weight: 800;
}
.daily-desc {
    font-size: 11px;
    color: var(--text-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
.daily-play-btn {
    padding: 8px 12px;
    border-radius: 11px;
    border: none;
    background: linear-gradient(135deg, var(--gold), var(--orange));
    color: #0B0D17;
    font-family: inherit;
    font-size: 11px;
    font-weight: 900;
    cursor: pointer;
    flex-shrink: 0;
}
.daily-play-btn:disabled {
    background: rgba(16, 185, 129, 0.22);
    color: var(--success);
}

/* Основные режимы */
.main-modes {
    display: flex;
    flex-direction: column;
    gap: clamp(6px, 1.5vh, 8px);
}
.mode-btn {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 11px;
    padding: clamp(10px, 2.2vh, 13px) 14px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border);
    background: var(--surface);
    backdrop-filter: var(--blur);
    -webkit-backdrop-filter: var(--blur);
    color: var(--text);
    font-family: inherit;
    text-align: left;
    cursor: pointer;
    transition: transform 0.15s ease, background 0.2s ease, border-color 0.2s ease;
}
.mode-btn:active {
    transform: scale(0.98);
}
.mode-btn.primary-mode {
    background: linear-gradient(135deg, rgba(139, 92, 246, 0.42), rgba(99, 102, 241, 0.28));
    border-color: rgba(167, 139, 250, 0.45);
    box-shadow: 0 10px 28px rgba(139, 92, 246, 0.25);
}
.mode-btn.time-mode {
    background: linear-gradient(135deg, rgba(6, 182, 212, 0.24), rgba(16, 19, 34, 0.78));
    border-color: rgba(34, 211, 238, 0.32);
}
.mode-icon {
    width: 38px;
    height: 38px;
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.12);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}
.mode-info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
}
.mode-name {
    font-size: clamp(14px, 3.8vw, 15px);
    font-weight: 900;
    letter-spacing: 0.4px;
}
.mode-desc {
    font-size: 11px;
    color: var(--text-muted);
    margin-top: 1px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
.mode-arrow {
    color: var(--text-muted);
    display: flex;
    flex-shrink: 0;
}

/* Мини-режимы */
.mini-modes-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: clamp(6px, 2vw, 8px);
}
.mini-mode-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 5px;
    padding: clamp(9px, 1.8vh, 11px) 6px;
    border-radius: var(--radius-md);
    background: var(--surface);
    border: 1px solid var(--border);
    backdrop-filter: var(--blur);
    -webkit-backdrop-filter: var(--blur);
    color: var(--text);
    font-family: inherit;
    cursor: pointer;
    min-width: 0;
    transition: transform 0.15s ease, background 0.2s ease;
}
.mini-mode-btn:active {
    transform: scale(0.96);
    background: var(--surface-hover);
}
.mini-mode-icon {
    color: var(--cyan);
    display: flex;
}
.mini-mode-name {
    font-size: clamp(10px, 2.9vw, 12px);
    font-weight: 800;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 100%;
}

/* Нижняя навигация */
.bottom-nav {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 4px;
    padding: 5px;
    border-radius: var(--radius-lg);
    background: rgba(13, 16, 30, 0.90);
    border: 1px solid var(--border-strong);
    backdrop-filter: var(--blur);
    -webkit-backdrop-filter: var(--blur);
    flex-shrink: 0;
}
.nav-tab-btn {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 3px;
    padding: 6px 4px;
    border-radius: 14px;
    border: none;
    background: transparent;
    color: var(--text-muted);
    font-family: inherit;
    font-size: clamp(10px, 2.8vw, 11px);
    font-weight: 700;
    cursor: pointer;
    transition: color 0.2s ease, background 0.2s ease;
}
.nav-tab-btn.active {
    background: rgba(139, 92, 246, 0.24);
    color: #FFFFFF;
}
.nav-badge {
    position: absolute;
    top: 3px;
    right: 12px;
    min-width: 16px;
    height: 16px;
    padding: 0 4px;
    border-radius: 999px;
    background: var(--danger);
    color: #FFFFFF;
    font-size: 10px;
    font-weight: 900;
    display: flex;
    align-items: center;
    justify-content: center;
}

/* ==========================================================================
   МАГАЗИН, БОЕВОЙ ПРОПУСК, ЗАДАНИЯ И ПРОФИЛЬ
   ========================================================================== */
.shop-section, .tasks-section, .profile-card {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: clamp(10px, 2.8vw, 12px);
    border-radius: var(--radius-lg);
    background: var(--surface);
    border: 1px solid var(--border);
    backdrop-filter: var(--blur);
    -webkit-backdrop-filter: var(--blur);
}

.shop-tabs {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px;
    background: rgba(255, 255, 255, 0.05);
    padding: 4px;
    border-radius: 13px;
}
.shop-tab {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 8px;
    border: none;
    border-radius: 10px;
    background: transparent;
    color: var(--text-muted);
    font-family: inherit;
    font-size: 12px;
    font-weight: 800;
    cursor: pointer;
}
.shop-tab.active {
    background: var(--accent);
    color: #FFFFFF;
}
.shop-progress {
    font-size: 12px;
    font-weight: 700;
    color: var(--text-muted);
    text-align: center;
}

/* 3D-примерочная в магазине */
.shop-preview-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 8px 12px;
    border-radius: var(--radius-md);
    background: rgba(124, 58, 237, 0.22);
    border: 1px solid rgba(167, 139, 250, 0.5);
    font-size: 12px;
    font-weight: 800;
    color: #EDE9FE;
}
.shop-preview-reset {
    padding: 4px 10px;
    border-radius: 8px;
    border: none;
    background: rgba(255, 255, 255, 0.14);
    color: #FFFFFF;
    font-family: inherit;
    font-size: 11px;
    font-weight: 800;
    cursor: pointer;
}
.skin-item.previewing {
    border-color: #38BDF8;
    box-shadow: 0 0 16px rgba(56, 189, 248, 0.28);
}

.shop-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.skin-shard-counter {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    width: 100%;
    margin-top: 5px;
    color: var(--text-muted);
    font-size: 10px;
    font-weight: 700;
}
.skin-shard-counter.ready {
    color: #FDE68A;
    animation: shardReadyPulse 1.2s ease-in-out infinite;
}
.skin-forge-btn {
    padding: 7px 11px;
    border: none;
    border-radius: 10px;
    background: linear-gradient(135deg, var(--gold), var(--orange));
    color: #0B0D17;
    font-family: inherit;
    font-size: 11px;
    font-weight: 800;
    cursor: pointer;
    flex-shrink: 0;
}

.skin-drop-reveal {
    position: fixed;
    inset: 0;
    z-index: 10040;
    display: grid;
    place-items: center;
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
}
.skin-drop-reveal.open {
    opacity: 1;
    visibility: visible;
    pointer-events: auto;
}
.skin-drop-backdrop {
    position: absolute;
    inset: 0;
    background: rgba(2, 6, 23, .78);
    backdrop-filter: blur(8px);
}
.skin-drop-card {
    position: relative;
    width: min(310px, calc(100vw - 32px));
    max-height: min(88dvh, 620px);
    overflow-x: hidden;
    overflow-y: auto;
    scrollbar-width: thin;
    scrollbar-color: rgba(255,255,255,.25) transparent;
    border: 1px solid var(--border-strong);
    border-radius: var(--radius-xl);
    padding: clamp(16px, 4vw, 20px) clamp(14px, 3.8vw, 18px);
    text-align: center;
    background: radial-gradient(circle at 50% 20%, rgba(168,85,247,.28), transparent 55%), var(--surface-solid);
    box-shadow: 0 24px 60px rgba(0, 0, 0, 0.65);
    transform: scale(.72) rotateX(14deg);
}
.skin-drop-reveal.open .skin-drop-card {
    animation: skinDropIn .72s cubic-bezier(.16,1.25,.3,1) forwards;
}
.skin-drop-reveal.closing .skin-drop-card {
    animation: skinDropOut .32s ease forwards;
}
.skin-drop-rays {
    position: absolute;
    width: 230px;
    height: 230px;
    left: 50%;
    top: 12px;
    transform: translateX(-50%);
    border-radius: 50%;
    background: repeating-conic-gradient(from 0deg, rgba(255,215,61,.32) 0 8deg, transparent 8deg 18deg);
    opacity: .65;
    animation: dropRaysSpin 10s linear infinite;
    pointer-events: none;
}
.skin-drop-preview {
    position: relative;
    width: 120px;
    height: 120px;
    margin: 8px auto 14px;
    border: 3px solid rgba(255,255,255,.5);
    border-radius: 28px;
    box-shadow: 0 0 35px rgba(255,255,255,.22), inset 0 0 30px rgba(255,255,255,.16);
    animation: skinPreviewFloat 2.2s ease-in-out infinite;
}
.skin-drop-rarity {
    display: inline-block;
    margin-bottom: 5px;
    font-size: 11px;
    font-weight: 900;
    letter-spacing: 0.6px;
}
.skin-drop-title {
    margin: 2px 0 5px;
    font-size: clamp(17px, 4.6vw, 19px);
    font-weight: 900;
}
.skin-drop-meta {
    min-height: 18px;
    margin-bottom: 14px;
    color: var(--text-muted);
    font-size: 13px;
    line-height: 1.45;
}

@keyframes shardReadyPulse {
    50% { filter: brightness(1.35); transform: translateY(-1px); }
}
@keyframes skinDropIn {
    0% { opacity: 0; transform: scale(.72) rotateX(14deg) translateY(35px); }
    65% { opacity: 1; transform: scale(1.06) rotateX(0) translateY(-4px); }
    100% { opacity: 1; transform: scale(1) rotateX(0) translateY(0); }
}
@keyframes skinDropOut {
    to { opacity: 0; transform: scale(.86) translateY(25px); }
}
@keyframes dropRaysSpin { to { transform: translateX(-50%) rotate(360deg); } }
@keyframes skinPreviewFloat {
    50% { transform: translateY(-8px) rotate(2deg); }
}

.skin-item, .cosmetic-card, .shop-tab {
    transition: transform .18s ease, border-color .18s ease, box-shadow .18s ease, background .18s ease;
}
.skin-item:hover, .cosmetic-card:hover { transform: translateY(-2px); }
.shop-tab:active { transform: scale(.96); }

.shop-rarity-header {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 5px 10px;
    margin-top: 4px;
    border-radius: 10px;
    font-size: 11px;
    font-weight: 900;
    letter-spacing: 0.6px;
    text-transform: uppercase;
    background: rgba(255, 255, 255, 0.04);
    border-left: 3px solid rgba(148, 163, 184, 0.5);
    color: #CBD5E1;
}
.shop-rarity-header.rarity-rare {
    border-left-color: #38BDF8;
    color: #7DD3FC;
    background: rgba(56, 189, 248, 0.08);
}
.shop-rarity-header.rarity-epic {
    border-left-color: #C084FC;
    color: #E9D5FF;
    background: rgba(192, 132, 252, 0.10);
}
.shop-rarity-header.rarity-legendary {
    border-left-color: #FBBF24;
    color: #FDE68A;
    background: rgba(251, 191, 36, 0.12);
}

.skin-item.rarity-card-rare {
    border-color: rgba(56, 189, 248, 0.28);
}
.skin-item.rarity-card-epic {
    border-color: rgba(192, 132, 252, 0.34);
    background: linear-gradient(135deg, rgba(88, 28, 135, 0.16), rgba(255, 255, 255, 0.03));
}
.skin-item.rarity-card-legendary {
    border-color: rgba(251, 191, 36, 0.45);
    background: linear-gradient(135deg, rgba(251, 191, 36, 0.14), rgba(244, 63, 94, 0.08));
}

.skin-name-row {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
}
.rarity-pill {
    font-size: 9px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.4px;
    padding: 2px 6px;
    border-radius: 6px;
    background: rgba(148, 163, 184, 0.16);
    color: #CBD5E1;
}
.rarity-pill.rarity-rare {
    background: rgba(56, 189, 248, 0.18);
    color: #7DD3FC;
}
.rarity-pill.rarity-epic {
    background: rgba(192, 132, 252, 0.22);
    color: #E9D5FF;
}
.rarity-pill.rarity-legendary {
    background: rgba(251, 191, 36, 0.24);
    color: #FDE68A;
}

.skin-item, .upgrade-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 10px;
    border-radius: var(--radius-md);
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid var(--border);
    cursor: pointer;
}
.skin-info {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    flex: 1;
}
.cosmetic-card {
    align-items: center;
}
.cosmetic-card > .cosmetic-preview {
    width: 48px;
    height: 48px;
    border-radius: 13px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex: 0 0 48px;
}
.cosmetic-card > .skin-info {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;
    gap: 3px;
    min-width: 0;
}
.cosmetic-card .skin-name-row {
    min-width: 0;
}
.cosmetic-card .skin-name {
    font-family: inherit;
    font-size: 13px;
    line-height: 1.15;
    font-weight: 800;
}
.cosmetic-card .cosmetic-desc {
    display: block;
    color: var(--text-muted);
    font-family: inherit;
    font-size: 11px;
    line-height: 1.35;
    font-weight: 500;
}
.cosmetic-card .rarity-pill {
    font-family: inherit;
    font-size: 9px;
    line-height: 1;
    font-weight: 800;
}
.cosmetic-card .skin-mods,
.cosmetic-card .skin-mod-chip {
    font-family: inherit;
}
.cosmetic-evolution,
.skin-evolution {
    display: flex;
    flex-wrap: wrap;
    gap: 3px 8px;
    color: #A78BFA;
    font-size: 9px;
    font-weight: 800;
    line-height: 1.25;
}
.skin-evolution span.unlocked,
.cosmetic-evolution span.unlocked {
    color: #FDE68A;
}
.skin-evolution-buy {
    display: flex;
    justify-content: flex-end;
    margin-top: 5px;
}
.skin-evolution-buy button {
    border: 1px solid rgba(251,191,36,.55);
    border-radius: 9px;
    background: linear-gradient(135deg, rgba(251,191,36,.28), rgba(168,85,247,.20));
    color: #FFF7CC;
    font-family: inherit;
    font-size: 10px;
    font-weight: 900;
    padding: 6px 8px;
}
.skin-evolution-buy button:disabled {
    opacity: .45;
}
.skin-evolution-buy span {
    color: var(--text-muted);
    font-size: 10px;
    font-weight: 800;
}
.skin-preview {
    position: relative;
    width: 40px;
    height: 40px;
    border-radius: 12px;
    border: 1.5px solid rgba(255, 255, 255, 0.35);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}
.skin-effect-badge {
    color: #FFFFFF;
    filter: drop-shadow(0 1px 4px rgba(0, 0, 0, 0.6));
}
.skin-details {
    display: flex;
    flex-direction: column;
    gap: 3px;
    min-width: 0;
}
.skin-name {
    font-size: 13px;
    font-weight: 800;
}
.skin-mods {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
}
.skin-mod-chip {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    padding: 2px 6px;
    border-radius: 6px;
    background: rgba(16, 185, 129, 0.16);
    color: #6EE7B7;
    font-size: 10px;
    font-weight: 700;
}
.skin-mod-chip.warn {
    background: rgba(244, 63, 94, 0.18);
    color: #FDA4AF;
}
.skin-colors {
    display: flex;
    gap: 4px;
    margin-top: 2px;
}
.skin-colors span {
    width: 11px;
    height: 11px;
    border-radius: 50%;
    border: 1px solid rgba(255, 255, 255, 0.35);
}

.skin-item button, .upgrade-buy-btn {
    padding: 7px 11px;
    border-radius: 10px;
    border: none;
    font-family: inherit;
    font-size: 11px;
    line-height: 1.15;
    font-weight: 800;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    flex-shrink: 0;
}
.skin-item button.equipped {
    background: rgba(16, 185, 129, 0.2);
    color: var(--success);
}
.skin-item button.equip {
    background: rgba(255, 255, 255, 0.14);
    color: var(--text);
}
.skin-item button.buy, .upgrade-buy-btn:not(.locked):not(.maxed) {
    background: linear-gradient(135deg, var(--gold), var(--orange));
    color: #0B0D17;
}
.skin-item button.locked, .upgrade-buy-btn.locked {
    background: rgba(255, 255, 255, 0.07);
    color: var(--text-muted);
    opacity: 0.65;
}
.upgrade-buy-btn.maxed {
    background: rgba(139, 92, 246, 0.25);
    color: #DDD6FE;
}

.upgrade-icon {
    width: 38px;
    height: 38px;
    border-radius: 11px;
    background: rgba(139, 92, 246, 0.18);
    color: #C4B5FD;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}
.upgrade-info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 3px;
}
.upgrade-head {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
}
.upgrade-name {
    font-size: 13px;
    font-weight: 800;
}
.upgrade-bonus {
    font-size: 10px;
    font-weight: 800;
    color: var(--cyan);
}
.upgrade-desc {
    font-size: 11px;
    color: var(--text-muted);
}
.upgrade-pips {
    display: flex;
    gap: 4px;
    margin-top: 2px;
}
.upgrade-pip {
    width: 15px;
    height: 4px;
    border-radius: 99px;
    background: rgba(255, 255, 255, 0.14);
}
.upgrade-pip.filled {
    background: var(--gold);
}
.upgrade-tree-node {
    position: relative;
    padding-left: 26px;
}
.upgrade-tree-link {
    position: absolute;
    left: 8px;
    color: var(--accent);
    font-size: 12px;
    font-weight: 900;
}

/* Баннер Боевого пропуска */
.bp-banner {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 11px;
    padding: 12px 13px;
    border-radius: var(--radius-md);
    border: 1px solid rgba(251, 191, 36, 0.42);
    background: linear-gradient(135deg, rgba(139, 92, 246, 0.28), rgba(251, 191, 36, 0.14));
    color: var(--text);
    font-family: inherit;
    text-align: left;
    cursor: pointer;
}
.bp-banner-icon {
    width: 40px;
    height: 40px;
    border-radius: 12px;
    background: rgba(251, 191, 36, 0.18);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}
.bp-banner-info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
}
.bp-banner-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
}
.bp-banner-title {
    font-size: 13px;
    font-weight: 900;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
.bp-banner-lvl {
    font-size: 11px;
    font-weight: 800;
    color: var(--gold);
    flex-shrink: 0;
}
.bp-banner-bar {
    width: 100%;
    height: 5px;
    border-radius: 99px;
    background: rgba(255, 255, 255, 0.14);
    overflow: hidden;
}
.bp-banner-fill {
    height: 100%;
    width: 0%;
    background: linear-gradient(90deg, var(--gold), var(--cyan));
    border-radius: 99px;
    transition: width 0.25s ease;
}
.bp-banner-sub {
    font-size: 11px;
    color: var(--text-muted);
}

/* Быстрые баннеры заданий */
.tasks-quick-banners {
    display: flex;
    flex-direction: column;
    gap: 8px;
}
.wheel-banner, .minigames-banner, .chest-banner {
    position: relative;
    width: 100%;
    display: flex;
    align-items: center;
    gap: 11px;
    padding: 11px 13px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border);
    background: rgba(255, 255, 255, 0.05);
    color: var(--text);
    font-family: inherit;
    text-align: left;
    cursor: pointer;
}
.wheel-banner-icon {
    width: 38px;
    height: 38px;
    border-radius: 12px;
    background: rgba(139, 92, 246, 0.22);
    color: #DDD6FE;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}
.wheel-banner-info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
}
.wheel-banner-title {
    font-size: 13px;
    font-weight: 800;
}
.wheel-banner-desc {
    font-size: 11px;
    color: var(--text-muted);
}
.notif-dot {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: var(--success);
    box-shadow: 0 0 10px var(--success);
    flex-shrink: 0;
}
.chest-count-badge {
    min-width: 24px;
    height: 24px;
    padding: 0 7px;
    border-radius: 999px;
    background: var(--gold);
    color: #0B0D17;
    font-size: 12px;
    font-weight: 900;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}

.missions-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-top: 4px;
}
.missions-title {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 14px;
    font-weight: 800;
}
.missions-timer {
    font-size: 11px;
    color: var(--text-muted);
}
.reroll-btn {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 6px 10px;
    border-radius: 10px;
    border: 1px solid var(--border);
    background: rgba(255, 255, 255, 0.08);
    color: var(--gold);
    font-family: inherit;
    font-size: 11px;
    font-weight: 800;
    cursor: pointer;
    flex-shrink: 0;
}
.reroll-btn:disabled {
    opacity: 0.45;
}
.missions-stats-row {
    display: flex;
    justify-content: space-between;
    font-size: 11px;
    color: var(--text-muted);
}
.missions-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
}
.mission-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px;
    border-radius: var(--radius-md);
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid var(--border);
}
.mission-item.completed {
    border-color: rgba(16, 185, 129, 0.45);
    background: rgba(16, 185, 129, 0.08);
}
.mission-icon {
    width: 34px;
    height: 34px;
    border-radius: 10px;
    background: rgba(255, 255, 255, 0.08);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}
.mission-info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
}
.mission-text {
    font-size: 12px;
    font-weight: 700;
}
.mission-progress-bar {
    height: 5px;
    border-radius: 99px;
    background: rgba(255, 255, 255, 0.12);
    overflow: hidden;
}
.mission-progress-fill {
    height: 100%;
    background: linear-gradient(90deg, var(--accent), var(--cyan));
    border-radius: 99px;
}
.mission-progress-text {
    font-size: 10px;
    color: var(--text-muted);
}
.mission-reward {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 5px;
    flex-shrink: 0;
}
.mission-reward-text {
    font-size: 11px;
    font-weight: 800;
    color: var(--gold);
}
.mission-claim-btn {
    padding: 5px 10px;
    border-radius: 8px;
    border: none;
    background: var(--success);
    color: #06281E;
    font-family: inherit;
    font-size: 10px;
    font-weight: 900;
    cursor: pointer;
}
.mission-claimed-badge {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    font-size: 11px;
    font-weight: 700;
    color: var(--success);
}

/* Профиль */
.profile-level-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
}
.profile-level-badge {
    font-size: 16px;
    font-weight: 900;
    color: #DDD6FE;
}
.prestige-profile-badge {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 4px 10px;
    border-radius: 999px;
    background: rgba(251, 191, 36, 0.18);
    border: 1px solid rgba(251, 191, 36, 0.4);
    color: var(--gold);
    font-size: 12px;
    font-weight: 800;
}
.xp-bar, .prestige-bar {
    height: 7px;
    border-radius: 99px;
    background: rgba(255, 255, 255, 0.12);
    overflow: hidden;
}
.xp-fill, #prestige-progress-fill {
    height: 100%;
    width: 0%;
    background: linear-gradient(90deg, var(--accent), var(--cyan));
    border-radius: 99px;
    transition: width 0.3s ease;
}
.xp-text, .prestige-progress-text {
    font-size: 11px;
    color: var(--text-muted);
    text-align: center;
}

.profile-title-row {
    display: flex;
    justify-content: center;
    margin: 2px 0;
}
.profile-title-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 14px;
    border-radius: 999px;
    border: 1px solid var(--border-strong);
    background: rgba(255, 255, 255, 0.07);
    color: var(--text);
    font-family: inherit;
    font-size: 12px;
    font-weight: 800;
    cursor: pointer;
    transition: transform 0.15s ease, background 0.2s ease;
}
.profile-title-badge:active {
    transform: scale(0.96);
}
.profile-title-badge.rarity-rare {
    border-color: rgba(56, 189, 248, 0.5);
    color: #7DD3FC;
}
.profile-title-badge.rarity-epic {
    border-color: rgba(192, 132, 252, 0.55);
    color: #E9D5FF;
}
.profile-title-badge.rarity-legendary {
    border-color: rgba(251, 191, 36, 0.65);
    background: rgba(251, 191, 36, 0.14);
    color: #FDE68A;
}
.profile-title-edit {
    display: inline-flex;
    opacity: 0.7;
}

.profile-stats-card {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 12px;
    border-radius: var(--radius-md);
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid var(--border);
}
.profile-height-hero {
    text-align: center;
    padding-bottom: 8px;
    border-bottom: 1px solid var(--border);
}
.profile-height-label {
    font-size: 10px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.7px;
    color: var(--text-muted);
}
.profile-height-val {
    font-size: 22px;
    font-weight: 900;
    color: var(--cyan);
    margin-top: 2px;
}
.profile-height-sub {
    font-size: 11px;
    color: var(--text-muted);
    margin-top: 2px;
}
.profile-stats-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
}
.pstat-item {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 8px 10px;
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.06);
    min-width: 0;
}
.pstat-val {
    font-size: 14px;
    font-weight: 900;
    color: var(--text);
}
.pstat-label {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 10px;
    font-weight: 700;
    color: var(--text-muted);
}

.prestige-section {
    flex-direction: column;
    gap: 7px;
    padding: 10px;
    border-radius: var(--radius-md);
    background: rgba(251, 191, 36, 0.08);
    border: 1px solid rgba(251, 191, 36, 0.25);
}
.prestige-head {
    display: flex;
    justify-content: space-between;
    font-size: 12px;
}
.prestige-bonus-text {
    font-size: 11px;
    color: var(--gold);
}

.profile-actions-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
}
.profile-action-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    padding: 11px 10px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border);
    background: rgba(255, 255, 255, 0.06);
    color: var(--text);
    font-family: inherit;
    font-size: 12px;
    font-weight: 800;
    cursor: pointer;
}
.profile-action-btn:active {
    background: var(--surface-hover);
}

/* ==========================================================================
   МОДАЛКИ
   ========================================================================== */
.screen.modal {
    position: fixed;
    inset: 0;
    z-index: 60;
    display: none;
    align-items: center;
    justify-content: center;
    padding: calc(var(--safe-top) + 14px) clamp(12px, 4vw, 18px) calc(var(--safe-bottom) + 14px);
    background: rgba(6, 8, 16, 0.76);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
}
.screen.modal.open {
    display: flex;
}

.modal-content {
    position: relative;
    width: 100%;
    max-width: 430px;
    max-height: 88dvh;
    overflow-y: auto;
    padding: clamp(16px, 4vw, 20px) clamp(14px, 3.8vw, 18px);
    border-radius: var(--radius-xl);
    background: var(--surface-solid);
    border: 1px solid var(--border-strong);
    box-shadow: 0 24px 60px rgba(0, 0, 0, 0.65);
    display: flex;
    flex-direction: column;
    gap: 11px;
    scrollbar-width: none;
}
.modal-content::-webkit-scrollbar {
    display: none;
}
.modal-content h2 {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    font-size: clamp(17px, 4.6vw, 19px);
    font-weight: 900;
    text-align: center;
}
.modal-content p {
    font-size: 13px;
    color: var(--text-muted);
    text-align: center;
    line-height: 1.45;
}
.modal-section-title {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.7px;
    color: var(--text-muted);
}

/* Модалка Боевого пропуска */
.bp-modal-content {
    max-width: 450px;
}
.bp-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
}
.bp-modal-season {
    font-size: clamp(14px, 4vw, 16px);
    font-weight: 900;
}
.bp-modal-dates {
    font-size: 11px;
    color: var(--text-muted);
    margin-top: 2px;
}
.bp-level-pill {
    padding: 5px 11px;
    border-radius: 999px;
    background: rgba(251, 191, 36, 0.18);
    border: 1px solid rgba(251, 191, 36, 0.45);
    color: var(--gold);
    font-size: 12px;
    font-weight: 900;
    flex-shrink: 0;
}
.bp-stars-box {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 10px 12px;
    border-radius: var(--radius-md);
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid var(--border);
}
.bp-stars-row {
    display: flex;
    justify-content: space-between;
    font-size: 11px;
    font-weight: 800;
}
.bp-stars-bar {
    height: 7px;
    border-radius: 99px;
    background: rgba(255, 255, 255, 0.12);
    overflow: hidden;
}
.bp-stars-fill {
    height: 100%;
    width: 0%;
    background: linear-gradient(90deg, var(--gold), var(--cyan));
    border-radius: 99px;
}
.bp-premium-card {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 11px 12px;
    border-radius: var(--radius-md);
    background: linear-gradient(135deg, rgba(251, 191, 36, 0.14), rgba(139, 92, 246, 0.18));
    border: 1px solid rgba(251, 191, 36, 0.38);
}
.bp-premium-info {
    flex: 1;
    min-width: 0;
}
.bp-premium-title {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 13px;
    font-weight: 900;
    color: #FDE68A;
}
.bp-premium-desc {
    font-size: 10px;
    color: var(--text-muted);
    line-height: 1.35;
    margin-top: 3px;
}
.bp-buy-btn {
    padding: 8px 12px;
    border-radius: 11px;
    border: none;
    background: linear-gradient(135deg, var(--gold), var(--orange));
    color: #0B0D17;
    font-family: inherit;
    font-size: 11px;
    font-weight: 900;
    cursor: pointer;
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    gap: 4px;
}
.bp-buy-btn.unlocked {
    background: rgba(16, 185, 129, 0.22);
    color: var(--success);
}
.bp-buy-btn:disabled:not(.unlocked) {
    opacity: 0.5;
    cursor: not-allowed;
}
.bp-subtabs {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px;
    background: rgba(255, 255, 255, 0.05);
    padding: 4px;
    border-radius: 12px;
}
.bp-subtab {
    padding: 7px;
    border: none;
    border-radius: 9px;
    background: transparent;
    color: var(--text-muted);
    font-family: inherit;
    font-size: 12px;
    font-weight: 800;
    cursor: pointer;
}
.bp-subtab.active {
    background: var(--accent);
    color: #FFFFFF;
}
.bp-claim-all-btn {
    padding: 9px 14px;
    font-size: 12px;
}
.bp-rewards-list, .bp-tasks-list {
    display: flex;
    flex-direction: column;
    gap: 7px;
    max-height: 36dvh;
    overflow-y: auto;
    scrollbar-width: none;
}
.bp-rewards-list::-webkit-scrollbar, .bp-tasks-list::-webkit-scrollbar {
    display: none;
}
.bp-level-card {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 9px 10px;
    border-radius: var(--radius-md);
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid var(--border);
}
.bp-level-card.reached {
    border-color: rgba(139, 92, 246, 0.35);
}
.bp-level-top {
    display: flex;
    justify-content: space-between;
    font-size: 11px;
    font-weight: 800;
    color: var(--text-muted);
}
.bp-tracks-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px;
}
.bp-slot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    padding: 7px 8px;
    border-radius: 10px;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.08);
    font-size: 11px;
    min-width: 0;
}
.bp-slot.prem {
    border-color: rgba(251, 191, 36, 0.25);
}
.bp-slot-label {
    font-weight: 700;
    line-height: 1.25;
    min-width: 0;
    overflow-wrap: anywhere;
}
.bp-slot-btn {
    padding: 4px 8px;
    border-radius: 7px;
    border: none;
    font-family: inherit;
    font-size: 10px;
    font-weight: 900;
    cursor: pointer;
    flex-shrink: 0;
}
.bp-slot-btn.claim {
    background: var(--success);
    color: #06281E;
}
.bp-slot-btn.done {
    background: rgba(16, 185, 129, 0.16);
    color: var(--success);
}
.bp-slot-btn.locked {
    background: rgba(255, 255, 255, 0.07);
    color: var(--text-muted);
}

.btn-primary, .btn-secondary, .btn-accent {
    width: 100%;
    padding: 12px 16px;
    border-radius: var(--radius-md);
    border: none;
    font-family: inherit;
    font-size: 13px;
    font-weight: 900;
    letter-spacing: 0.5px;
    text-transform: uppercase;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    transition: transform 0.15s ease, opacity 0.2s ease;
}
.btn-primary:active, .btn-secondary:active, .btn-accent:active {
    transform: scale(0.97);
}
.btn-primary {
    background: linear-gradient(135deg, var(--accent), var(--accent-2));
    color: #FFFFFF;
    box-shadow: 0 8px 24px var(--accent-glow);
}
.btn-primary:disabled {
    opacity: 0.45;
    cursor: not-allowed;
}
.btn-accent {
    background: linear-gradient(135deg, var(--gold), var(--orange));
    color: #0B0D17;
}
.btn-secondary {
    background: rgba(255, 255, 255, 0.08);
    color: var(--text);
    border: 1px solid var(--border);
}

/* Game Over */
.new-record-badge {
    align-self: center;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 4px 12px;
    border-radius: 999px;
    background: rgba(251, 191, 36, 0.2);
    border: 1px solid rgba(251, 191, 36, 0.5);
    color: var(--gold);
    font-size: 11px;
    font-weight: 900;
}
.final-score {
    font-size: clamp(40px, 11vw, 52px);
    font-weight: 900;
    text-align: center;
    line-height: 1;
}
.game-over-height {
    font-size: 12px;
    color: var(--cyan);
    text-align: center;
    font-weight: 700;
}
.game-over-rewards {
    display: flex;
    justify-content: center;
    gap: 12px;
    font-size: 12px;
    font-weight: 800;
    color: var(--gold);
    flex-wrap: wrap;
}

.duel-result-box {
    padding: 10px 12px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border);
    text-align: center;
}
.duel-result-box.win {
    background: rgba(16, 185, 129, 0.15);
    border-color: rgba(16, 185, 129, 0.45);
}
.duel-result-box.draw {
    background: rgba(251, 191, 36, 0.14);
    border-color: rgba(251, 191, 36, 0.42);
}
.duel-result-box.lose {
    background: rgba(244, 63, 94, 0.14);
    border-color: rgba(244, 63, 94, 0.42);
}
.duel-result-title {
    font-size: 13px;
    font-weight: 900;
}
.duel-result-sub {
    font-size: 11px;
    color: var(--text-muted);
    margin-top: 2px;
}

.gamble-box {
    display: flex;
    flex-direction: column;
    gap: 6px;
}
.gamble-btn {
    width: 100%;
    padding: 10px 14px;
    border-radius: var(--radius-md);
    border: 1px solid rgba(251, 191, 36, 0.45);
    background: rgba(251, 191, 36, 0.15);
    color: var(--gold);
    font-family: inherit;
    font-size: 12px;
    font-weight: 800;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
}
.gamble-btn.rolling {
    animation: pulseGamble 0.35s ease infinite alternate;
}
@keyframes pulseGamble {
    from { transform: scale(0.98); }
    to { transform: scale(1.02); }
}
.gamble-result {
    font-size: 11px;
    font-weight: 700;
    text-align: center;
}
.gamble-result.win {
    color: var(--success);
}
.gamble-result.lose {
    color: var(--danger);
}

/* Входящая дуэль */
.duel-invite-badge {
    align-self: center;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 4px 12px;
    border-radius: 999px;
    background: rgba(244, 63, 94, 0.18);
    border: 1px solid rgba(244, 63, 94, 0.45);
    color: #FDA4AF;
    font-size: 11px;
    font-weight: 900;
}
.duel-invite-stats {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
}
.duel-stat-pill {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    padding: 9px;
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid var(--border);
}
.duel-stat-label {
    font-size: 10px;
    color: var(--text-muted);
    text-transform: uppercase;
}
.duel-stat-val {
    font-size: 14px;
    font-weight: 900;
    color: var(--gold);
}
.duel-invite-note {
    font-size: 11px !important;
    color: var(--cyan) !important;
}

/* Титулы */
.titles-list {
    display: flex;
    flex-direction: column;
    gap: 7px;
    max-height: 52dvh;
    overflow-y: auto;
    scrollbar-width: none;
}
.titles-list::-webkit-scrollbar {
    display: none;
}
.title-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 9px 11px;
    border-radius: 13px;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid var(--border);
}
.title-item.equipped {
    border-color: rgba(16, 185, 129, 0.55);
    background: rgba(16, 185, 129, 0.08);
}
.title-item.locked {
    opacity: 0.6;
}
.title-item-icon {
    width: 32px;
    height: 32px;
    border-radius: 9px;
    background: rgba(255, 255, 255, 0.08);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}
.title-item-info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
}
.title-item-name {
    font-size: 13px;
    font-weight: 800;
}
.title-item-desc {
    font-size: 10px;
    color: var(--text-muted);
}
.title-select-btn {
    padding: 6px 10px;
    border-radius: 8px;
    border: none;
    background: rgba(255, 255, 255, 0.12);
    color: var(--text);
    font-family: inherit;
    font-size: 10px;
    font-weight: 800;
    cursor: pointer;
    flex-shrink: 0;
}
.title-select-btn.active {
    background: rgba(16, 185, 129, 0.22);
    color: var(--success);
}
.title-select-btn:disabled:not(.active) {
    opacity: 0.5;
    cursor: default;
}

/* Бусты и контракты */
.powerup-list, .contract-list, .ach-list, .settings-list, .minigames-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
}
.powerup-item, .contract-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px;
    border-radius: 13px;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid var(--border);
    cursor: pointer;
}
.powerup-item.active, .contract-item.active {
    border-color: var(--accent);
    background: rgba(139, 92, 246, 0.16);
}
.powerup-item.disabled, .contract-item.disabled {
    opacity: 0.45;
}
.contract-seasonal-header {
    margin-top: 6px;
    padding: 6px 10px;
    border-left: 3px solid var(--gold);
    border-radius: 8px;
    background: rgba(251, 191, 36, 0.10);
    color: #FDE68A;
    font-size: 10px;
    font-weight: 900;
    letter-spacing: 0.6px;
    text-transform: uppercase;
}
.contract-item.seasonal-contract {
    border-color: rgba(251, 191, 36, 0.32);
    background: linear-gradient(135deg, rgba(251, 191, 36, 0.10), rgba(255,255,255,.04));
}
.pw-icon, .contract-icon, .ach-icon {
    width: 34px;
    height: 34px;
    border-radius: 10px;
    background: rgba(255, 255, 255, 0.08);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}
.pw-info, .contract-info, .ach-info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
}
.pw-name, .contract-name, .ach-name {
    font-size: 13px;
    font-weight: 800;
}
.pw-desc, .contract-desc, .ach-desc {
    font-size: 11px;
    color: var(--text-muted);
}
.pw-active {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    font-size: 11px;
    font-weight: 800;
    color: var(--success);
}
.pw-count, .pw-price {
    font-size: 12px;
    font-weight: 800;
    color: var(--gold);
}
.contract-nums {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    font-size: 11px;
    font-weight: 800;
    flex-shrink: 0;
}
.contract-stake {
    color: var(--danger);
}
.contract-reward {
    color: var(--success);
}

/* Второй шанс */
.second-chance-timer {
    width: 100%;
    height: 6px;
    border-radius: 99px;
    background: rgba(255, 255, 255, 0.14);
    overflow: hidden;
}
#second-chance-timer-fill {
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, var(--danger), var(--gold));
    transform-origin: left;
}

/* Достижения и Рекорды */
.ach-progress {
    font-size: 13px;
    color: var(--gold);
}
.ach-tabs, .lb-mode-tabs {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
    min-height: 38px;
    padding: 4px 2px 6px;
    overflow-x: auto;
    overflow-y: hidden;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
}
.ach-tabs::-webkit-scrollbar, .lb-mode-tabs::-webkit-scrollbar {
    display: none;
}
.ach-tab, .lb-mode-tab {
    flex-shrink: 0;
    padding: 7px 12px;
    border-radius: 999px;
    border: 1px solid rgba(255, 255, 255, 0.16);
    background: rgba(255, 255, 255, 0.06);
    color: #CBD5E1;
    font-family: inherit;
    font-size: 11px;
    font-weight: 800;
    line-height: 1.1;
    white-space: nowrap;
    cursor: pointer;
    transition: background 0.18s ease, border-color 0.18s ease, color 0.18s ease, transform 0.12s ease;
}
.ach-tab:active, .lb-mode-tab:active {
    transform: scale(0.95);
}
.ach-tab.active, .lb-mode-tab.active {
    background: linear-gradient(135deg, var(--accent), var(--accent-2));
    border-color: rgba(196, 181, 253, 0.65);
    color: #FFFFFF;
    box-shadow: 0 4px 14px var(--accent-glow);
}
.ach-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 9px 11px;
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid var(--border);
    opacity: 0.65;
}
.ach-item.unlocked {
    opacity: 1;
    border-color: rgba(16, 185, 129, 0.4);
    background: rgba(16, 185, 129, 0.07);
}
.ach-reward-tag {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    font-size: 11px;
    font-weight: 800;
    color: var(--gold);
    flex-shrink: 0;
}

.lb-best-card {
    padding: 14px;
    border-radius: var(--radius-md);
    background: rgba(139, 92, 246, 0.14);
    border: 1px solid rgba(167, 139, 250, 0.35);
    text-align: center;
}
.lb-best-label {
    font-size: 11px;
    color: var(--text-muted);
    text-transform: uppercase;
}
.lb-best-value {
    font-size: 34px;
    font-weight: 900;
    color: var(--gold);
}
.lb-best-sub {
    font-size: 11px;
    color: var(--text-muted);
}
.lb-attempts {
    display: flex;
    flex-direction: column;
    gap: 6px;
}
.lb-attempt {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 12px;
    border-radius: 10px;
    background: rgba(255, 255, 255, 0.04);
    font-size: 12px;
}
.lb-attempt.best {
    border: 1px solid rgba(251, 191, 36, 0.45);
}
.lb-attempt-badge {
    padding: 2px 6px;
    border-radius: 6px;
    background: rgba(251, 191, 36, 0.2);
    color: var(--gold);
    font-size: 9px;
    font-weight: 900;
    margin-left: 6px;
}

/* Правила и Настройки */
.rules-scroll {
    display: flex;
    flex-direction: column;
    gap: 10px;
    max-height: 55dvh;
    overflow-y: auto;
}
.rules-block h3 {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 13px;
    font-weight: 800;
    margin-bottom: 4px;
}
.rules-block p {
    text-align: left !important;
    font-size: 12px !important;
}
.setting-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 10px 12px;
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid var(--border);
}
.setting-label {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    font-weight: 700;
}
.cloud-status {
    display: block;
    font-size: 10px;
    color: var(--text-muted);
    margin-top: 2px;
}
.toggle-btn {
    padding: 6px 12px;
    border-radius: 9px;
    border: none;
    background: var(--accent);
    color: #FFFFFF;
    font-family: inherit;
    font-size: 11px;
    font-weight: 800;
    cursor: pointer;
    flex-shrink: 0;
}
.toggle-btn[data-on="false"] {
    background: rgba(255, 255, 255, 0.12);
    color: var(--text-muted);
}

/* Админ-панель */
.admin-my-id {
    padding: 8px 12px;
    border-radius: 10px;
    background: rgba(251, 191, 36, 0.12);
    border: 1px solid rgba(251, 191, 36, 0.35);
    color: var(--gold);
    font-size: 12px;
    font-weight: 800;
    text-align: center;
}
.admin-form {
    display: flex;
    flex-direction: column;
    gap: 10px;
}
.admin-label {
    display: flex;
    flex-direction: column;
    gap: 5px;
    font-size: 11px;
    font-weight: 700;
    color: var(--text-muted);
}
.admin-id-row {
    display: flex;
    gap: 6px;
}
.admin-input {
    width: 100%;
    padding: 9px 11px;
    border-radius: 10px;
    border: 1px solid var(--border-strong);
    background: rgba(255, 255, 255, 0.06);
    color: var(--text);
    font-family: inherit;
    font-size: 13px;
    font-weight: 700;
}
.admin-mini-btn {
    padding: 0 12px;
    border-radius: 10px;
    border: 1px solid var(--border-strong);
    background: rgba(255, 255, 255, 0.1);
    color: var(--text);
    font-family: inherit;
    font-size: 11px;
    font-weight: 800;
    white-space: nowrap;
    cursor: pointer;
}
.admin-level-row {
    display: grid;
    grid-template-columns: 1.2fr 0.8fr;
    gap: 8px;
}
.admin-error {
    font-size: 12px;
    font-weight: 700;
    color: var(--danger);
    text-align: center;
    min-height: 16px;
}
.admin-result-box {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 10px;
    border-radius: 12px;
    background: rgba(16, 185, 129, 0.1);
    border: 1px solid rgba(16, 185, 129, 0.35);
}
.admin-link-output {
    width: 100%;
    padding: 8px;
    border-radius: 8px;
    border: 1px solid var(--border);
    background: rgba(0, 0, 0, 0.35);
    color: #A7F3D0;
    font-family: monospace;
    font-size: 11px;
    resize: none;
}
.admin-result-actions {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
}

/* Ежедневная награда, Сундуки, Колесо, Мини-игры, Событие, Престиж */
.daily-coins-reward, .prestige-reward-text, .chest-reward, .wheel-result {
    font-size: clamp(19px, 5.2vw, 22px);
    font-weight: 900;
    color: var(--gold);
    text-align: center;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
}
.chest-stage {
    position: relative;
    height: 96px;
    display: flex;
    align-items: center;
    justify-content: center;
}
.chest-icon {
    color: var(--gold);
    transition: transform 0.3s ease;
}
.chest-icon.shaking {
    animation: chestShake 0.45s ease-in-out infinite;
}
@keyframes chestShake {
    0%, 100% { transform: rotate(0deg) scale(1); }
    25% { transform: rotate(-8deg) scale(1.05); }
    75% { transform: rotate(8deg) scale(1.05); }
}

.wheel-wrap {
    position: relative;
    width: min(260px, 64vw, 38dvh);
    height: min(260px, 64vw, 38dvh);
    margin: 0 auto;
    display: flex;
    align-items: center;
    justify-content: center;
}
.wheel-pointer {
    position: absolute;
    top: -10px;
    left: 50%;
    transform: translateX(-50%);
    font-size: 22px;
    color: var(--gold);
    z-index: 4;
    filter: drop-shadow(0 3px 8px rgba(0, 0, 0, 0.6));
}
#wheel-canvas {
    position: static;
    width: 100%;
    height: 100%;
    border-radius: 50%;
}
.wheel-status, .minigames-status {
    font-size: 12px;
    font-weight: 700;
    color: var(--text-muted);
    text-align: center;
}

.minigame-card {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px;
    border-radius: 13px;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid var(--border);
}
.minigame-card-icon {
    width: 40px;
    height: 40px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #FFFFFF;
    flex-shrink: 0;
}
.minigame-card-info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
}
.minigame-card-name {
    font-size: 13px;
    font-weight: 800;
}
.minigame-card-desc {
    font-size: 11px;
    color: var(--text-muted);
}
.minigame-card-reward {
    font-size: 10px;
    font-weight: 700;
    color: var(--gold);
}
.minigame-play-btn {
    padding: 7px 12px;
    border-radius: 9px;
    border: none;
    background: var(--accent);
    color: #FFFFFF;
    font-family: inherit;
    font-size: 11px;
    font-weight: 800;
    cursor: pointer;
    flex-shrink: 0;
}
.minigame-stage, .minigame-result {
    flex-direction: column;
    align-items: center;
    gap: 12px;
    padding: 12px;
    border-radius: 14px;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid var(--border);
}
.minigame-result-title {
    font-size: 18px;
    font-weight: 900;
}
.minigame-result-msg {
    font-size: 12px;
    color: var(--text-muted);
    text-align: center;
}
.minigame-result-reward {
    font-size: 14px;
    font-weight: 800;
    color: var(--gold);
}

.prestige-preview-list, .event-rewards-timeline {
    display: flex;
    flex-direction: column;
    gap: 7px;
    max-height: 42dvh;
    overflow-y: auto;
}
.prestige-preview-list > div {
    padding: 9px 12px;
    border-radius: 10px;
    background: rgba(255, 255, 255, 0.05);
    font-size: 12px;
    font-weight: 800;
    color: var(--gold);
    text-align: center;
}
.event-modal-icon {
    display: flex;
    justify-content: center;
    color: var(--cyan);
}
.event-modal-dates {
    font-size: 11px;
    color: var(--text-muted);
    text-align: center;
}
.event-reward-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 9px 11px;
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid var(--border);
}
.event-reward-day {
    width: 28px;
    height: 28px;
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.1);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    font-weight: 900;
    flex-shrink: 0;
}
.event-reward-content {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
}
.event-reward-text {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 12px;
    font-weight: 800;
}
.event-reward-sub {
    font-size: 10px;
    color: var(--text-muted);
}
.event-claim-btn {
    padding: 5px 10px;
    border-radius: 8px;
    border: none;
    background: var(--success);
    color: #06281E;
    font-family: inherit;
    font-size: 10px;
    font-weight: 900;
    cursor: pointer;
    flex-shrink: 0;
}
.event-claimed-badge, .event-locked-badge {
    font-size: 10px;
    font-weight: 800;
    color: var(--text-muted);
    flex-shrink: 0;
}
.event-claimed-badge {
    color: var(--success);
}

.milestone-notification {
    position: fixed;
    top: calc(var(--safe-top) + var(--tg-content-top) + 64px);
    left: 50%;
    transform: translateX(-50%) translateY(-16px);
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 16px;
    border-radius: var(--radius-md);
    background: var(--surface-solid);
    border: 1px solid rgba(251, 191, 36, 0.5);
    box-shadow: 0 14px 36px rgba(0, 0, 0, 0.55);
    max-width: calc(100vw - 24px);
    opacity: 0;
    transition: opacity 0.3s ease, transform 0.3s ease;
    z-index: 55;
}
.milestone-notification.show {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
}
.milestone-notification-title {
    font-size: 13px;
    font-weight: 900;
    color: var(--gold);
}
.milestone-notification-desc {
    font-size: 11px;
    color: var(--text-muted);
}

/* ==========================================================================
   МЕДИА-ЗАПРОСЫ ДЛЯ УЗКИХ, НИЗКИХ И ШИРОКИХ ЭКРАНОВ
   ========================================================================== */

/* Узкие экраны (iPhone SE, 320px–374px) */
@media (max-width: 374px) {
    .menu-header {
        padding: 7px 10px;
        gap: 6px;
    }
    .menu-logo {
        width: 32px;
        height: 32px;
        border-radius: 10px;
    }
    .menu-title {
        font-size: 13px;
    }
    .season-pill {
        font-size: 8.5px;
    }
    .streak-pill, .coins-pill {
        padding: 4px 7px;
        font-size: 10.5px;
    }
    .bp-tracks-row {
        grid-template-columns: 1fr;
    }
    .profile-stats-grid {
        grid-template-columns: 1fr 1fr;
        gap: 6px;
    }
    .pstat-item {
        padding: 7px 8px;
    }
    #quests {
        max-width: 144px;
    }
}

/* Короткие экраны по высоте (iPhone SE, старые Android, альбомная ориентация) */
@media (max-height: 690px) {
    #start-screen {
        padding-top: calc(var(--safe-top) + var(--tg-content-top) + 6px);
        padding-bottom: calc(var(--safe-bottom) + 6px);
    }
    .event-banner, .daily-challenge-banner {
        padding: 8px 11px;
    }
    .mode-btn {
        padding: 9px 12px;
    }
    .mode-icon {
        width: 34px;
        height: 34px;
    }
    .mini-mode-btn {
        padding: 7px 6px;
    }
    #score {
        top: calc(var(--safe-top) + var(--tg-content-top) + 48px);
        font-size: 40px;
    }
    #combo-indicator {
        top: calc(var(--safe-top) + var(--tg-content-top) + 100px);
    }
    #wind-indicator {
        top: calc(var(--safe-top) + var(--tg-content-top) + 132px);
    }
    #quests {
        top: calc(var(--safe-top) + var(--tg-content-top) + 108px);
        max-height: 28vh;
    }
}

/* Планшеты и десктоп (Telegram Desktop / Web) */
@media (min-width: 600px) {
    #start-screen {
        max-width: 460px;
        left: 50%;
        transform: translateX(-50%);
    }
    #top-left-hud {
        left: max(20px, calc(50vw - 240px));
    }
    #top-right-controls, #active-powerups {
        right: max(20px, calc(50vw - 240px));
    }
    #quests {
        left: max(20px, calc(50vw - 240px));
        max-width: 210px;
    }
}


#minigame-stage {
    position: relative;
    width: 100%;
    max-width: 100%;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 10px;
    padding: 12px;
    border-radius: 16px;
    background: rgba(11, 14, 28, 0.85);
    border: 1px solid rgba(255, 255, 255, 0.14);
    overflow: hidden;
    isolation: isolate;
}

.mg-hud {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
}

.mg-hud-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 5px 10px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.14);
    font-size: 12px;
    font-weight: 800;
    color: var(--text);
}

.mg-hud-pill.timer {
    color: #FDE68A;
}

.mg-canvas {
    position: static;
    display: block;
    max-width: 100%;
    border-radius: 14px;
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.12);
    touch-action: none;
    cursor: pointer;
}

.mg-canvas.circle {
    border-radius: 50%;
}

.mg-hint {
    font-size: 11px;
    color: var(--text-muted);
    text-align: center;
    line-height: 1.35;
}

.mg-memory-grid {
    width: 100%;
    max-width: 280px;
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 7px;
}

.mg-card {
    aspect-ratio: 1;
    border-radius: 11px;
    border: 1px solid rgba(255, 255, 255, 0.16);
    background: rgba(255, 255, 255, 0.07);
    color: var(--text);
    font-family: inherit;
    font-size: 16px;
    font-weight: 900;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
}

.mg-card.flipped {
    background: rgba(139, 92, 246, 0.3);
    border-color: #A78BFA;
}

.mg-card.matched {
    background: rgba(16, 185, 129, 0.25);
    border-color: var(--success);
    color: #6EE7B7;
}

.mg-card.wrong {
    background: rgba(244, 63, 94, 0.25);
    border-color: var(--danger);
}

.mg-whack-grid {
    width: 100%;
    max-width: 240px;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
}

.mg-hole {
    aspect-ratio: 1;
    border-radius: 14px;
    border: 1px solid rgba(255, 255, 255, 0.14);
    background: rgba(255, 255, 255, 0.05);
    color: var(--text);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    touch-action: manipulation;
}

.mg-hole.gold {
    background: rgba(251, 191, 36, 0.22);
    border-color: var(--gold);
    color: var(--gold);
}

.mg-hole.diamond {
    background: rgba(56, 189, 248, 0.24);
    border-color: var(--cyan);
    color: #67E8F9;
}

.mg-hole.bomb {
    background: rgba(244, 63, 94, 0.26);
    border-color: var(--danger);
    color: #FDA4AF;
}

.mg-timing-wrap {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 8px 4px;
}

.mg-timing-track {
    position: relative;
    width: 100%;
    height: 28px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.18);
    overflow: hidden;
}

.mg-timing-zone {
    position: absolute;
    top: 0;
    bottom: 0;
    background: rgba(251, 191, 36, 0.42);
    border-left: 2px solid var(--gold);
    border-right: 2px solid var(--gold);
}

.mg-timing-cursor {
    position: absolute;
    top: -3px;
    bottom: -3px;
    width: 6px;
    margin-left: -3px;
    border-radius: 99px;
    background: #FFFFFF;
    box-shadow: 0 0 12px #38BDF8;
}

.mg-timing-tap {
    width: 100%;
    padding: 11px;
    border-radius: 12px;
    border: none;
    background: linear-gradient(135deg, var(--accent), var(--cyan));
    color: #FFFFFF;
    font-family: inherit;
    font-size: 13px;
    font-weight: 900;
    cursor: pointer;
    touch-action: manipulation;
}

.mg-simon-grid {
    width: 100%;
    max-width: 210px;
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
}

.mg-simon-pad {
    aspect-ratio: 1;
    border-radius: 16px;
    border: 1.5px solid rgba(255, 255, 255, 0.18);
    background: rgba(255, 255, 255, 0.06);
    color: var(--text);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    touch-action: manipulation;
    transition: transform 0.12s ease, background 0.15s ease, box-shadow 0.15s ease;
}

.mg-simon-pad.lit {
    background: rgba(139, 92, 246, 0.55);
    border-color: #FDE047;
    color: #FFFFFF;
    transform: scale(1.04);
    box-shadow: 0 0 20px rgba(251, 191, 36, 0.5);
}
