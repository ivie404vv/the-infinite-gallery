import * as THREE from 'three';
import { gsap } from 'gsap';
import { artworks } from './artworks.js';
import { artworkZh, movementZh, periods, periodTours, periodIntroductions } from './periods.js';
const $ = (selector) => document.querySelector(selector);
const canvas = $('#scene');
const app = $('#app');
const loading = $('#loading');
const hoverLabel = $('#hoverLabel');
const artPanel = $('#artPanel');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x090806);
scene.fog = new THREE.FogExp2(0x100d09, 0.012);
const camera = new THREE.PerspectiveCamera(innerWidth / innerHeight < .8 ? 74 : 63, innerWidth / innerHeight, 0.1, 220);
camera.position.set(0, 2.1, 25);
scene.add(camera);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const clock = new THREE.Clock();
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2(20, 20);
const dummy = new THREE.Object3D();
const tempPos = new THREE.Vector3();
const tempQuat = new THREE.Quaternion();
const tempScale = new THREE.Vector3();
const gold = new THREE.Color(0xc6a05c);
const hotGold = new THREE.Color(0xffd88a);
const isMobile = matchMedia('(max-width: 800px)').matches;
const lowPower = isMobile || (navigator.hardwareConcurrency || 8) <= 4;
let elapsed = 0;
let motionTime = 0;
let paused = false;
let intro = true;
let cinematic = false;
let cinematicStart = 0;
let selected = null;
let focusGroup = null;
let hover = null;
let zoom = 1;
let yaw = 0;
let pitch = 0.02;
let targetYaw = 0;
let targetPitch = 0.02;
let distance = 25;
let targetDistance = 25;
let dragging = false;
let dragX = 0;
let dragY = 0;
let lastTouchDistance = 0;
const keys = new Set();
const exploreCenter = new THREE.Vector3(0, 17, 0);
const moveCenter = exploreCenter.clone();
const targetCenter = exploreCenter.clone();
const savedCamera = { yaw: 0, pitch: 0.02, distance: 25, center: exploreCenter.clone() };
function marbleTexture(size = 512) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const x = c.getContext('2d');
    x.fillStyle = '#d8d0bd';
    x.fillRect(0, 0, size, size);
    const g = x.createRadialGradient(size * .3, size * .3, 0, size * .5, size * .5, size * .8);
    g.addColorStop(0, 'rgba(255,255,244,.35)');
    g.addColorStop(1, 'rgba(78,65,49,.25)');
    x.fillStyle = g;
    x.fillRect(0, 0, size, size);
    x.globalAlpha = .24;
    for (let i = 0; i < 75; i++) {
        x.beginPath();
        x.moveTo(-30, Math.random() * size);
        for (let p = 0; p < 7; p++)
            x.quadraticCurveTo(p * size / 6 + Math.random() * 90, Math.random() * size, (p + 1) * size / 6, Math.random() * size);
        x.strokeStyle = i % 4 === 0 ? '#9a856c' : '#f4eee0';
        x.lineWidth = .4 + Math.random() * 1.4;
        x.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(5, 5);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
}
function woodTexture() {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 256, 0);
    g.addColorStop(0, '#170e09');
    g.addColorStop(.45, '#4b2b18');
    g.addColorStop(.55, '#24150d');
    g.addColorStop(1, '#5a311a');
    x.fillStyle = g;
    x.fillRect(0, 0, 256, 256);
    x.globalAlpha = .22;
    for (let i = 0; i < 55; i++) {
        x.fillStyle = i % 2 ? '#d58b4f' : '#090503';
        x.fillRect(Math.random() * 256, 0, Math.random() * 3, 256);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(12, 2);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
}
function createArchitecture() {
    const marble = new THREE.MeshStandardMaterial({ map: marbleTexture(), color: 0x888075, roughness: .53, metalness: .05 });
    const darkMarble = new THREE.MeshStandardMaterial({ map: marbleTexture(256), color: 0x4a4036, roughness: .5 });
    const wood = new THREE.MeshStandardMaterial({ map: woodTexture(), color: 0x8b5230, roughness: .55 });
    const gilded = new THREE.MeshStandardMaterial({ color: 0x755730, metalness: .68, roughness: .43 });
    const floor = new THREE.Mesh(new THREE.CylinderGeometry(35, 35, .6, 128), marble);
    floor.position.y = -.35;
    floor.receiveShadow = true;
    scene.add(floor);
    const medallion = new THREE.Mesh(new THREE.RingGeometry(5, 15, 96, 1), new THREE.MeshStandardMaterial({ color: 0x3e3024, metalness: .08, roughness: .4 }));
    medallion.rotation.x = -Math.PI / 2;
    medallion.position.y = -.035;
    scene.add(medallion);
    for (let r = 6; r < 15; r += 2.25) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(r, .055, 8, 120), gilded);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = .01;
        scene.add(ring);
    }
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(34, 34, 31, 128, 1, true), wood);
    wall.position.y = 15.2;
    wall.material.side = THREE.BackSide;
    wall.receiveShadow = true;
    scene.add(wall);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(34.4, 34.4, 8, 128, 1, true), darkMarble);
    upper.position.y = 34;
    upper.material.side = THREE.BackSide;
    scene.add(upper);
    const columnGeo = new THREE.CylinderGeometry(.62, .78, 6.2, 16);
    const columnCapGeo = new THREE.CylinderGeometry(1.05, .86, .4, 20);
    const perLevel = 28, levels = 6;
    const columns = new THREE.InstancedMesh(columnGeo, marble, perLevel * levels);
    const caps = new THREE.InstancedMesh(columnCapGeo, gilded, perLevel * levels * 2);
    let ci = 0, capi = 0;
    for (let l = 0; l < levels; l++) {
        const y = 3.5 + l * 5.2;
        for (let i = 0; i < perLevel; i++) {
            const a = i / perLevel * Math.PI * 2;
            dummy.position.set(Math.cos(a) * 31.5, y, Math.sin(a) * 31.5);
            dummy.rotation.set(0, -a, 0);
            dummy.scale.set(1, 1, 1);
            dummy.updateMatrix();
            columns.setMatrixAt(ci++, dummy.matrix);
            for (const dy of [-3.25, 3.25]) {
                dummy.position.y = y + dy;
                dummy.updateMatrix();
                caps.setMatrixAt(capi++, dummy.matrix);
            }
        }
    }
    columns.castShadow = true;
    columns.receiveShadow = true;
    scene.add(columns, caps);
    for (let l = 0; l < levels; l++) {
        const y = .6 + l * 5.2;
        const balcony = new THREE.Mesh(new THREE.TorusGeometry(29.5, 1.35, 10, 160), marble);
        balcony.rotation.x = Math.PI / 2;
        balcony.position.y = y;
        balcony.castShadow = true;
        scene.add(balcony);
        const railTop = new THREE.Mesh(new THREE.TorusGeometry(28.4, .09, 8, 180), gilded);
        railTop.rotation.x = Math.PI / 2;
        railTop.position.y = y + 1.35;
        scene.add(railTop);
        const railLow = railTop.clone();
        railLow.scale.set(.997, 1, .997);
        railLow.position.y = y + .35;
        scene.add(railLow);
        const balusterGeo = new THREE.CylinderGeometry(.045, .075, .95, 6);
        const bals = new THREE.InstancedMesh(balusterGeo, gilded, 110);
        for (let i = 0; i < 110; i++) {
            const a = i / 110 * Math.PI * 2;
            dummy.position.set(Math.cos(a) * 28.4, y + .84, Math.sin(a) * 28.4);
            dummy.rotation.set(0, 0, 0);
            dummy.updateMatrix();
            bals.setMatrixAt(i, dummy.matrix);
        }
        scene.add(bals);
    }
    const dome = new THREE.Mesh(new THREE.SphereGeometry(31, 64, 18, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0x9eb6b7, transparent: true, opacity: .17, roughness: .12, metalness: .05, transmission: .25, side: THREE.DoubleSide, depthWrite: false }));
    dome.position.y = 30.8;
    scene.add(dome);
    for (let i = 0; i < 24; i++) {
        const rib = new THREE.Mesh(new THREE.TorusGeometry(31.05, .075, 6, 80, Math.PI / 2), gilded);
        rib.rotation.y = i / 24 * Math.PI * 2;
        rib.position.y = 30.8;
        scene.add(rib);
    }
    for (const rr of [10, 20, 27]) {
        const lat = new THREE.Mesh(new THREE.TorusGeometry(Math.sqrt(31 * 31 - (31 - rr / 3) ** 2), .06, 6, 100), gilded);
        lat.rotation.x = Math.PI / 2;
        lat.position.y = 30.8 + Math.sqrt(Math.max(0, 31 * 31 - (rr * .76) ** 2));
        scene.add(lat);
    }
    const ambient = new THREE.HemisphereLight(0xffe4b0, 0x21140d, 1.35);
    scene.add(ambient);
    const sun = new THREE.DirectionalLight(0xffcf81, 4.3);
    sun.position.set(-14, 36, 9);
    sun.castShadow = !lowPower;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -32;
    sun.shadow.camera.right = 32;
    sun.shadow.camera.top = 32;
    sun.shadow.camera.bottom = -32;
    scene.add(sun);
    const warm = new THREE.PointLight(0xff9d50, 80, 45, 1.5);
    warm.position.set(0, 13, 0);
    scene.add(warm);
    const beamMat = new THREE.MeshBasicMaterial({ color: 0xffd58c, transparent: true, opacity: .018, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    for (let i = 0; i < 7; i++) {
        const beam = new THREE.Mesh(new THREE.CylinderGeometry(.5, 4.5, 36, 18, 1, true), beamMat);
        beam.position.set((i - 3) * 5.5, 24, -6 + Math.abs(i - 3) * 1.6);
        beam.rotation.z = (i - 3) * .05;
        scene.add(beam);
    }
}
function createDust() {
    const count = lowPower ? 900 : 2200;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 31;
        pos[i * 3] = Math.cos(a) * r;
        pos[i * 3 + 1] = Math.random() * 38;
        pos[i * 3 + 2] = Math.sin(a) * r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const dust = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffd89a, size: .035, transparent: true, opacity: .6, depthWrite: false, blending: THREE.AdditiveBlending }));
    dust.name = 'dust';
    scene.add(dust);
}
const paintingMeshes = [];
const frameMeshes = [];
const flights = [];
const flightLookup = new Map();
const textures = [];
const centers = periods.map(p => new THREE.Vector3(...p.center));
const periodByArtwork = artworks.map(a => periods.findIndex(p => p.movements.includes(a.movement)));
const periodArtwork = periods.map((_, index) => artworks.map((_, i) => i).filter(i => periodByArtwork[i] === index));
const localized = (art) => art.zh ?? artworkZh[art.slug];
const cloudColors = periods.map(p => new THREE.Color(p.color));
const cloudLabels = [];
const periodButtons = [];
const projected = new THREE.Vector3();
let activePeriod = -1;
let periodFlight = null;
const guide = $('#periodGuide');
const guideArtwork = $('#guideArtwork');
const aboutPeriod = $('#periodAbout');
const collection = $('#periodCollection');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
function focusPeriod(index) {
    if (cinematic || selected || !flights.length)
        return;
    if (intro)
        skipIntro();
    periodFlight?.kill();
    periodFlight = null;
    hover = null;
    hoverLabel.classList.remove('visible');
    canvas.style.cursor = 'grab';
    guide.hidden = true;
    activePeriod = index;
    periodButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index + 1)));
    periodButtons[index + 1]?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    app.classList.toggle('period-focused', index >= 0);
    if (index < 0) {
        targetCenter.copy(exploreCenter);
        targetYaw = .06;
        targetPitch = -.22;
        targetDistance = 27;
        return;
    }
    const period = periods[index];
    const tour = periodTours[index];
    const work = flights.find(f => f.period === index && f.featured);
    const art = artworks[work.artIndex];
    $('#guideTitle').textContent = period.zh;
    $('#guideTitleEn').textContent = period.en;
    $('#guideText').textContent = tour.zh;
    $('#guideTextEn').textContent = tour.en;
    const [introZh, introEn] = periodIntroductions[index];
    $('#periodIntroZh').textContent = introZh;
    $('#periodIntroEn').textContent = introEn;
    aboutPeriod.open = innerWidth > 800;
    collection.open = false;
    const works = periodArtwork[index];
    $('#periodCollectionLabel').textContent = `${works.length} 幅作品 · ${works.length} artworks`;
    $('#periodWorks').replaceChildren(...works.map(artIndex => {
        const entry = artworks[artIndex];
        const [title] = localized(entry);
        const li = document.createElement('li');
        const button = document.createElement('button');
        const en = document.createElement('small');
        en.lang = 'en';
        en.textContent = entry.title;
        button.append(title, en);
        button.onclick = () => {
            const item = flights.find(f => f.artIndex === artIndex);
            if (item)
                selectFlight(item);
        };
        li.append(button);
        return li;
    }));
    guide.style.setProperty('--period', period.color);
    const [title] = localized(art);
    guideArtwork.replaceChildren(document.createTextNode(`欣赏《${title}》`));
    const translation = document.createElement('small');
    translation.lang = 'en';
    translation.textContent = `View ${art.title}`;
    guideArtwork.append(translation);
    guideArtwork.onclick = () => selectFlight(work);
    const center = centers[index];
    const destination = center.clone().add(new THREE.Vector3(0, innerWidth <= 800 ? -.9 : -.2, 0));
    const state = { angle: yaw, tilt: pitch, range: distance };
    const edge = index % 2 ? -.28 : .28;
    const arrivalRange = innerWidth <= 800 ? 12 : 10.5;
    const update = () => {
        yaw = targetYaw = state.angle;
        pitch = targetPitch = state.tilt;
        distance = targetDistance = state.range;
        targetCenter.copy(moveCenter);
        updateCamera(0);
    };
    periodFlight = gsap.timeline({ onUpdate: update, onComplete: () => {
            periodFlight = null;
            guide.hidden = false;
            guide.scrollTop = 0;
        } });
    if (!reduceMotion.matches) {
        const waypoint = center.clone().add(new THREE.Vector3(edge * 8, -.35, 0));
        periodFlight.to(moveCenter, { x: waypoint.x, y: waypoint.y, z: waypoint.z, duration: .73, ease: 'sine.inOut' }, 0)
            .to(state, { angle: edge, tilt: -.11, range: 17, duration: .73, ease: 'sine.inOut' }, 0);
    }
    const duration = reduceMotion.matches ? .01 : .83;
    periodFlight.to(moveCenter, { x: destination.x, y: destination.y, z: destination.z, duration, ease: 'sine.inOut' })
        .to(state, { angle: .01, tilt: -.025, range: arrivalRange, duration, ease: 'sine.inOut' }, '<');
}
function createNebulae() {
    const nav = $('#periodNav');
    const labelLayer = $('#cloudLabels');
    const overview = document.createElement('button');
    overview.innerHTML = '星云总览 <small lang="en">All nebulae</small>';
    overview.setAttribute('aria-pressed', 'true');
    overview.onclick = () => focusPeriod(-1);
    nav.append(overview);
    periodButtons.push(overview);
    periods.forEach((period, index) => {
        const dates = [
            ...(period.years.match(/\d{4}/g) ?? []).map(Number),
            ...periodArtwork[index].flatMap(i => [artworks[i].dateStart, artworks[i].dateEnd].filter((value) => Number.isFinite(value))),
        ];
        const dateLabel = `${Math.min(...dates)}–${Math.max(...dates)}`;
        const count = lowPower ? 620 : 1350;
        const positions = new Float32Array(count * 3);
        const sizes = new Float32Array(count);
        for (let i = 0; i < count; i++) {
            const arm = i % 3 * Math.PI * 2 / 3;
            const radius = Math.pow(Math.random(), .78) * 5.7;
            const angle = arm + radius * 1.05 + (Math.random() - .5) * (1.7 - radius * .15);
            const x = Math.cos(angle) * radius;
            const z = Math.sin(angle) * radius;
            const scatter = (Math.random() - .5) * 1.05;
            if (period.movements.includes('Ukiyo-e')) {
                const u = Math.random();
                const waveX = (u - .5) * 11;
                const crest = 2.2 * Math.exp(-Math.pow((u - .60) * 5, 2)) * Math.sin(u * Math.PI * 1.5);
                positions.set([waveX + scatter, crest - .6 + scatter + Math.sin(u * 21) * .19, z * .38], i * 3);
            }
            else {
                positions.set([x, x * .08 + z * .17 + scatter, z * .78], i * 3);
            }
            sizes[i] = Math.random() < .24 ? 17 + Math.random() * 23 : .75 + Math.random() * 2.5;
        }
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
        const material = new THREE.ShaderMaterial({
            uniforms: { tint: { value: cloudColors[index] }, ratio: { value: Math.min(devicePixelRatio, 1.5) } },
            vertexShader: `
        attribute float aSize;
        uniform float ratio;
        varying float strength;
        void main() {
          vec4 view = modelViewMatrix * vec4(position, 1.);
          gl_Position = projectionMatrix * view;
          gl_PointSize = clamp(aSize * ratio * 34. / max(4., -view.z), 1., 64.);
          strength = aSize > 8. ? .12 : .69;
        }`,
            fragmentShader: `
        uniform vec3 tint;
        varying float strength;
        void main() {
          float r = length(gl_PointCoord - .5) * 2.;
          float glow = pow(max(0., 1. - r), 2.3);
          gl_FragColor = vec4(tint, glow * strength);
          #include <colorspace_fragment>
        }`,
            transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        });
        const cloud = new THREE.Points(geometry, material);
        cloud.position.copy(centers[index]);
        scene.add(cloud);
        const button = document.createElement('button');
        button.style.setProperty('--period', period.color);
        button.innerHTML = `<span>${period.zh}</span><small lang="en">${period.en}</small><time>${dateLabel}</time>`;
        button.setAttribute('aria-pressed', 'false');
        button.onclick = () => focusPeriod(index);
        nav.append(button);
        periodButtons.push(button);
        const label = document.createElement('button');
        label.style.setProperty('--period', period.color);
        label.innerHTML = `<span>${period.zh}</span><small lang="en">${period.en}</small>`;
        label.onclick = () => focusPeriod(index);
        labelLayer.append(label);
        cloudLabels.push(label);
    });
}
function updateCloudLabels() {
    camera.updateMatrixWorld();
    cloudLabels.forEach((label, index) => {
        projected.copy(centers[index]);
        projected.x += index === periods.length - 1 ? -.5 : index % 2 ? 3.3 : -3.3;
        projected.z += 2;
        projected.project(camera);
        label.hidden = activePeriod >= 0 || Math.abs(projected.x) > .93 || Math.abs(projected.y) > .85 || projected.z > 1;
        label.style.left = `${(projected.x * .5 + .5) * 100}%`;
        label.style.top = `${(.5 - projected.y * .5) * 100}%`;
    });
}
function artworkUrl(path) {
    return new URL(`..${path}`, import.meta.url).href;
}
function positionFlight(f, t, out) {
    const p = f.phase + t * f.speed;
    const center = centers[f.period];
    const radius = f.radius + Math.sin(p * 1.6 + f.seed) * .24;
    const x = Math.cos(p) * radius;
    const z = Math.sin(p) * radius * .79;
    out.position.set(center.x + x, center.y + x * .08 + z * .17 + Math.sin(f.seed) * .67, center.z + z * .55 - 1.8);
    out.rotation.set(Math.sin(p) * .14, Math.sin(p + f.seed) * .37, .07);
    out.rotateZ(Math.sin(p * 1.4 + f.seed) * .18);
    if (f.featured) {
        out.position.set(center.x, center.y + Math.sin(t * .42 + f.period) * .16, center.z + 1.45);
        out.rotation.set(.01, Math.sin(t * .25 + f.period) * .08, 0);
    }
    const art = artworks[f.artIndex];
    const w = f.size * Math.sqrt(art.aspect), h = f.size / Math.sqrt(art.aspect);
    out.scale.set(f.hidden ? 0 : w, f.hidden ? 0 : h, .24);
    out.updateMatrix();
}
function createArtStream() {
    const placeholder = document.createElement('canvas');
    placeholder.width = placeholder.height = 2;
    const context = placeholder.getContext('2d');
    context.fillStyle = '#33241a';
    context.fillRect(0, 0, 2, 2);
    const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    textures.push(...artworks.map(() => {
        const texture = new THREE.CanvasTexture(placeholder);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = anisotropy;
        return texture;
    }));
    const paintGeo = new THREE.PlaneGeometry(1, 1);
    const frameShape = new THREE.Shape();
    frameShape.moveTo(-.56, -.56);
    frameShape.lineTo(.56, -.56);
    frameShape.lineTo(.56, .56);
    frameShape.lineTo(-.56, .56);
    frameShape.closePath();
    const frameHole = new THREE.Path();
    frameHole.moveTo(-.49, -.49);
    frameHole.lineTo(-.49, .49);
    frameHole.lineTo(.49, .49);
    frameHole.lineTo(.49, -.49);
    frameHole.closePath();
    frameShape.holes.push(frameHole);
    const frameGeo = new THREE.ExtrudeGeometry(frameShape, { depth: .14, bevelEnabled: true, bevelSize: .018, bevelThickness: .018, bevelSegments: 2 });
    frameGeo.translate(0, 0, -.07);
    for (let ai = 0; ai < artworks.length; ai++) {
        const period = periodByArtwork[ai];
        const members = periodArtwork[period];
        const member = members.indexOf(ai);
        const actual = 1;
        const paintMat = new THREE.MeshStandardMaterial({ map: textures[ai], emissiveMap: textures[ai], emissive: 0xffffff, emissiveIntensity: .20, roughness: .58, metalness: 0, side: THREE.DoubleSide });
        const frameMat = new THREE.MeshStandardMaterial({ color: ai % 3 === 0 ? 0x17100b : 0xaa7935, roughness: ai % 3 === 0 ? .4 : .24, metalness: ai % 3 === 0 ? .24 : .75 });
        const pm = new THREE.InstancedMesh(paintGeo, paintMat, actual);
        const fm = new THREE.InstancedMesh(frameGeo, frameMat, actual);
        pm.name = `paint-${ai}`;
        fm.name = `frame-${ai}`;
        pm.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        fm.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        pm.userData.artIndex = ai;
        fm.userData.artIndex = ai;
        paintingMeshes.push(pm);
        frameMeshes.push(fm);
        scene.add(fm, pm);
        pm.boundingSphere = new THREE.Sphere(centers[period], 9);
        fm.boundingSphere = pm.boundingSphere;
        for (let j = 0; j < actual; j++) {
            const featured = artworks[ai].slug === periodTours[period].hero;
            const radius = 2.45 + (member % 4) * .66;
            const f = { artIndex: ai, groupIndex: paintingMeshes.length - 1, instanceId: j, period,
                phase: member * Math.PI * 2 / members.length, radius, speed: .047,
                size: featured ? 1.95 : .46 + (member % 3) * .09,
                seed: (member * 2.39996) % (Math.PI * 2), hidden: false, featured };
            flights.push(f);
            flightLookup.set(`${pm.uuid}:${j}`, f);
            positionFlight(f, 0, dummy);
            pm.setMatrixAt(j, dummy.matrix);
            dummy.scale.multiplyScalar(1.13);
            dummy.updateMatrix();
            fm.setMatrixAt(j, dummy.matrix);
            fm.setColorAt(j, gold);
        }
        pm.instanceMatrix.needsUpdate = true;
        fm.instanceMatrix.needsUpdate = true;
        if (fm.instanceColor)
            fm.instanceColor.needsUpdate = true;
    }
}
function loadArtTextures() {
    const queue = [...flights.filter(f => f.featured), ...flights.filter(f => !f.featured)];
    let next = 0;
    async function worker() {
        while (next < queue.length) {
            const { artIndex } = queue[next++];
            const src = artworkUrl(artworks[artIndex].image.replace('/artworks/', '/artworks/thumbs/'));
            const image = new Image();
            const loaded = await new Promise(resolve => {
                const finish = (ok) => {
                    clearTimeout(timer);
                    image.onload = image.onerror = null;
                    if (!ok)
                        image.removeAttribute('src');
                    resolve(ok);
                };
                const timer = setTimeout(() => finish(false), 12000);
                image.onload = () => finish(true);
                image.onerror = () => finish(false);
                image.src = src;
            });
            if (!loaded)
                continue;
            const texture = textures[artIndex];
            texture.image = image;
            texture.needsUpdate = true;
        }
    }
    for (let i = 0; i < (lowPower ? 4 : 7); i++)
        void worker();
}
function updateFlights(t) {
    for (const f of flights) {
        positionFlight(f, t, dummy);
        const pm = paintingMeshes[f.groupIndex], fm = frameMeshes[f.groupIndex];
        pm.setMatrixAt(f.instanceId, dummy.matrix);
        tempPos.copy(dummy.position);
        tempQuat.copy(dummy.quaternion);
        tempScale.copy(dummy.scale).multiplyScalar(1.13);
        dummy.position.copy(tempPos);
        dummy.scale.copy(tempScale);
        dummy.updateMatrix();
        fm.setMatrixAt(f.instanceId, dummy.matrix);
    }
    for (const m of paintingMeshes)
        m.instanceMatrix.needsUpdate = true;
    for (const m of frameMeshes)
        m.instanceMatrix.needsUpdate = true;
}
function createFocusObject(art, texture) {
    const g = new THREE.Group();
    const h = 3.2 / Math.sqrt(art.aspect), w = h * art.aspect;
    const backing = new THREE.Mesh(new THREE.BoxGeometry(w + 0.36, h + 0.36, .24), new THREE.MeshStandardMaterial({ color: 0x9b6a2d, metalness: .82, roughness: .22 }));
    const inner = new THREE.Mesh(new THREE.BoxGeometry(w + 0.13, h + 0.13, .275), new THREE.MeshStandardMaterial({ color: 0x180e08, roughness: .38, metalness: .18 }));
    const painting = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }));
    painting.position.z = .145;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(Math.max(w, h) * .03, .02, 6, 32), new THREE.MeshStandardMaterial({ color: 0xd5ae62, metalness: .9, roughness: .2 }));
    rim.scale.y = .12;
    rim.position.z = .2;
    g.add(backing, inner, painting, rim);
    new THREE.TextureLoader().load(artworkUrl(art.image), detail => {
        if (focusGroup !== g) {
            detail.dispose();
            return;
        }
        detail.colorSpace = THREE.SRGBColorSpace;
        painting.material.map = detail;
        g.userData.detailTexture = detail;
    });
    return g;
}
function disposeFocusObject(group) {
    group.removeFromParent();
    group.userData.detailTexture?.dispose();
    for (const child of group.children) {
        if (!(child instanceof THREE.Mesh))
            continue;
        child.geometry.dispose();
        child.material.dispose();
    }
}
function readInstanceWorld(f) {
    paintingMeshes[f.groupIndex].getMatrixAt(f.instanceId, dummy.matrix);
    dummy.matrix.decompose(tempPos, tempQuat, tempScale);
    return { position: tempPos.clone(), quaternion: tempQuat.clone(), scale: tempScale.clone() };
}
function selectFlight(f) {
    if (selected || intro || cinematic || periodFlight)
        return;
    selected = f;
    hover = null;
    hoverLabel.classList.remove('visible');
    savedCamera.yaw = yaw;
    savedCamera.pitch = pitch;
    savedCamera.distance = distance;
    savedCamera.center.copy(moveCenter);
    const world = readInstanceWorld(f);
    f.hidden = true;
    focusGroup = createFocusObject(artworks[f.artIndex], textures[f.artIndex]);
    focusGroup.position.copy(world.position);
    focusGroup.quaternion.copy(world.quaternion);
    focusGroup.scale.setScalar(Math.max(.35, world.scale.y / 3.2));
    scene.add(focusGroup);
    camera.attach(focusGroup);
    focusGroup.userData.baseScale = 1;
    const mobile = innerWidth <= 800;
    const side = mobile ? 0 : -2.1;
    const targetZ = mobile ? -5.3 : -6.2;
    zoom = artworkFit(artworks[f.artIndex]);
    gsap.to(focusGroup.position, { x: side, y: mobile ? 1.3 : .1, z: targetZ, duration: 1.55, ease: 'power3.inOut' });
    gsap.to(focusGroup.rotation, { x: 0, y: 0, z: 0, duration: 1.55, ease: 'power3.inOut' });
    gsap.to(focusGroup.scale, { x: zoom, y: zoom, z: zoom, duration: 1.55, ease: 'power3.inOut' });
    gsap.to(renderer, { toneMappingExposure: .62, duration: 1.2, ease: 'power2.out' });
    fillPanel(artworks[f.artIndex]);
    artPanel.classList.add('open');
    artPanel.setAttribute('aria-hidden', 'false');
    app.classList.add('viewing');
    playChime();
}
function artworkFit(art) {
    if (innerWidth > 800)
        return 1;
    const visibleWidth = 2 * 5.3 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect;
    return Math.min(.72, visibleWidth * .86 / (3.2 * Math.sqrt(art.aspect) + .36));
}
function fillPanel(a) {
    artPanel.scrollTop = 0;
    const [title, artist, description] = localized(a);
    const period = periods[periodByArtwork[artworks.indexOf(a)]];
    $('#artPeriod').textContent = `${period.zh} · ${period.en}`;
    $('#artPeriod').style.color = period.color;
    $('#artMovement').textContent = `${movementZh[a.movement]} · ${a.movement} · ${a.year}`;
    $('#artTitle').textContent = title;
    $('#artTitleEn').textContent = a.title;
    $('#artArtist').textContent = `${artist} · ${a.artist}`;
    $('#artDescription').textContent = description;
    $('#artDescriptionEn').textContent = a.description;
    const source = $('#artSource');
    source.textContent = a.sourcePage
        ? `芝加哥艺术博物馆 · ${a.source} · ${a.license}`
        : '维基共享资源 · Wikimedia Commons / 公共领域 · Public domain';
    if (a.sourcePage)
        source.href = a.sourcePage;
    else
        source.removeAttribute('href');
    const singleWork = periodArtwork[periodByArtwork[artworks.indexOf(a)]].length < 2;
    $('#prevArt').disabled = singleWork;
    $('#nextArt').disabled = singleWork;
}
let artworkTransition = false;
function returnArtwork() {
    if (!selected || !focusGroup || artworkTransition)
        return;
    artworkTransition = true;
    const returning = selected;
    const group = focusGroup;
    artPanel.classList.remove('open');
    artPanel.setAttribute('aria-hidden', 'true');
    gsap.killTweensOf([group.position, group.rotation, group.scale]);
    scene.attach(group);
    const start = group.position.clone();
    positionFlight(returning, motionTime, dummy);
    const live = { quaternion: dummy.quaternion.clone() };
    const progress = { value: 0 };
    gsap.to(progress, { value: 1, duration: 1.35, ease: 'power3.inOut', onUpdate: () => {
            positionFlight(returning, motionTime, dummy);
            group.position.copy(start).lerp(dummy.position, progress.value);
            group.position.y += Math.sin(progress.value * Math.PI);
        } });
    gsap.to(group.quaternion, { x: live.quaternion.x, y: live.quaternion.y, z: live.quaternion.z, w: live.quaternion.w, duration: 1.35, ease: 'power3.inOut' });
    const scale = returning.size / 3.2;
    gsap.to(group.scale, { x: scale, y: scale, z: scale, duration: 1.35, ease: 'power3.in', onComplete: () => { disposeFocusObject(group); returning.hidden = false; focusGroup = null; selected = null; artworkTransition = false; app.classList.remove('viewing'); } });
    gsap.to(renderer, { toneMappingExposure: 1.05, duration: 1.1 });
    targetYaw = savedCamera.yaw;
    targetPitch = savedCamera.pitch;
    targetDistance = savedCamera.distance;
    targetCenter.copy(savedCamera.center);
    moveCenter.copy(savedCamera.center);
}
function changeArtwork(direction) {
    if (!selected || !focusGroup || artworkTransition)
        return;
    const members = periodArtwork[selected.period];
    if (members.length < 2)
        return;
    artworkTransition = true;
    const next = members[(members.indexOf(selected.artIndex) + direction + members.length) % members.length];
    const nf = flights.find(f => f.artIndex === next && !f.hidden);
    selected.hidden = false;
    nf.hidden = true;
    selected = nf;
    fillPanel(artworks[next]);
    const old = focusGroup;
    gsap.to(old.position, { x: direction > 0 ? -7 : 7, duration: .55, ease: 'power2.in', onComplete: () => {
            disposeFocusObject(old);
            focusGroup = createFocusObject(artworks[next], textures[next]);
            camera.add(focusGroup);
            const mobile = innerWidth <= 800;
            focusGroup.position.set(direction > 0 ? 7 : -7, mobile ? 1.3 : .1, mobile ? -5.3 : -6.2);
            zoom = artworkFit(artworks[next]);
            focusGroup.scale.setScalar(zoom);
            gsap.to(focusGroup.position, { x: mobile ? 0 : -2.1, duration: .7, ease: 'power3.out', onComplete: () => { artworkTransition = false; } });
        } });
}
function updateCamera(dt) {
    if (intro || cinematic || selected)
        return;
    yaw = THREE.MathUtils.damp(yaw, targetYaw, 5, dt);
    pitch = THREE.MathUtils.damp(pitch, targetPitch, 5, dt);
    distance = THREE.MathUtils.damp(distance, targetDistance, 5, dt);
    const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
    const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    let speed = dt * 8;
    if (keys.has('w'))
        targetCenter.addScaledVector(forward, speed);
    if (keys.has('s'))
        targetCenter.addScaledVector(forward, -speed);
    if (keys.has('a'))
        targetCenter.addScaledVector(right, -speed);
    if (keys.has('d'))
        targetCenter.addScaledVector(right, speed);
    const radial = Math.hypot(targetCenter.x, targetCenter.z);
    if (radial > 12) {
        targetCenter.x *= 12 / radial;
        targetCenter.z *= 12 / radial;
    }
    moveCenter.lerp(targetCenter, 1 - Math.exp(-4 * dt));
    const cp = Math.cos(pitch);
    camera.position.set(moveCenter.x + Math.sin(yaw) * cp * distance, Math.max(1.2, moveCenter.y + Math.sin(pitch) * distance), moveCenter.z + Math.cos(yaw) * cp * distance);
    const cameraRadius = Math.hypot(camera.position.x, camera.position.z);
    if (cameraRadius > 27.5) {
        camera.position.x *= 27.5 / cameraRadius;
        camera.position.z *= 27.5 / cameraRadius;
    }
    camera.lookAt(moveCenter);
}
function runIntro() {
    camera.position.set(0, .85, 25);
    camera.lookAt(0, 18, 0);
    renderer.toneMappingExposure = .7;
    const state = { lookY: 18 };
    const tl = gsap.timeline({ onComplete: skipIntro });
    tl.to(renderer, { toneMappingExposure: 1.08, duration: 1.8, ease: 'power1.inOut' }, 0)
        .to(camera.position, { x: -4, y: 3.3, z: 22, duration: 2.4, ease: 'power2.inOut' }, 0)
        .to(state, { lookY: 20, duration: 2.4, onUpdate: () => camera.lookAt(0, state.lookY, 0) }, 0)
        .to(camera.position, { x: 5, y: 11, z: 17, duration: 3.2, ease: 'power2.inOut' }, 2.25)
        .to(state, { lookY: 13, duration: 3.2, onUpdate: () => camera.lookAt(0, state.lookY, 0) }, 2.25)
        .to(camera.position, { x: 1.58, y: 11.1, z: 26.3, duration: 2.5, ease: 'power2.inOut' }, 5.45)
        .to(state, { lookY: 17, duration: 2.5, onUpdate: () => camera.lookAt(0, state.lookY, 0) }, 5.45);
    window.introTimeline = tl;
}
function skipIntro() { const tl = window.introTimeline; if (tl)
    tl.kill(); intro = false; yaw = targetYaw = .06; pitch = targetPitch = -.22; distance = targetDistance = 27; moveCenter.copy(exploreCenter); targetCenter.copy(exploreCenter); updateCamera(0); renderer.toneMappingExposure = 1.05; $('#skipIntro').style.display = 'none'; }
