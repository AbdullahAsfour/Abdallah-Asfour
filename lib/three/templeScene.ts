import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ERA_THEMES,
  clampScrollDepth,
  computeInterpolatedCameraRig,
} from '../egyptology/gameLogic';
import type {
  ArtifactShape,
  CameraPreset,
  CharacterId,
  GameShellState,
} from '../egyptology/types';
import {
  createMorphingArtifactAltar,
  type MorphingArtifactController,
} from './morphingArtifacts';
import {
  createCharacterStage,
  type CharacterStageController,
} from './sculptedCharacters';
import {
  createTempleMaterialLibrary,
  type TempleMaterialLibrary,
} from './texturesAndMaterials';

export interface TempleSceneOptions {
  container: HTMLDivElement;
  onDepthChange?: (depth: number, layerIndex: number) => void;
  getAudioEnergy?: () => number;
}

export interface TempleSceneHandle {
  setShellState: (state: GameShellState, snap?: boolean) => void;
  setTargetDepth: (depth: number, snap?: boolean) => void;
  nudgeDepth: (delta: number) => void;
  setEraIndex: (eraIndex: number) => void;
  setCharacter: (characterId: CharacterId) => void;
  setArtifact: (shape: ArtifactShape) => void;
  setCameraPreset: (preset: CameraPreset) => void;
  setSpeaking: (speaking: boolean) => void;
  triggerCelebration: () => void;
  triggerGateOpening: () => void;
  dispose: () => void;
}

// Pre-allocated scratch math helpers (zero GC inside animation loop)
const _v3A = new THREE.Vector3();
const _v3B = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _colorA = new THREE.Color();
const _colorB = new THREE.Color();

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createPapyrusColumn(mats: TempleMaterialLibrary): THREE.Group {
  const col = new THREE.Group();

  // Stepped circular plinth (bottom-center pivot flush at y = 0)
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 1.08, 0.42, 20),
    mats.sandstoneCarved
  );
  base.position.y = 0.21;
  base.receiveShadow = true;
  col.add(base);

  // Sculpted LatheGeometry papyrus bundle shaft + blooming bell capital
  const profile = [
    new THREE.Vector2(0.76, 0.42),
    new THREE.Vector2(0.84, 1.05),
    new THREE.Vector2(0.74, 3.8),
    new THREE.Vector2(0.68, 6.2),
    new THREE.Vector2(0.62, 6.8),
    new THREE.Vector2(0.7, 7.1),
    new THREE.Vector2(1.18, 8.1),
    new THREE.Vector2(1.26, 8.35),
    new THREE.Vector2(0.96, 8.45),
  ];
  const shaft = new THREE.Mesh(new THREE.LatheGeometry(profile, 22), mats.sandstoneWall);
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  col.add(shaft);

  // Gilded collar bands around the neck of the capital
  for (let i = 0; i < 3; i++) {
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.66 + i * 0.02, 0.045, 8, 24),
      i === 1 ? mats.lapisLazuli : mats.brushedGold
    );
    band.rotation.x = Math.PI / 2;
    band.position.y = 6.72 + i * 0.14;
    col.add(band);
  }

  // Square stone abacus supporting architrave beam
  const abacus = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.42, 1.75),
    mats.sandstoneCarved
  );
  abacus.position.y = 8.66;
  abacus.castShadow = true;
  col.add(abacus);

  // Soft radial contact shadow
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1.45, 20), mats.contactShadow);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.015;
  col.add(shadow);

  return col;
}

function createBronzeBrazier(mats: TempleMaterialLibrary): {
  group: THREE.Group;
  flameOuter: THREE.Mesh;
  flameCore: THREE.Mesh;
} {
  const group = new THREE.Group();

  const foot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.48, 0.24, 16),
    mats.agedBronze
  );
  foot.position.y = 0.12;
  group.add(foot);

  // Tripod legs
  for (let i = 0; i < 3; i++) {
    const angle = (i * Math.PI * 2) / 3;
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.065, 1.45, 10),
      mats.agedBronze
    );
    leg.position.set(Math.cos(angle) * 0.24, 0.84, Math.sin(angle) * 0.24);
    leg.rotation.z = -Math.cos(angle) * 0.1;
    leg.rotation.x = Math.sin(angle) * 0.1;
    group.add(leg);
  }

  // Sculpted bronze fire bowl
  const bowlProfile = [
    new THREE.Vector2(0.18, 1.38),
    new THREE.Vector2(0.45, 1.56),
    new THREE.Vector2(0.56, 1.82),
    new THREE.Vector2(0.46, 1.84),
    new THREE.Vector2(0.38, 1.62),
  ];
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(bowlProfile, 20), mats.agedBronze);
  bowl.castShadow = true;
  group.add(bowl);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.032, 8, 24), mats.brushedGold);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 1.82;
  group.add(rim);

  const embers = new THREE.Mesh(
    new THREE.SphereGeometry(0.34, 12, 8),
    mats.emissiveGold
  );
  embers.scale.set(1, 0.35, 1);
  embers.position.y = 1.72;
  group.add(embers);

  // Dynamic dual-layer procedural flame
  const flameOuterMat = new THREE.MeshBasicMaterial({
    color: 0xff7b1c,
    transparent: true,
    opacity: 0.78,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const flameCoreMat = new THREE.MeshBasicMaterial({
    color: 0xffe69c,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const flameOuter = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.92, 12), flameOuterMat);
  flameOuter.position.y = 2.18;
  group.add(flameOuter);

  const flameCore = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.56, 10), flameCoreMat);
  flameCore.position.y = 2.02;
  group.add(flameCore);

  const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.75, 16), mats.contactShadow);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.015;
  group.add(shadow);

  return { group, flameOuter, flameCore };
}

