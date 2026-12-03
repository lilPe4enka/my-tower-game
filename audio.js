// audio.js — синтезатор звуков (с учётом материала скина), фоновая музыка и эмбиент ветра

let audioCtx = null;
let bgmTimer = null;
let bgmStep = 0;
let currentTempo = 110;
let windNoiseNode = null;
let windGainNode = null;
let currentSoundMaterial = 'default';

const MATERIAL_PROFILES = {
    default: { dropType: 'triangle', dropFreq: 190, perfType: 'sine',     perfMult: 1.00 },
    crystal: { dropType: 'sine',     dropFreq: 420, perfType: 'sine',     perfMult: 1.35 },
    stone:   { dropType: 'triangle', dropFreq: 115, perfType: 'triangle', perfMult: 0.78 },
    synth:   { dropType: 'sawtooth', dropFreq: 240, perfType: 'triangle', perfMult: 1.15 },
    gold:    { dropType: 'sine',     dropFreq: 310, perfType: 'sine',     perfMult: 1.22 },
};

const deps = {
    isSfxEnabled: () => true,
    isMusicEnabled: () => true,
    isPlaying: () => false,
    getMusicPhase: () => 1,
};

export function configureAudio(customDeps = {}) {
    Object.assign(deps, customDeps);
}

export function setSoundMaterial(mat = 'default') {
    currentSoundMaterial = mat || 'default';
}

export function isAudioRunning() {
    return Boolean(audioCtx && audioCtx.state === 'running');
}

export function setMusicTempo(tempo) {
    currentTempo = tempo;
}

export function setWindVolume(vol) {
    if (!audioCtx || !windGainNode) return;
    windGainNode.gain.setTargetAtTime(Math.max(0, Math.min(0.18, vol)), audioCtx.currentTime, 0.15);
}

export function initAudio() {
    if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
    }
    if (audioCtx && !windNoiseNode) {
        const bufferSize = audioCtx.sampleRate * 2;
        const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

        windNoiseNode = audioCtx.createBufferSource();
        windNoiseNode.buffer = buffer;
        windNoiseNode.loop = true;

        const filter = audioCtx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 380;
        filter.Q.value = 1.8;

        windGainNode = audioCtx.createGain();
        windGainNode.gain.value = 0;

        windNoiseNode.connect(filter);
        filter.connect(windGainNode);
        windGainNode.connect(audioCtx.destination);
        windNoiseNode.start();
    }
}