function toggleCinematic() {
    if (selected || !flights.length)
        return;
    if (intro)
        skipIntro();
    periodFlight?.kill();
    periodFlight = null;
    cinematic = !cinematic;
    app.classList.toggle('cinematic', cinematic);
    app.classList.toggle('ui-hidden', cinematic);
    cinematicStart = elapsed;
    if (!cinematic)
        focusPeriod(activePeriod);
}
function updateCinematic() {
    const t = ((elapsed - cinematicStart) % 20) / 20;
    const a = t * Math.PI * 2;
    if (t < .22) {
        const q = t / .22;
        camera.position.set(-2 + q * 7, .65 + q * 8, 25 - q * 12);
        camera.lookAt(Math.sin(q * 3) * 3, 15 + q * 2, 0);
    }
    else if (t < .55) {
        const q = (t - .22) / .33;
        const ang = -.4 + q * Math.PI * 1.75;
        camera.position.set(Math.cos(ang) * (12 - q * 3), 9 + q * 7, Math.sin(ang) * (12 - q * 3));
        camera.lookAt(0, 13 + q * 5, 0);
    }
    else if (t < .82) {
        const q = (t - .55) / .27;
        const ang = 2.2 + q * Math.PI * 1.5;
        camera.position.set(Math.cos(ang) * 24, 16 + Math.sin(q * Math.PI) * 4, Math.sin(ang) * 24);
        camera.lookAt(0, 15, 0);
    }
    else {
        const q = (t - .82) / .18;
        camera.position.set(4 * (1 - q), 16 + q * 7, 15 * (1 - q) + 7);
        camera.lookAt(0, 22 + q * 15, 0);
    }
    camera.rotation.z = Math.sin(a) * .012;
}
let audioCtx = null, master = null;
function toggleSound() {
    const btn = $('#soundBtn');
    if (!audioCtx) {
        audioCtx = new AudioContext();
        master = audioCtx.createGain();
        master.gain.value = .1;
        master.connect(audioCtx.destination);
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.value = 58;
        gain.gain.value = .13;
        osc.connect(gain).connect(master);
        osc.start();
        const osc2 = audioCtx.createOscillator();
        const g2 = audioCtx.createGain();
        osc2.type = 'triangle';
        osc2.frequency.value = 87;
        g2.gain.value = .03;
        osc2.connect(g2).connect(master);
        osc2.start();
        btn.setAttribute('aria-pressed', 'true');
        btn.querySelector('i').textContent = '开 · On';
    }
    else {
        const on = btn.getAttribute('aria-pressed') === 'true';
        master.gain.setTargetAtTime(on ? 0 : .1, audioCtx.currentTime, .15);
        btn.setAttribute('aria-pressed', String(!on));
        btn.querySelector('i').textContent = on ? '关 · Off' : '开 · On';
    }
}
function playChime() { if (!audioCtx || !master || master.gain.value === 0)
    return; const o = audioCtx.createOscillator(), g = audioCtx.createGain(); o.frequency.setValueAtTime(330, audioCtx.currentTime); o.frequency.exponentialRampToValueAtTime(620, audioCtx.currentTime + .7); g.gain.setValueAtTime(.08, audioCtx.currentTime); g.gain.exponentialRampToValueAtTime(.001, audioCtx.currentTime + 1.2); o.connect(g).connect(master); o.start(); o.stop(audioCtx.currentTime + 1.2); }