function createPylonGateLayer(mats: TempleMaterialLibrary): {
  group: THREE.Group;
  leftDoorPivot: THREE.Group;
  rightDoorPivot: THREE.Group;
} {
  const group = new THREE.Group();

  // Monumental battered trapezoidal pylon towers on both sides of the doorway
  const towerShape = new THREE.Shape();
  towerShape.moveTo(-4.8, 0);
  towerShape.lineTo(4.8, 0);
  towerShape.lineTo(3.7, 13.5);
  towerShape.lineTo(-3.7, 13.5);
  towerShape.closePath();

  const towerGeo = new THREE.ExtrudeGeometry(towerShape, {
    depth: 3.4,
    bevelEnabled: true,
    bevelThickness: 0.22,
    bevelSize: 0.18,
    bevelSegments: 2,
  });
  towerGeo.center();

  for (const side of [-1, 1]) {
    const tower = new THREE.Mesh(towerGeo, mats.sandstoneWall);
    tower.position.set(side * 8.1, 6.75, 0);
    tower.castShadow = true;
    tower.receiveShadow = true;
    group.add(tower);

    // Gilded cornice trim along pylon top
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.45, 4.1), mats.brushedGold);
    cornice.position.set(side * 8.1, 13.65, 0);
    group.add(cornice);

    // Flanking monumental courtyard obelisks in front of pylons
    const obBase = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.3, 2.0), mats.redGranite);
    obBase.position.set(side * 5.6, 0.65, 4.2);
    group.add(obBase);

    const obShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.78, 10.6, 4),
      mats.redGranite
    );
    obShaft.rotation.y = Math.PI / 4;
    obShaft.position.set(side * 5.6, 6.6, 4.2);
    obShaft.castShadow = true;
    group.add(obShaft);

    const obTip = new THREE.Mesh(
      new THREE.ConeGeometry(0.42, 0.95, 4),
      mats.brushedGold
    );
    obTip.rotation.y = Math.PI / 4;
    obTip.position.set(side * 5.6, 12.37, 4.2);
    group.add(obTip);
  }

  // Central lintel bridge with winged solar disk emblem
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.5, 3.6), mats.sandstoneCarved);
  lintel.position.set(0, 9.6, 0);
  lintel.castShadow = true;
  group.add(lintel);

  const sunDisk = new THREE.Mesh(new THREE.SphereGeometry(0.62, 18, 16), mats.emissiveGold);
  sunDisk.scale.set(1, 1, 0.45);
  sunDisk.position.set(0, 9.6, 1.9);
  group.add(sunDisk);

  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.48, 0.25), mats.brushedGold);
    wing.position.set(side * 1.9, 9.6, 1.88);
    wing.rotation.z = side * -0.06;
    group.add(wing);
  }

  // Solid framed stone doorway jambs (never freestanding doors)
  for (const side of [-1, 1]) {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.75, 8.4, 3.7), mats.sandstoneCarved);
    jamb.position.set(side * 3.1, 4.2, 0);
    group.add(jamb);
  }

  // Articulated Double Bronze & Gold Pylon Doors that swing open when entering the temple!
  const leftDoorPivot = new THREE.Group();
  leftDoorPivot.position.set(-2.72, 0, 0.2);
  const leftLeaf = new THREE.Mesh(new THREE.BoxGeometry(2.68, 8.25, 0.28), mats.agedBronze);
  leftLeaf.position.set(1.34, 4.125, 0);
  leftLeaf.castShadow = true;
  leftDoorPivot.add(leftLeaf);
  const leftTrim = new THREE.Mesh(new THREE.BoxGeometry(2.2, 7.6, 0.34), mats.brushedGold);
  leftTrim.position.set(1.34, 4.125, 0);
  leftDoorPivot.add(leftTrim);
  const leftPanel = new THREE.Mesh(new THREE.BoxGeometry(1.9, 7.1, 0.37), mats.lapisLazuli);
  leftPanel.position.set(1.34, 4.125, 0);
  leftDoorPivot.add(leftPanel);
  group.add(leftDoorPivot);

  const rightDoorPivot = new THREE.Group();
  rightDoorPivot.position.set(2.72, 0, 0.2);
  const rightLeaf = new THREE.Mesh(new THREE.BoxGeometry(2.68, 8.25, 0.28), mats.agedBronze);
  rightLeaf.position.set(-1.34, 4.125, 0);
  rightLeaf.castShadow = true;
  rightDoorPivot.add(rightLeaf);
  const rightTrim = new THREE.Mesh(new THREE.BoxGeometry(2.2, 7.6, 0.34), mats.brushedGold);
  rightTrim.position.set(-1.34, 4.125, 0);
  rightDoorPivot.add(rightTrim);
  const rightPanel = new THREE.Mesh(new THREE.BoxGeometry(1.9, 7.1, 0.37), mats.lapisLazuli);
  rightPanel.position.set(-1.34, 4.125, 0);
  rightDoorPivot.add(rightPanel);
  group.add(rightDoorPivot);

  return { group, leftDoorPivot, rightDoorPivot };
}

