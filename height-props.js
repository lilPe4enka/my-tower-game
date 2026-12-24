// height-props.js — 3D-ориентиры высоты на фоне (облака, дирижабль, планета, спутники, звёздные врата)

import { THREE } from './three-loader.js?v=49';

let propsGroup = null;
let propItems = [];

function createCloud(scale = 1) {
    const group = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.92,
        metalness: 0.02,
        transparent: true,
        opacity: 0.88,
    });
    const puffs = [
        [0, 0, 0, 1.35],
        [-1.15, -0.22, 0.25, 0.95],
        [1.15, -0.18, -0.2, 1.05],
        [0.35, 0.45, 0.25, 0.85],
    ];
    for (const [x, y, z, r] of puffs) {
        const mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mat);
        mesh.position.set(x, y, z);
        group.add(mesh);
    }
    group.scale.setScalar(scale);
    return group;
}

function createAirship() {
    const group = new THREE.Group();

    const hullMat = new THREE.MeshStandardMaterial({ color: 0xff6b9d, roughness: 0.38, metalness: 0.22 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xffd54f, roughness: 0.35, metalness: 0.3 });
    const cabinMat = new THREE.MeshStandardMaterial({ color: 0x37474f, roughness: 0.5, metalness: 0.35 });

    const hull = new THREE.Mesh(new THREE.SphereGeometry(1.15, 14, 10), hullMat);
    hull.scale.set(2.3, 1.0, 1.0);
    group.add(hull);

    const band = new THREE.Mesh(new THREE.TorusGeometry(1.13, 0.1, 8, 18), stripeMat);
    band.rotation.y = Math.PI / 2;
    group.add(band);

    const finGeo = new THREE.BoxGeometry(0.95, 0.9, 0.08);
    const finV = new THREE.Mesh(finGeo, stripeMat);
    finV.position.set(-2.15, 0.35, 0);
    group.add(finV);

    const finH = new THREE.Mesh(finGeo, stripeMat);
    finH.rotation.x = Math.PI / 2;
    finH.position.set(-2.15, 0, 0);
    group.add(finH);

    const gondola = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.45, 0.55), cabinMat);
    gondola.position.set(0.15, -1.32, 0);
    group.add(gondola);

    group.scale.setScalar(0.95);
    return group;
}

function createRingedPlanet() {
    const group = new THREE.Group();
    const planetMat = new THREE.MeshStandardMaterial({
        color: 0x7e57c2,
        emissive: 0x311b92,
        emissiveIntensity: 0.35,
        roughness: 0.55,
        metalness: 0.15,
    });
    const ringMat = new THREE.MeshStandardMaterial({
        color: 0xffd54f,
        emissive: 0xffa000,
        emissiveIntensity: 0.28,
        roughness: 0.35,
        metalness: 0.4,
        side: THREE.DoubleSide,
    });

    const body = new THREE.Mesh(new THREE.IcosahedronGeometry(2.1, 2), planetMat);
    group.add(body);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.5, 0.28, 6, 28), ringMat);
    ring.rotation.x = Math.PI / 2.35;
    ring.rotation.y = 0.25;
    ring.scale.set(1, 1, 0.25);
    group.add(ring);

    return group;
}

function createSatellite() {
    const group = new THREE.Group();
    const coreMat = new THREE.MeshStandardMaterial({ color: 0xeceff1, roughness: 0.25, metalness: 0.7 });
    const panelMat = new THREE.MeshStandardMaterial({
        color: 0x1e88e5,
        emissive: 0x0d47a1,
        emissiveIntensity: 0.4,
        roughness: 0.22,
        metalness: 0.5,
    });
    const beaconMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff });

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.8), coreMat);
    group.add(body);

    const wingGeo = new THREE.BoxGeometry(1.75, 0.06, 0.65);
    const leftWing = new THREE.Mesh(wingGeo, panelMat);
    leftWing.position.set(-1.35, 0, 0);
    group.add(leftWing);

    const rightWing = new THREE.Mesh(wingGeo, panelMat);
    rightWing.position.set(1.35, 0, 0);
    group.add(rightWing);

    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), beaconMat);
    beacon.position.set(0, 0.56, 0);
    group.add(beacon);

    return group;
}

function createStarGate() {
    const group = new THREE.Group();
    const outerMat = new THREE.MeshStandardMaterial({
        color: 0x00f5d4,
        emissive: 0x00b8d4,
        emissiveIntensity: 0.65,
        roughness: 0.2,
        metalness: 0.6,
    });
    const innerMat = new THREE.MeshBasicMaterial({
        color: 0xffd700,
        transparent: true,
        opacity: 0.85,
    });

    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.22, 8, 32), outerMat);
    group.add(outerRing);

    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(3.45, 0.09, 6, 28), innerMat);
    group.add(innerRing);

    const nodeGeo = new THREE.OctahedronGeometry(0.38, 0);
    for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const node = new THREE.Mesh(nodeGeo, innerMat);
        node.position.set(Math.cos(a) * 4.2, Math.sin(a) * 4.2, 0);
        group.add(node);
    }

    return group;
}