function pick() {
    if (intro || cinematic || selected || periodFlight)
        return;
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(paintingMeshes, false)[0] ?? raycaster.intersectObjects(frameMeshes, false)[0];
    const mesh = hit?.object;
    const paintMesh = mesh && paintingMeshes[mesh.userData.artIndex];
    const next = hit?.instanceId !== undefined && paintMesh ? flightLookup.get(`${paintMesh.uuid}:${hit.instanceId}`) ?? null : null;
    if (next !== hover) {
        if (hover) {
            const fm = frameMeshes[hover.groupIndex];
            fm.setColorAt(hover.instanceId, gold);
            if (fm.instanceColor)
                fm.instanceColor.needsUpdate = true;
        }
        hover = next;
        if (hover) {
            const fm = frameMeshes[hover.groupIndex];
            fm.setColorAt(hover.instanceId, hotGold);
            if (fm.instanceColor)
                fm.instanceColor.needsUpdate = true;
            const a = artworks[hover.artIndex];
            const [title, artist] = localized(a);
            hoverLabel.querySelector('span').textContent = `${title} · ${a.title}`;
            hoverLabel.querySelector('small').textContent = `${artist} · ${a.artist}`;
            hoverLabel.classList.add('visible');
            canvas.style.cursor = 'pointer';
        }
        else {
            hoverLabel.classList.remove('visible');
            canvas.style.cursor = 'grab';
        }
    }
}
const dragStart = new THREE.Vector2();
canvas.addEventListener('pointerdown', e => { if (!e.isPrimary)
    return; dragging = true; dragX = e.clientX; dragY = e.clientY; dragStart.set(dragX, dragY); canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', e => {
    if (!e.isPrimary)
        return;
    pointer.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2);
    hoverLabel.style.left = `${e.clientX}px`;
    hoverLabel.style.top = `${e.clientY}px`;
    if (dragging && !intro && !cinematic && !selected && !periodFlight) {
        const dx = e.clientX - dragX;
        const dy = e.clientY - dragY;
        targetYaw -= dx * .004;
        targetPitch = THREE.MathUtils.clamp(targetPitch + dy * .003, -.55, .65);
        dragX = e.clientX;
        dragY = e.clientY;
    }
    else if (!dragging && e.pointerType === 'mouse') {
        pick();
    }
});
canvas.addEventListener('pointerup', e => {
    if (!e.isPrimary)
        return;
    const moved = Math.hypot(e.clientX - dragStart.x, e.clientY - dragStart.y);
    dragging = false;
    if (intro || moved >= 7 || lastTouchDistance)
        return;
    pointer.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2);
    pick();
    if (hover)
        selectFlight(hover);
});
canvas.addEventListener('pointercancel', () => { dragging = false; });
canvas.addEventListener('wheel', e => { e.preventDefault(); if (selected && focusGroup) {
    zoom = THREE.MathUtils.clamp(zoom - e.deltaY * .0008, .65, 1.9);
    gsap.to(focusGroup.scale, { x: zoom, y: zoom, z: zoom, duration: .35 });
}
else
    targetDistance = THREE.MathUtils.clamp(targetDistance + e.deltaY * .012, 9, 32); }, { passive: false });
