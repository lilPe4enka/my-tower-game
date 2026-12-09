// game-integration-v43.js — хелперы для интеграции дронов-компаньонов, эффектов попадания и модификаторов в game.js

import { SKINS, PETS, HIT_EFFECTS } from './game-data.js?v=43';

/**
 * Складывает модификаторы активного скина и активного дрона-компаньона.
 * Возвращает объект { coinMult, scoreMult, xpMult, speedMult }.
 */
export function getCombinedModifiers(saveData = {}) {
    const skin = SKINS[saveData.currentSkin] || SKINS.default;
    const pet = saveData.currentPet ? PETS[saveData.currentPet] : null;

    const sm = skin.modifiers || {};
    const pm = pet?.modifiers || {};

    const coinMult = (sm.coinMult || 1) * (pm.coinMult || 1);
    const scoreMult = (sm.scoreMult || 1) * (pm.scoreMult || 1);
    const xpMult = (sm.xpMult || 1) * (pm.xpMult || 1);
    const speedMult = (sm.speedMult || 1) * (pm.speedMult || 1);

    return { coinMult, scoreMult, xpMult, speedMult };
}

/**
 * Отрисовка дрона-компаньона рядом с активным блоком на канвасе.
 * Вызывать в цикле рендера game.js, передавая ctx, x, y, width, height, timeSec, saveData.
 */
export function drawCompanionDrone(ctx, { x, y, width, height, timeSec, saveData }) {
    if (!ctx || !saveData?.currentPet) return;
    const pet = PETS[saveData.currentPet];
    if (!pet) return;

    const bobY = Math.sin(timeSec * 4.2) * 5;
    const orbitX = Math.cos(timeSec * 2.6) * 8;
    const droneX = x + width + 22 + orbitX;
    const droneY = y + height * 0.5 + bobY;

    ctx.save();
    ctx.translate(droneX, droneY);

    // Свечение дрона
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.fillStyle = `${pet.color}33`;
    ctx.fill();

    // Корпус дрона
    ctx.beginPath();
    ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
    ctx.fillStyle = pet.color;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#FFFFFF';
    ctx.stroke();

    // Глаз / сенсор
    ctx.beginPath();
    ctx.arc(2.5, -1, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = '#0F172A';
    ctx.fill();

    ctx.restore();
}

/**
 * Генерация частиц выбранного эффекта попадания при установке блока.
 * Возвращает массив объектов частиц для добавления в массив частиц game.js.
 */
export function createHitEffectParticles({ x, y, width, isPerfect, saveData }) {
    const effectId = saveData?.currentHitEffect || 'none';
    const eff = HIT_EFFECTS[effectId];
    if (!eff || eff.id === 'none') return [];

    const count = isPerfect ? 18 : 10;
    const centerX = x + width * 0.5;
    const particles = [];

    for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
        const speed = (isPerfect ? 140 : 90) + Math.random() * 110;
        particles.push({
            x: centerX + (Math.random() - 0.5) * Math.min(width, 40),
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 45,
            size: eff.id === 'shockwave' ? 6 : 3.5 + Math.random() * 3,
            color: eff.color,
            alpha: 1,
            life: 0.45 + Math.random() * 0.25,
            maxLife: 0.7,
            effectId: eff.id,
        });
    }

    return particles;
}