function createTimePortalLayer(mats: TempleMaterialLibrary): {
  group: THREE.Group;
  ringOuter: THREE.Mesh;
  ringMid: THREE.Mesh;
  ringInner: THREE.Mesh;
  portalCore: THREE.Mesh;
} {
  const group = new THREE.Group();

  // Monumental Starlit Celestial Vault Dome over Inner Sanctum
  const vault = new THREE.Mesh(
    new THREE.CylinderGeometry(11.5, 11.5, 18, 28, 1, true, 0, Math.PI),
    mats.starVault
  );
  vault.rotation.z = Math.PI / 2;
  vault.rotation.y = Math.PI / 2;
  vault.position.set(0, 7.2, 2);
  group.add(vault);

  // Back Sanctum Wall enclosing the temple interior naturally
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(24, 15, 2), mats.sandstoneWall);
  backWall.position.set(0, 7.5, -5.5);
  backWall.receiveShadow = true;
  group.add(backWall);

  // Monumental Concentric Rotating Astronomical Time Portal Rings
  const ringOuter = new THREE.Mesh(
    new THREE.TorusGeometry(4.6, 0.18, 14, 60),
    mats.brushedGold
  );
  ringOuter.position.set(0, 4.9, -3.5);
  group.add(ringOuter);

  const ringMid = new THREE.Mesh(
    new THREE.TorusGeometry(3.55, 0.14, 12, 54),
    mats.lapisLazuli
  );
  ringMid.position.set(0, 4.9, -3.2);
  group.add(ringMid);

  const ringInner = new THREE.Mesh(
    new THREE.TorusGeometry(2.45, 0.1, 12, 48),
    mats.emissiveTurquoise
  );
  ringInner.position.set(0, 4.9, -2.9);
  group.add(ringInner);

  const portalCore = new THREE.Mesh(
    new THREE.CircleGeometry(2.3, 36),
    new THREE.MeshBasicMaterial({
      color: 0x2c4b7e,
      transparent: true,
      opacity: 0.48,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  portalCore.position.set(0, 4.9, -3.1);
  group.add(portalCore);

  return { group, ringOuter, ringMid, ringInner, portalCore };
}

export function createTempleScene(options: TempleSceneOptions): TempleSceneHandle {
  const { container, onDepthChange, getAudioEnergy } = options;
  const isSoftwareGl = detectSoftwareWebGL();

  const scene = new THREE.Scene();
  const initialEra = ERA_THEMES[0];
  scene.background = new THREE.Color(initialEra.skyColor);
  scene.fog = new THREE.FogExp2(initialEra.fogColor, initialEra.fogDensity);

  const width = Math.max(container.clientWidth, 320);
  const height = Math.max(container.clientHeight, 240);
  const camera = new THREE.PerspectiveCamera(48, width / height, 0.15, 220);
  camera.position.set(0, 6.2, 51.5);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.98;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';

  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  // Mandatory Studio Environment Reflections (RoomEnvironment + PMREMGenerator)
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.38;
  pmremGenerator.dispose();

  const mats = createTempleMaterialLibrary(renderer);

  // ================= LIGHTING RIG (Balanced Cinema 4D Golden Chiaroscuro) =================
  const hemiLight = new THREE.HemisphereLight(
    initialEra.hemiSkyColor,
    initialEra.hemiGroundColor,
    0.52
  );
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(
    initialEra.keyLightColor,
    initialEra.keyLightIntensity
  );
  // Shines from front-right-high (+Z) sculpting Pylon Gate, Obelisks, Columns, and 4D Characters
  keyLight.position.set(16, 28, 48);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 110;
  keyLight.shadow.camera.left = -30;
  keyLight.shadow.camera.right = 30;
  keyLight.shadow.camera.top = 38;
  keyLight.shadow.camera.bottom = -38;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight);

  // Subtle cool lapis rim directional backlight separating silhouettes from temple depth
  const rimLight = new THREE.DirectionalLight(0x6190e8, 0.55);
  rimLight.position.set(-16, 18, -32);
  scene.add(rimLight);

  // 5 unshadowed physically-calibrated dynamic flickering torch PointLights spanning Courtyard -> Inner Sanctum
  const torchPositions: [number, number, number][] = [
    [0, 6.2, 41.5], // Front Pylon Gate & Obelisks warm firelight
    [0, 5.2, 24],   // Hypostyle Hall
    [0, 4.8, 9.5],  // 4D Sculpted Character Gallery warm key
    [0, 4.8, -6.0], // Morphing Sacred Artifact Altar warm key
    [0, 5.2, -21],  // Time Portal Inner Sanctum glow
  ];
  const torchLights: THREE.PointLight[] = [];
  for (const [tx, ty, tz] of torchPositions) {
    const pLight = new THREE.PointLight(initialEra.torchColor, 20, 22, 1.75);
    pLight.position.set(tx, ty, tz);
    scene.add(pLight);
    torchLights.push(pLight);
  }

  // Dedicated cinema hero fill accent illuminating the 4D Sculpted Character face & gold collar
  const characterAccentLight = new THREE.PointLight(0xffdca0, 14, 13, 1.65);
  characterAccentLight.position.set(2.8, 4.1, 7.2);
  scene.add(characterAccentLight);

  // ================= CONTINUOUS DESERT GROUND & TEMPLE AVENUE =================
  const desertGround = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 240),
    mats.desertSand
  );
  desertGround.rotation.x = -Math.PI / 2;
  desertGround.position.y = -0.04;
  desertGround.receiveShadow = true;
  scene.add(desertGround);

  // Distant monumental Giza-style horizon pyramids outside the courtyard (natural outer vista)
  for (const [px, pz, r, h] of [
    [-46, -58, 24, 22],
    [52, -64, 20, 19],
    [-58, 68, 22, 20],
  ] as [number, number, number, number][]) {
    const pyr = new THREE.Mesh(new THREE.ConeGeometry(r, h, 4), mats.sandstoneWall);
    pyr.rotation.y = Math.PI / 4;
    pyr.position.set(px, h / 2 - 0.04, pz);
    scene.add(pyr);
  }

  // Polished Temple Flagstone Processional Floor (offset >= 0.04 above desert ground)
  const templeFloor = new THREE.Mesh(new THREE.BoxGeometry(22, 0.24, 96), mats.templeFloor);
  templeFloor.position.set(0, -0.12, 10);
  templeFloor.receiveShadow = true;
  scene.add(templeFloor);

  // Flanking Carved Temple Enclosure Walls along Layers 2–5
  for (const side of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(1.4, 10.2, 66), mats.sandstoneWall);
    wall.position.set(side * 10.6, 5.1, 1);
    wall.receiveShadow = true;
    scene.add(wall);

    // Upper stone cornice & architrave beams leaving a central clerestory sun opening
    const architrave = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 1.15, 58),
      mats.sandstoneCarved
    );
    architrave.position.set(side * 5.8, 9.4, 3);
    architrave.castShadow = true;
    scene.add(architrave);

    const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.7, 62), mats.sandstoneWall);
    roofSlab.position.set(side * 8.1, 10.25, 2);
    scene.add(roofSlab);
  }

  // ================= LAYER 1 (Z = 34): PYLON GATE & OBELISKS =================
  const pylonLayer = createPylonGateLayer(mats);
  pylonLayer.group.position.set(0, 0, 34);
  scene.add(pylonLayer.group);

  // ================= LAYER 2 (Z = 18): HYPOSTYLE HALL OF COLUMNS =================
  const columnZPositions = [26, 20, 14, 8, -2, -16];
  for (const cz of columnZPositions) {
    for (const side of [-1, 1]) {
      const col = createPapyrusColumn(mats);
      col.position.set(side * 5.8, 0, cz);
      scene.add(col);
    }
  }

  // Dynamic Bronze Braziers lining the outer courtyard AND inner temple axis
  const brazierFlames: { outer: THREE.Mesh; core: THREE.Mesh; phase: number }[] = [];
  for (const [idx, bz] of [40.5, 29, 21, 11, -3, -17].entries()) {
    for (const side of [-1, 1]) {
      const b = createBronzeBrazier(mats);
      b.group.position.set(side * 3.85, 0, bz);
      scene.add(b.group);
      brazierFlames.push({
        outer: b.flameOuter,
        core: b.flameCore,
        phase: idx * 1.3 + side * 0.7,
      });
    }
  }

  // Volumetric Sunbeam Shafts pouring down through the central clerestory roof
  const sunbeamMat = new THREE.MeshBasicMaterial({
    color: 0xffcf70,
    transparent: true,
    opacity: 0.075,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const sunbeams: THREE.Mesh[] = [];
  for (const sz of [22, 4, -10]) {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 3.8, 12.5, 20, 1, true), sunbeamMat);
    shaft.position.set(0, 6.2, sz);
    shaft.rotation.z = -0.14;
    scene.add(shaft);
    sunbeams.push(shaft);
  }

  // ================= LAYER 3 (Z = 4): 4D SCULPTED CHARACTER GALLERY =================
  const characterStage: CharacterStageController = createCharacterStage(mats);
  characterStage.stageGroup.position.set(0, 0, 4);
  scene.add(characterStage.stageGroup);

  // ================= LAYER 4 (Z = -10): MORPHING SACRED ARTIFACT ALTAR =================
  const artifactAltar: MorphingArtifactController = createMorphingArtifactAltar(mats);
  artifactAltar.altarGroup.position.set(0, 0, -10);
  scene.add(artifactAltar.altarGroup);

  // ================= LAYER 5 (Z = -24): INNER SANCTUM & TIME PORTAL =================
  const timePortal = createTimePortalLayer(mats);
  timePortal.group.position.set(0, 0, -24);
  scene.add(timePortal.group);

  // ================= POOLED INSTANCEDMESH GOLDEN DUST MOTES (ZERO-GC) =================
  const DUST_COUNT = 160;
  const dustGeo = new THREE.OctahedronGeometry(0.055, 0);
  const dustMat = new THREE.MeshBasicMaterial({
    color: 0xffe099,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const dustMesh = new THREE.InstancedMesh(dustGeo, dustMat, DUST_COUNT);
  dustMesh.frustumCulled = false;

  const dustBaseX = new Float32Array(DUST_COUNT);
  const dustBaseY = new Float32Array(DUST_COUNT);
  const dustBaseZ = new Float32Array(DUST_COUNT);
  const dustSpeed = new Float32Array(DUST_COUNT);
  const dustPhase = new Float32Array(DUST_COUNT);

  for (let i = 0; i < DUST_COUNT; i++) {
    // Deterministic golden-ratio scatter across the temple corridor
    const u = (i * 0.6180339887) % 1;
    const v = ((i * 1.3247179572) % 1);
    const w = ((i * 0.7548776662) % 1);
    dustBaseX[i] = (u - 0.5) * 14;
    dustBaseY[i] = 0.6 + v * 8.5;
    dustBaseZ[i] = -25 + w * 64;
    dustSpeed[i] = 0.25 + (i % 7) * 0.08;
    dustPhase[i] = i * 0.73;
  }
  scene.add(dustMesh);

  // Pre-warm shaders once on GPU devices
  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  // ================= RUNTIME CAMERA & INTERACTIVE STATE =================
  let shellState: GameShellState = 'title';
  let targetDepth = 0.5; // Starts aimed at Layer 3 (Character Hall) once playing
  let currentDepth = 0.0;
  let lastReportedLayer = 0;
  let activeEraIndex = 0;
  let cameraPreset: CameraPreset = 'cinematic';
  let isSpeaking = false;
  let gateOpenTarget = 0;
  let gateOpenCurrent = 0;

  // Interactive pointer parallax & drag orbit offsets
  let pointerNormX = 0;
  let pointerNormY = 0;
  let isDragging = false;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let orbitYawTarget = 0;
  let orbitPitchTarget = 0;
  let orbitYaw = 0;
  let orbitPitch = 0;
  const keysHeld = new Set<string>();

  const currentLookAt = new THREE.Vector3(0, 5.4, 34);
  camera.lookAt(currentLookAt);

  function reportDepthIfChanged(depthVal: number) {
    const rig = computeInterpolatedCameraRig(depthVal);
    if (rig.layerIndex !== lastReportedLayer) {
      lastReportedLayer = rig.layerIndex;
      onDepthChange?.(depthVal, rig.layerIndex);
    }
  }

  // Pointer & Wheel interaction on canvas
  const domEl = renderer.domElement;
  const onPointerDown = (e: PointerEvent) => {
    if (shellState !== 'playing') return;
    isDragging = true;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
  };
  const onPointerMove = (e: PointerEvent) => {
    const rect = domEl.getBoundingClientRect();
    pointerNormX = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
    pointerNormY = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
    if (isDragging && shellState === 'playing') {
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      orbitYawTarget = THREE.MathUtils.clamp(orbitYawTarget - dx * 0.0045, -0.85, 0.85);
      orbitPitchTarget = THREE.MathUtils.clamp(orbitPitchTarget - dy * 0.003, -0.35, 0.45);
    }
  };
  const onPointerUp = () => {
    isDragging = false;
  };
  const onWheel = (e: WheelEvent) => {
    if (shellState !== 'playing') return;
    e.preventDefault();
    cameraPreset = 'cinematic';
    targetDepth = clampScrollDepth(targetDepth + Math.sign(e.deltaY) * 0.065);
    reportDepthIfChanged(targetDepth);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (shellState !== 'playing') return;
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    keysHeld.add(e.code);
  };
  const onKeyUp = (e: KeyboardEvent) => {
    keysHeld.delete(e.code);
  };
  const onWindowBlur = () => {
    keysHeld.clear();
    isDragging = false;
  };
  const onResize = () => {
    const w = Math.max(container.clientWidth, 320);
    const h = Math.max(container.clientHeight, 240);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    if (!disposed) {
      renderer.render(scene, camera);
    }
  };
  const onContextLost = (e: Event) => {
    e.preventDefault();
  };

  const resizeObserver =
    typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => onResize())
      : null;
  resizeObserver?.observe(container);

  domEl.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  domEl.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onWindowBlur);
  window.addEventListener('resize', onResize);
  domEl.addEventListener('webglcontextlost', onContextLost);

  // ================= MAIN CINEMATIC RENDER LOOP (GPU 60fps / Software afterDraw) =================
  let disposed = false;
  let frameId = 0;
  let lastTime = performance.now();
  let elapsed = 0;

  function afterDraw(cb: () => void) {
    if (disposed) return;
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (status === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function tick() {
    if (disposed) return;
    const now = performance.now();
    const dt = Math.min((now - lastTime) / 1000, isSoftwareGl ? 0.2 : 0.05);
    lastTime = now;

    if (shellState !== 'paused') {
      elapsed += dt;
    }

    // 1. Keyboard WASD / Arrow depth travel in playing state
    if (shellState === 'playing') {
      let depthDelta = 0;
      if (keysHeld.has('KeyW') || keysHeld.has('ArrowUp')) depthDelta += dt * 0.24;
      if (keysHeld.has('KeyS') || keysHeld.has('ArrowDown')) depthDelta -= dt * 0.24;
      if (keysHeld.has('KeyA') || keysHeld.has('ArrowLeft')) {
        orbitYawTarget = THREE.MathUtils.clamp(orbitYawTarget + dt * 0.9, -0.85, 0.85);
      }
      if (keysHeld.has('KeyD') || keysHeld.has('ArrowRight')) {
        orbitYawTarget = THREE.MathUtils.clamp(orbitYawTarget - dt * 0.9, -0.85, 0.85);
      }
      if (depthDelta !== 0) {
        cameraPreset = 'cinematic';
        targetDepth = clampScrollDepth(targetDepth + depthDelta);
        reportDepthIfChanged(targetDepth);
      }
    }

    // 2. Smoothly swing open monumental bronze Pylon Gates on Start
    gateOpenCurrent = THREE.MathUtils.damp(gateOpenCurrent, gateOpenTarget, 2.2, dt);
    pylonLayer.leftDoorPivot.rotation.y = -gateOpenCurrent * (Math.PI * 0.56);
    pylonLayer.rightDoorPivot.rotation.y = gateOpenCurrent * (Math.PI * 0.56);

    // 3. Era Dynamic Lighting & Fog Color Interpolation
    const era = ERA_THEMES[activeEraIndex] ?? ERA_THEMES[0];
    const lightDamp = 1 - Math.exp(-2.8 * dt);
    _colorA.setHex(era.skyColor);
    (scene.background as THREE.Color).lerp(_colorA, lightDamp);
    if (scene.fog instanceof THREE.FogExp2) {
      _colorB.setHex(era.fogColor);
      scene.fog.color.lerp(_colorB, lightDamp);
      scene.fog.density = THREE.MathUtils.damp(scene.fog.density, era.fogDensity, 2.5, dt);
    }
    _colorA.setHex(era.keyLightColor);
    keyLight.color.lerp(_colorA, lightDamp);
    keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, era.keyLightIntensity, 2.5, dt);

    _colorA.setHex(era.hemiSkyColor);
    hemiLight.color.lerp(_colorA, lightDamp);
    _colorB.setHex(era.hemiGroundColor);
    hemiLight.groundColor.lerp(_colorB, lightDamp);

    // 4. Organic Firelight Flicker on Braziers & Torches (balanced golden chiaroscuro)
    for (let i = 0; i < torchLights.length; i++) {
      const flicker =
        Math.sin(elapsed * 7.5 + i * 2.1) * 2.8 +
        Math.sin(elapsed * 13.3 + i * 4.3) * 1.4;
      torchLights[i].intensity = 21 + flicker;
      _colorA.setHex(era.torchColor);
      torchLights[i].color.lerp(_colorA, lightDamp);
    }
    for (let i = 0; i < brazierFlames.length; i++) {
      const f = brazierFlames[i];
      const pulse = 1 + Math.sin(elapsed * 9.2 + f.phase) * 0.16;
      const sway = Math.cos(elapsed * 6.4 + f.phase) * 0.08;
      f.outer.scale.set(0.95 + (pulse - 1) * 0.4, pulse, 0.95 + (pulse - 1) * 0.4);
      f.outer.rotation.z = sway;
      f.core.scale.set(1, 0.9 + pulse * 0.15, 1);
    }

    // 5. Update 4D Sculpted Character, Morphing Sacred Artifact & Time Portal
    const audioEnergy = isSpeaking ? (getAudioEnergy ? getAudioEnergy() : 0.45) : 0;
    characterStage.update(dt, elapsed, camera.position, isSpeaking, audioEnergy);
    artifactAltar.update(dt, elapsed);

    characterAccentLight.intensity = isSpeaking
      ? 19 + Math.sin(elapsed * 6) * 3.5 + audioEnergy * 8
      : 14 + Math.sin(elapsed * 1.8) * 1.5;

    timePortal.ringOuter.rotation.z = elapsed * 0.16;
    timePortal.ringMid.rotation.z = -elapsed * 0.24;
    timePortal.ringMid.rotation.x = Math.sin(elapsed * 0.35) * 0.18;
    timePortal.ringInner.rotation.z = elapsed * 0.42;

    // 6. Update Pooled InstancedMesh Golden Dust Motes (Zero GC)
    _scale.set(1, 1, 1);
    for (let i = 0; i < DUST_COUNT; i++) {
      const phase = dustPhase[i];
      const dy = (dustBaseY[i] + elapsed * dustSpeed[i]) % 9.2;
      _v3A.set(
        dustBaseX[i] + Math.sin(elapsed * 0.5 + phase) * 0.45,
        0.5 + dy,
        dustBaseZ[i] + Math.cos(elapsed * 0.42 + phase) * 0.45
      );
      _quat.setFromAxisAngle(_v3B.set(0, 1, 0), elapsed * 0.8 + phase);
      _mat4.compose(_v3A, _quat, _scale);
      dustMesh.setMatrixAt(i, _mat4);
    }
    dustMesh.instanceMatrix.needsUpdate = true;

    // 7. Fluid Cinematic Camera Choreography
    currentDepth = THREE.MathUtils.damp(currentDepth, targetDepth, 5.2, dt);
    orbitYaw = THREE.MathUtils.damp(orbitYaw, orbitYawTarget, 5.0, dt);
    orbitPitch = THREE.MathUtils.damp(orbitPitch, orbitPitchTarget, 5.0, dt);

    if (shellState === 'title') {
      // Live World Title Camera Flyover framing the monumental Pylon Gate, Obelisks & Twilight Sky
      const swayX = Math.sin(elapsed * 0.26) * 2.4 + pointerNormX * 1.1;
      const swayY = 6.2 + Math.cos(elapsed * 0.32) * 0.4 - pointerNormY * 0.4;
      const flyZ = 51.5 + Math.sin(elapsed * 0.18) * 1.8;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, swayX, 3.0, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, swayY, 3.0, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, flyZ, 3.0, dt);
      _v3B.set(0, 5.4, 34);
      currentLookAt.lerp(_v3B, 1 - Math.exp(-3.5 * dt));
      camera.lookAt(currentLookAt);
    } else {
      let desiredX = 0;
      let desiredY = 3.6;
      let desiredZ = 12;
      let lookX = 0;
      let lookY = 2.8;
      let lookZ = 4;

      if (cameraPreset === 'character') {
        // Cinema 4D Close-Up Portrait Orbit around the 4D Sculpted Character
        const radius = 5.3;
        desiredX = Math.sin(orbitYaw + Math.sin(elapsed * 0.25) * 0.12) * radius;
        desiredZ = 4 + Math.cos(orbitYaw + Math.sin(elapsed * 0.25) * 0.12) * radius;
        desiredY = 3.05 + orbitPitch * 2.2;
        lookX = 0;
        lookY = 2.85;
        lookZ = 4;
      } else if (cameraPreset === 'artifact') {
        // 360° Artifact Morphing Inspection Orbit
        const radius = 5.6;
        const autoAngle = orbitYaw + Math.sin(elapsed * 0.35) * 0.3;
        desiredX = Math.sin(autoAngle) * radius;
        desiredZ = -10 + Math.cos(autoAngle) * radius;
        desiredY = 3.45 + orbitPitch * 2.1;
        lookX = 0;
        lookY = 3.1;
        lookZ = -10;
      } else if (cameraPreset === 'aerial') {
        // Grand Architectural Clerestory View down the Hypostyle Hall
        desiredX = Math.sin(elapsed * 0.2) * 3.2 + orbitYaw * 4;
        desiredY = 8.4 + orbitPitch * 1.4;
        desiredZ = 28;
        lookX = 0;
        lookY = 2.6;
        lookZ = -10;
      } else {
        // Smooth Scroll-Driven Multi-Layer Depth Journey through the 5 Temple Layers
        const rig = computeInterpolatedCameraRig(currentDepth);
        desiredX =
          Math.sin(elapsed * 0.35) * 0.32 +
          pointerNormX * 0.85 +
          Math.sin(orbitYaw) * 3.8;
        desiredY = rig.cameraY - pointerNormY * 0.35 + orbitPitch * 1.8;
        desiredZ = rig.cameraZ;
        lookX = pointerNormX * 0.4;
        lookY = rig.lookAtY;
        lookZ = rig.lookAtZ;
      }

      // Clamp camera cleanly inside corridor bounds so it never clips through temple walls
      desiredX = THREE.MathUtils.clamp(desiredX, -8.2, 8.2);
      desiredY = THREE.MathUtils.clamp(desiredY, 1.5, 9.2);

      const camLambda = 5.8;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredX, camLambda, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredY, camLambda, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredZ, camLambda, dt);

      _v3B.set(lookX, lookY, lookZ);
      currentLookAt.lerp(_v3B, 1 - Math.exp(-6.0 * dt));
      camera.lookAt(currentLookAt);
    }

    renderer.render(scene, camera);

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  tick();

  function snapCameraToDepth(depthVal: number) {
    currentDepth = clampScrollDepth(depthVal);
    targetDepth = currentDepth;
    const rig = computeInterpolatedCameraRig(currentDepth);
    camera.position.set(0, rig.cameraY, rig.cameraZ);
    currentLookAt.set(0, rig.lookAtY, rig.lookAtZ);
    camera.lookAt(currentLookAt);
  }

  return {
    setShellState: (state, snap = false) => {
      shellState = state;
      if (state === 'playing') {
        gateOpenTarget = 1;
        orbitYawTarget = 0;
        orbitPitchTarget = 0;
        if (snap) {
          gateOpenCurrent = 1;
          pylonLayer.leftDoorPivot.rotation.y = -(Math.PI * 0.56);
          pylonLayer.rightDoorPivot.rotation.y = Math.PI * 0.56;
          snapCameraToDepth(targetDepth);
        } else if (camera.position.z > 32) {
          // Enter dramatically through the freshly parting pylon gates straight into the hall
          camera.position.set(0, 4.8, 29.5);
          currentDepth = Math.max(currentDepth, 0.28);
        }
      } else if (state === 'title') {
        gateOpenTarget = 0;
      }
    },
    setTargetDepth: (depth, snap = false) => {
      cameraPreset = 'cinematic';
      targetDepth = clampScrollDepth(depth);
      if (snap) {
        snapCameraToDepth(targetDepth);
      }
      reportDepthIfChanged(targetDepth);
    },
    nudgeDepth: (delta) => {
      cameraPreset = 'cinematic';
      targetDepth = clampScrollDepth(targetDepth + delta);
      reportDepthIfChanged(targetDepth);
    },
    setEraIndex: (eraIndex) => {
      activeEraIndex = Math.max(0, Math.min(ERA_THEMES.length - 1, eraIndex));
    },
    setCharacter: (characterId) => {
      characterStage.setActiveCharacter(characterId);
    },
    setArtifact: (shape) => {
      artifactAltar.setShape(shape);
    },
    setCameraPreset: (preset) => {
      cameraPreset = preset;
      orbitYawTarget = 0;
      orbitPitchTarget = 0;
    },
    setSpeaking: (speaking) => {
      isSpeaking = speaking;
    },
    triggerCelebration: () => {
      artifactAltar.triggerCelebration();
    },
    triggerGateOpening: () => {
      gateOpenTarget = 1;
    },
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver?.disconnect();
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      domEl.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onWindowBlur);
      window.removeEventListener('resize', onResize);
      domEl.removeEventListener('webglcontextlost', onContextLost);

      characterStage.dispose();
      artifactAltar.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      sunbeamMat.dispose();
      envTex.dispose();
      mats.dispose();
      renderer.dispose();
      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
    },
  };
}
