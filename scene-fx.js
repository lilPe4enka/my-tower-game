// scene-fx.js — стартовый 3D-пьедестал под скин и динамическое освещение по высоте

import { THREE } from './three-loader.js?v=49';

let pedestalGroup = null;
let pedestalAnimParts = [];

// Переиспользуемые объекты для 60 FPS без нагрузки на сборщик мусора
const _targetKeyColor = new THREE.Color();
const _targetRimColor = new THREE.Color();
const _targetHemiSky = new THREE.Color();
const _targetHemiGround = new THREE.Color();
const _targetKeyPos = new THREE.Vector3();

let nextLightningAt = 0;
let lightningEndAt = 0;

// Палитры освещения по высоте башни
const LIGHT_PHASES = [
    {
        // 0–14: Ясный день
        keyColor: 0xFFFFFF, keyIntensity: 0.85, keyPos: [12, 26, 16],
        rimColor: 0xD8E8FF, rimIntensity: 0.35,
        hemiSky: 0xFFFFFF, hemiGround: 0x3B3355, hemiIntensity: 0.78,
    },
    {
        // 15–34: Золотой закат
        keyColor: 0xFFCC80, keyIntensity: 0.98, keyPos: [22, 13, 10],
        rimColor: 0xFF8A65, rimIntensity: 0.48,
        hemiSky: 0xFFE0B2, hemiGround: 0x4A235A, hemiIntensity: 0.74,
    },
    {
        // 35–64: Лунная ночь
        keyColor: 0xB3E5FC, keyIntensity: 0.82, keyPos: [-14, 24, 15],
        rimColor: 0x4FC3F7, rimIntensity: 0.55,
        hemiSky: 0x90CAF9, hemiGround: 0x1A1B3A, hemiIntensity: 0.68,
    },
    {
        // 65+: Глубокий космос
        keyColor: 0xE1BEE7, keyIntensity: 0.92, keyPos: [-10, 22, -14],
        rimColor: 0x00F5D4, rimIntensity: 0.68,
        hemiSky: 0xCE93D8, hemiGround: 0x0D0628, hemiIntensity: 0.72,
    },
];