canvas.addEventListener('touchmove', e => { if (e.touches.length === 2) {
    const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
    if (lastTouchDistance)
        targetDistance = THREE.MathUtils.clamp(targetDistance + (lastTouchDistance - d) * .025, 9, 32);
    lastTouchDistance = d;
} }, { passive: true });
canvas.addEventListener('touchend', () => lastTouchDistance = 0);
addEventListener('keydown', e => { keys.add(e.key.toLowerCase()); if (e.code === 'Space' && !(e.target instanceof HTMLButtonElement)) {
    e.preventDefault();
    if (!e.repeat)
        paused = !paused;
} if (e.key === 'Escape') {
    if (cinematic)
        toggleCinematic();
    else if (selected)
        returnArtwork();
} if (e.key.toLowerCase() === 'r')
    resetView(); if (e.key.toLowerCase() === 'f')
    document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); });
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.fov = camera.aspect < .8 ? 74 : 63;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
    renderer.setPixelRatio(Math.min(devicePixelRatio, lowPower ? 1.3 : 1.75));
    if (selected && focusGroup && !artworkTransition) {
        const mobile = innerWidth <= 800;
        zoom = artworkFit(artworks[selected.artIndex]);
        gsap.killTweensOf([focusGroup.position, focusGroup.scale]);
        focusGroup.position.set(mobile ? 0 : -2.1, mobile ? 1.3 : .1, mobile ? -5.3 : -6.2);
        focusGroup.scale.setScalar(zoom);
    }
});
function resetView() { focusPeriod(-1); }
$('#skipIntro').onclick = skipIntro;
$('#soundBtn').onclick = toggleSound;
$('#cinematicBtn').onclick = toggleCinematic;
$('#fullscreenBtn').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
$('#resetBtn').onclick = resetView;
$('#ratioBtn').onclick = () => { const on = app.classList.toggle('portrait-preview'); $('#ratioBtn i').textContent = on ? '9:16' : '16:9'; };
$('#closeArt').onclick = $('#returnBtn').onclick = returnArtwork;
$('#nextArt').onclick = () => changeArtwork(1);
$('#prevArt').onclick = () => changeArtwork(-1);
$('#zoomIn').onclick = () => { if (focusGroup) {
    zoom = Math.min(1.9, zoom + .18);
    gsap.to(focusGroup.scale, { x: zoom, y: zoom, z: zoom, duration: .35 });
} };
$('#zoomOut').onclick = () => { if (focusGroup) {
    zoom = Math.max(.65, zoom - .18);
    gsap.to(focusGroup.scale, { x: zoom, y: zoom, z: zoom, duration: .35 });
} };
function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), .05);
    elapsed += dt;
    if (!paused)
        motionTime += dt;
    if (cinematic)
        updateCinematic();
    else if (!periodFlight)
        updateCamera(dt);
    updateFlights(motionTime);
    updateCloudLabels();
    const dust = scene.getObjectByName('dust');
    if (dust)
        dust.rotation.y = motionTime * .005;
    renderer.render(scene, camera);
}
async function init() {
    createArchitecture();
    createDust();
    createNebulae();
    createArtStream();
    updateFlights(0);
    loading.classList.add('hidden');
    runIntro();
    animate();
    loadArtTextures();
}
init().catch(err => { console.error(err); loading.querySelector('p').textContent = '无法加载藏品 · Unable to load the collection'; });