export function initHeightProps(scene, blockHeight = 0.6, lowPerfMode = false) {
    disposeHeightProps(scene);
    if (!scene || lowPerfMode) return;

    propsGroup = new THREE.Group();
    propItems = [];

    const addProp = (mesh, config) => {
        mesh.userData = {
            floor: config.floor,
            radius: config.radius,
            angle: config.angle,
            orbitSpeed: config.orbitSpeed || 0,
            bobAmp: config.bobAmp || 0.25,
            bobSpeed: config.bobSpeed || 1.2,
            spinSpeed: config.spinSpeed || 0,
            faceOrbit: Boolean(config.faceOrbit),
            baseY: config.floor * blockHeight,
        };
        mesh.position.set(
            Math.cos(config.angle) * config.radius,
            mesh.userData.baseY,
            Math.sin(config.angle) * config.radius
        );
        mesh.visible = false;
        propsGroup.add(mesh);
        propItems.push(mesh);
    };

    // 10–26 этажи: объёмные облака
    const cloudConfigs = [
        { floor: 10, radius: 14.5, angle: 3.4, scale: 1.05, orbitSpeed: 0.035 },
        { floor: 14, radius: 16.0, angle: 4.5, scale: 1.25, orbitSpeed: -0.028 },
        { floor: 18, radius: 13.8, angle: 2.6, scale: 0.95, orbitSpeed: 0.04 },
        { floor: 22, radius: 15.5, angle: 5.1, scale: 1.15, orbitSpeed: -0.032 },
        { floor: 26, radius: 14.8, angle: 3.9, scale: 1.0,  orbitSpeed: 0.03 },
    ];
    cloudConfigs.forEach(c => addProp(createCloud(c.scale), { ...c, bobAmp: 0.28, bobSpeed: 0.9 }));

    // 38 этаж: дирижабль
    addProp(createAirship(), {
        floor: 38,
        radius: 15.0,
        angle: 3.8,
        orbitSpeed: 0.14,
        bobAmp: 0.35,
        bobSpeed: 1.4,
        faceOrbit: true,
    });

    // 65–82 этажи: планета с кольцом и пара спутников
    addProp(createRingedPlanet(), {
        floor: 70,
        radius: 19.5,
        angle: 3.95,
        orbitSpeed: 0.018,
        bobAmp: 0.2,
        bobSpeed: 0.6,
        spinSpeed: 0.22,
    });
    addProp(createSatellite(), {
        floor: 64,
        radius: 13.5,
        angle: 2.2,
        orbitSpeed: 0.26,
        bobAmp: 0.22,
        bobSpeed: 1.8,
        spinSpeed: 0.55,
    });
    addProp(createSatellite(), {
        floor: 80,
        radius: 14.5,
        angle: 5.2,
        orbitSpeed: -0.22,
        bobAmp: 0.25,
        bobSpeed: 1.6,
        spinSpeed: -0.48,
    });

    // 100 этаж: звёздные врата
    addProp(createStarGate(), {
        floor: 100,
        radius: 16.5,
        angle: 3.9,
        orbitSpeed: 0.02,
        bobAmp: 0.3,
        bobSpeed: 1.0,
        spinSpeed: 0.45,
    });

    scene.add(propsGroup);
}

export function updateHeightProps(rawDelta = 0.016, now = performance.now(), currentFloors = 0) {
    if (!propsGroup || propItems.length === 0) return;
    const t = now * 0.001;

    for (let i = 0; i < propItems.length; i++) {
        const p = propItems[i];
        const u = p.userData;
        const visible = Math.abs(u.floor - currentFloors) <= 28;
        p.visible = visible;
        if (!visible) continue;

        u.angle += u.orbitSpeed * rawDelta;
        p.position.x = Math.cos(u.angle) * u.radius;
        p.position.z = Math.sin(u.angle) * u.radius;
        p.position.y = u.baseY + Math.sin(t * u.bobSpeed + i) * u.bobAmp;

        if (u.faceOrbit) {
            p.rotation.y = -u.angle + (u.orbitSpeed >= 0 ? Math.PI : 0);
        } else if (u.spinSpeed) {
            p.rotation.z += u.spinSpeed * rawDelta;
            p.rotation.y += u.spinSpeed * 0.4 * rawDelta;
        }
    }
}

export function disposeHeightProps(scene) {
    if (!propsGroup) return;
    propsGroup.traverse(obj => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
            if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
            else obj.material.dispose();
        }
    });
    if (scene) scene.remove(propsGroup);
    propsGroup = null;
    propItems = [];
}