export function playSound(type, combo = 0) {
    if (!deps.isSfxEnabled()) return;
    initAudio();
    if (!audioCtx) return;

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    const prof = MATERIAL_PROFILES[currentSoundMaterial] || MATERIAL_PROFILES.default;

    if (type === 'drop') {
        osc.type = prof.dropType;
        osc.frequency.setValueAtTime(prof.dropFreq, now);
        osc.frequency.exponentialRampToValueAtTime(Math.max(55, prof.dropFreq * 0.45), now + 0.11);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.12);
    } else if (type === 'perfect') {
        const notes = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25];
        const freq = notes[Math.min(combo, notes.length - 1)] * prof.perfMult;
        osc.type = prof.perfType;
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.5, now + 0.18);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.start(now);
        osc.stop(now + 0.22);
    } else if (type === 'bomb') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(38, now + 0.35);
        gain.gain.setValueAtTime(0.28, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
        osc.start(now);
        osc.stop(now + 0.36);
    } else if (type === 'secret') {
        const chord = [523.25, 659.25, 783.99, 1046.5];
        chord.forEach((f, idx) => {
            const o = audioCtx.createOscillator();
            const g = audioCtx.createGain();
            o.connect(g); g.connect(audioCtx.destination);
            o.type = 'triangle';
            o.frequency.setValueAtTime(f, now + idx * 0.055);
            g.gain.setValueAtTime(0.14, now + idx * 0.055);
            g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.055 + 0.25);
            o.start(now + idx * 0.055);
            o.stop(now + idx * 0.055 + 0.26);
        });
    } else if (type === 'fury') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.linearRampToValueAtTime(660, now + 0.28);
        gain.gain.setValueAtTime(0.22, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
    } else if (type === 'milestone' || type === 'record_break' || type === 'victory' || type === 'prestige_activate') {
        const fanfare = type === 'prestige_activate'
            ? [392.00, 493.88, 587.33, 783.99, 987.77]
            : [523.25, 659.25, 783.99, 1046.5];
        fanfare.forEach((f, idx) => {
            const o = audioCtx.createOscillator();
            const g = audioCtx.createGain();
            o.connect(g); g.connect(audioCtx.destination);
            o.type = 'triangle';
            o.frequency.setValueAtTime(f, now + idx * 0.07);
            g.gain.setValueAtTime(0.16, now + idx * 0.07);
            g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.28);
            o.start(now + idx * 0.07);
            o.stop(now + idx * 0.07 + 0.3);
        });
    } else if (type === 'quest' || type === 'buy' || type === 'chest' || type === 'mission_complete' || type === 'event_reward') {
        const arpeggio = [440, 554.37, 659.25, 880];
        arpeggio.forEach((f, idx) => {
            const o = audioCtx.createOscillator();
            const g = audioCtx.createGain();
            o.connect(g); g.connect(audioCtx.destination);
            o.type = 'sine';
            o.frequency.setValueAtTime(f, now + idx * 0.05);
            g.gain.setValueAtTime(0.13, now + idx * 0.05);
            g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.05 + 0.18);
            o.start(now + idx * 0.05);
            o.stop(now + idx * 0.05 + 0.19);
        });
    } else if (type === 'gust') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(280, now);
        osc.frequency.exponentialRampToValueAtTime(150, now + 0.25);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
        osc.start(now);
        osc.stop(now + 0.26);
    } else if (type === 'gameover') {
        const notes = [349.23, 311.13, 261.63, 196.00];
        notes.forEach((f, idx) => {
            const o = audioCtx.createOscillator();
            const g = audioCtx.createGain();
            o.connect(g); g.connect(audioCtx.destination);
            o.type = 'triangle';
            o.frequency.setValueAtTime(f, now + idx * 0.1);
            g.gain.setValueAtTime(0.16, now + idx * 0.1);
            g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.1 + 0.22);
            o.start(now + idx * 0.1);
            o.stop(now + idx * 0.1 + 0.23);
        });
    } else if (type === 'ui_click' || type === 'screen_transition') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(type === 'screen_transition' ? 520 : 680, now);
        osc.frequency.exponentialRampToValueAtTime(type === 'screen_transition' ? 760 : 520, now + 0.045);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        osc.start(now);
        osc.stop(now + 0.055);
    }
}

function playBgmStep() {
    if (!deps.isMusicEnabled() || !deps.isPlaying() || !audioCtx || audioCtx.state !== 'running') return;
    const phase = deps.getMusicPhase();
    const scale = phase >= 4
        ? [293.66, 349.23, 440.00, 587.33, 659.25]
        : phase >= 3
            ? [261.63, 329.63, 392.00, 523.25, 659.25]
            : [261.63, 293.66, 329.63, 392.00, 523.25];

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    const note = scale[bgmStep % scale.length] * (bgmStep % 8 === 7 ? 1.5 : 1);
    osc.type = phase >= 4 ? 'sawtooth' : 'sine';
    osc.frequency.setValueAtTime(note, now);
    const vol = phase >= 4 ? 0.045 : 0.035;
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.16);
    osc.start(now);
    osc.stop(now + 0.17);
    bgmStep++;
}

export function startMusic(tempo = 110) {
    currentTempo = tempo;
    stopMusic();
    if (!deps.isMusicEnabled()) return;
    initAudio();
    bgmStep = 0;

    const scheduleNext = () => {
        if (!deps.isMusicEnabled()) return;
        playBgmStep();
        const intervalMs = Math.max(120, Math.round(60000 / Math.max(80, currentTempo) / 2));
        bgmTimer = setTimeout(scheduleNext, intervalMs);
    };
    bgmTimer = setTimeout(scheduleNext, 220);
}

export function stopMusic() {
    if (bgmTimer) {
        clearTimeout(bgmTimer);
        bgmTimer = null;
    }
}