export function initPedestal(scene, skinKey, skinData, baseSize = 4, blockHeight = 0.6, lowPerfMode = false) {
    disposePedestal(scene);
    if (!scene) return;

    const rarity = skinData?.rarity || 'common';
    const colors = skinData?.colors || ['#FF6B9D', '#4ECDC4', '#FFD93D'];
    const primary = new THREE.Color(colors[0] || '#FF6B9D');
    const accent = new THREE.Color(colors[2] || colors[1] || '#FFD700');
    const isFirstWipe = skinKey === 'first_wipe_leg' || skinData?.pattern === 'first_wipe';

    pedestalGroup = new THREE.Group();
    pedestalAnimParts = [];

    // Базовый блок стоит в y = 0, его нижняя грань на -blockHeight / 2
    const topY = -blockHeight * 0.5 - 0.01;
    const padSize = baseSize + 1.3;

    // 1. Основная плита постамента
    const deckColor = rarity === 'legendary'
        ? (isFirstWipe ? 0x160928 : 0x241B35)
        : rarity === 'epic'
            ? 0x1E1B2E
            : rarity === 'rare'
                ? 0x2F364A
                : 0xECEFF1;

    const deckMat = new THREE.MeshStandardMaterial({
        color: deckColor,
        roughness: rarity === 'legendary' ? 0.25 : rarity === 'epic' ? 0.32 : 0.65,
        metalness: rarity === 'legendary' ? 0.65 : rarity === 'epic' ? 0.48 : 0.12,
    });
    const trimMat = new THREE.MeshStandardMaterial({
        color: primary,
        emissive: primary,
        emissiveIntensity: rarity === 'common' ? 0.18 : rarity === 'rare' ? 0.35 : 0.65,
        roughness: 0.28,
        metalness: 0.45,
    });
    const accentMat = new THREE.MeshStandardMaterial({
        color: accent,
        emissive: accent,
        emissiveIntensity: rarity === 'legendary' ? 0.75 : 0.45,
        roughness: 0.22,
        metalness: 0.55,
    });

    const deckH = 0.55;
    const deck = new THREE.Mesh(new THREE.BoxGeometry(padSize, deckH, padSize), deckMat);
    deck.position.y = topY - deckH * 0.5;
    pedestalGroup.add(deck);

    // Светящаяся окантовка по периметру плиты
    const rim = new THREE.Mesh(new THREE.BoxGeometry(padSize + 0.14, 0.12, padSize + 0.14), trimMat);
    rim.position.y = topY - 0.1;
    pedestalGroup.add(rim);

    // Нижнее сужающееся основание парящего острова
    const underBase = new THREE.Mesh(
        new THREE.CylinderGeometry(padSize * 0.62, padSize * 0.24, 1.5, 4),
        deckMat
    );
    underBase.rotation.y = Math.PI / 4;
    underBase.position.y = topY - deckH - 0.75;
    pedestalGroup.add(underBase);

    // 2. Детали по редкости скина
    const cornerOffset = padSize * 0.5 - 0.28;
    const corners = [
        [-cornerOffset, -cornerOffset],
        [cornerOffset, -cornerOffset],
        [cornerOffset, cornerOffset],
        [-cornerOffset, cornerOffset],
    ];

    if (rarity === 'rare') {
        // 4 угловых маяка-колонны
        const pillarGeo = new THREE.BoxGeometry(0.32, 0.52, 0.32);
        const capGeo = new THREE.BoxGeometry(0.38, 0.12, 0.38);
        corners.forEach(([cx, cz]) => {
            const p = new THREE.Mesh(pillarGeo, deckMat);
            p.position.set(cx, topY + 0.22, cz);
            pedestalGroup.add(p);

            const cap = new THREE.Mesh(capGeo, trimMat);
            cap.position.set(cx, topY + 0.52, cz);
            pedestalGroup.add(cap);
        });
    } else if (rarity === 'epic') {
        // 4 угловых энерго-пилона + нижнее светящееся кольцо
        const pylonGeo = new THREE.CylinderGeometry(0.12, 0.22, 0.72, 6);
        corners.forEach(([cx, cz]) => {
            const pylon = new THREE.Mesh(pylonGeo, deckMat);
            pylon.position.set(cx, topY + 0.32, cz);
            pedestalGroup.add(pylon);

            const tip = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), accentMat);
            tip.position.set(cx, topY + 0.82, cz);
            pedestalGroup.add(tip);
            pedestalAnimParts.push({ mesh: tip, type: 'bob_spin', baseY: topY + 0.82, speed: 2.2 });
        });

        if (!lowPerfMode) {
            const ring = new THREE.Mesh(new THREE.TorusGeometry(padSize * 0.52, 0.08, 6, 28), trimMat);
            ring.rotation.x = Math.PI / 2;
            ring.position.y = topY - deckH - 0.55;
            pedestalGroup.add(ring);
            pedestalAnimParts.push({ mesh: ring, type: 'spin_z', speed: 0.45 });
        }
    } else if (rarity === 'legendary') {
        // Золотой/призматический нижний уступ
        const goldStep = new THREE.Mesh(new THREE.BoxGeometry(padSize + 0.55, 0.24, padSize + 0.55), accentMat);
        goldStep.position.y = topY - deckH - 0.05;
        pedestalGroup.add(goldStep);

        // 4 парящих кристалла-обелиска по углам
        const crystalGeo = new THREE.OctahedronGeometry(0.26, 0);
        corners.forEach(([cx, cz], idx) => {
            const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.36, 4), deckMat);
            stand.rotation.y = Math.PI / 4;
            stand.position.set(cx, topY + 0.16, cz);
            pedestalGroup.add(stand);

            const crystal = new THREE.Mesh(crystalGeo, idx % 2 === 0 ? accentMat : trimMat);
            crystal.scale.set(0.85, 1.55, 0.85);
            crystal.position.set(cx, topY + 0.88, cz);
            pedestalGroup.add(crystal);
            pedestalAnimParts.push({ mesh: crystal, type: 'bob_spin', baseY: topY + 0.88, speed: 2.6, phase: idx * 1.1 });
        });

        // Парящее ядро под островом + вращающееся внешнее орбитальное кольцо
        if (!lowPerfMode) {
            const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), accentMat);
            core.position.y = topY - deckH - 1.95;
            pedestalGroup.add(core);
            pedestalAnimParts.push({ mesh: core, type: 'bob_spin', baseY: topY - deckH - 1.95, speed: 1.8, phase: 0 });

            const halo = new THREE.Mesh(new THREE.TorusGeometry(padSize * 0.72, 0.09, 8, 36), isFirstWipe ? accentMat : trimMat);
            halo.rotation.x = Math.PI / 2;
            halo.position.y = topY - 0.32;
            pedestalGroup.add(halo);
            pedestalAnimParts.push({ mesh: halo, type: 'spin_z', speed: 0.65 });
        }
    }

    scene.add(pedestalGroup);
}

export function updatePedestal(rawDelta = 0.016, now = performance.now()) {
    if (!pedestalGroup || pedestalAnimParts.length === 0) return;
    const t = now * 0.001;

    for (let i = 0; i < pedestalAnimParts.length; i++) {
        const p = pedestalAnimParts[i];
        if (p.type === 'bob_spin') {
            p.mesh.position.y = p.baseY + Math.sin(t * p.speed + (p.phase || 0)) * 0.14;
            p.mesh.rotation.y += rawDelta * 1.4;
        } else if (p.type === 'spin_z') {
            p.mesh.rotation.z += rawDelta * p.speed;
        }
    }
}

export function disposePedestal(scene) {
    if (!pedestalGroup) return;
    pedestalGroup.traverse(obj => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
            if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
            else obj.material.dispose();
        }
    });
    if (scene) scene.remove(pedestalGroup);
    pedestalGroup = null;
    pedestalAnimParts = [];
}

export function resetDynamicLighting(lights) {
    nextLightningAt = 0;
    lightningEndAt = 0;
    if (!lights) return;
    const p = LIGHT_PHASES[0];
    lights.key.color.setHex(p.keyColor);
    lights.key.intensity = p.keyIntensity;
    lights.key.position.set(p.keyPos[0], p.keyPos[1], p.keyPos[2]);
    lights.rim.color.setHex(p.rimColor);
    lights.rim.intensity = p.rimIntensity;
    lights.hemi.color.setHex(p.hemiSky);
    lights.hemi.groundColor.setHex(p.hemiGround);
    lights.hemi.intensity = p.hemiIntensity;
}

export function updateDynamicLighting(lights, floors = 0, gameMode = 'classic', dt = 1, now = performance.now()) {
    if (!lights) return;

    const phaseIdx = floors >= 65 ? 3 : floors >= 35 ? 2 : floors >= 15 ? 1 : 0;
    const p = LIGHT_PHASES[phaseIdx];
    const alpha = Math.min(1, 0.025 * dt);

    _targetKeyColor.setHex(p.keyColor);
    _targetRimColor.setHex(p.rimColor);
    _targetHemiSky.setHex(p.hemiSky);
    _targetHemiGround.setHex(p.hemiGround);
    _targetKeyPos.set(p.keyPos[0], p.keyPos[1], p.keyPos[2]);

    lights.key.color.lerp(_targetKeyColor, alpha);
    lights.key.position.lerp(_targetKeyPos, alpha);
    lights.rim.color.lerp(_targetRimColor, alpha);
    lights.rim.intensity += (p.rimIntensity - lights.rim.intensity) * alpha;
    lights.hemi.color.lerp(_targetHemiSky, alpha);
    lights.hemi.groundColor.lerp(_targetHemiGround, alpha);
    lights.hemi.intensity += (p.hemiIntensity - lights.hemi.intensity) * alpha;

    // В режиме «Шторм» — редкие короткие вспышки молнии через основной свет
    let targetKeyIntensity = p.keyIntensity;
    if (gameMode === 'storm') {
        if (nextLightningAt === 0) {
            nextLightningAt = now + 5000 + Math.random() * 6000;
        } else if (now >= nextLightningAt) {
            lightningEndAt = now + 110;
            nextLightningAt = now + 7000 + Math.random() * 8000;
        }
        if (now < lightningEndAt) {
            lights.key.color.setHex(0xE0F7FA);
            lights.key.intensity = 2.15;
            return;
        }
    }

    lights.key.intensity += (targetKeyIntensity - lights.key.intensity) * alpha;
}
