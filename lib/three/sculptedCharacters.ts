import * as THREE from 'three';
import type { CharacterId } from '../egyptology/types';
import type { TempleMaterialLibrary } from './texturesAndMaterials';

export interface SculptedCharacterRig {
  id: CharacterId;
  root: THREE.Group;
  upperBody: THREE.Group;
  headPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  leftArmPivot: THREE.Group;
  auraRings: THREE.Group;
  eyeMeshes: THREE.Mesh[];
  staffOrb: THREE.Mesh;
}

export interface CharacterStageController {
  stageGroup: THREE.Group;
  setActiveCharacter: (id: CharacterId) => void;
  update: (
    dt: number,
    elapsed: number,
    cameraPos: THREE.Vector3,
    isSpeaking: boolean,
    audioEnergy: number
  ) => void;
  dispose: () => void;
}

function buildAnkhMesh(goldMat: THREE.Material, glowMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const loopGeo = new THREE.TorusGeometry(0.11, 0.025, 12, 24);
  const loop = new THREE.Mesh(loopGeo, goldMat);
  loop.position.y = 0.24;
  loop.scale.set(0.85, 1.25, 1);
  g.add(loop);

  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.042, 0.042), goldMat);
  bar.position.y = 0.09;
  g.add(bar);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 0.32, 12), goldMat);
  stem.position.y = -0.07;
  g.add(stem);

  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.048, 0), glowMat);
  core.position.y = 0.24;
  g.add(core);
  return g;
}

function buildSculptedTorsoAndKilt(
  skinMat: THREE.Material,
  kiltMat: THREE.Material,
  goldMat: THREE.Material,
  inlayMat: THREE.Material
): {
  lowerBody: THREE.Group;
  upperBody: THREE.Group;
} {
  const lowerBody = new THREE.Group();

  // Sculpted standing pleated royal kilt (Shendyt) via LatheGeometry
  const kiltPoints = [
    new THREE.Vector2(0.42, 0.0),
    new THREE.Vector2(0.4, 0.42),
    new THREE.Vector2(0.35, 0.92),
    new THREE.Vector2(0.31, 1.24),
    new THREE.Vector2(0.33, 1.32),
  ];
  const kiltGeo = new THREE.LatheGeometry(kiltPoints, 24);
  const kiltMesh = new THREE.Mesh(kiltGeo, kiltMat);
  kiltMesh.castShadow = true;
  kiltMesh.receiveShadow = true;
  lowerBody.add(kiltMesh);

  // Royal gilded front apron (triangular ceremonial panel)
  const apronShape = new THREE.Shape();
  apronShape.moveTo(-0.14, 0);
  apronShape.lineTo(0.14, 0);
  apronShape.lineTo(0.19, -0.82);
  apronShape.lineTo(0, -0.94);
  apronShape.lineTo(-0.19, -0.82);
  apronShape.closePath();
  const apronGeo = new THREE.ExtrudeGeometry(apronShape, {
    depth: 0.04,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 2,
  });
  const apron = new THREE.Mesh(apronGeo, goldMat);
  apron.position.set(0, 1.22, 0.34);
  apron.castShadow = true;
  lowerBody.add(apron);

  // Lapis royal belt
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.335, 0.345, 0.12, 24), goldMat);
  belt.position.y = 1.26;
  lowerBody.add(belt);
  const beltBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.08), inlayMat);
  beltBuckle.position.set(0, 1.26, 0.34);
  lowerBody.add(beltBuckle);

  // Sculpted muscular/anatomical upper torso (Cinema 4D Lathe profile)
  const upperBody = new THREE.Group();
  upperBody.position.y = 1.32;

  const torsoPoints = [
    new THREE.Vector2(0.31, 0.0),
    new THREE.Vector2(0.34, 0.25),
    new THREE.Vector2(0.43, 0.56),
    new THREE.Vector2(0.47, 0.78),
    new THREE.Vector2(0.38, 0.92),
    new THREE.Vector2(0.16, 0.99),
  ];
  const torsoMesh = new THREE.Mesh(new THREE.LatheGeometry(torsoPoints, 24), skinMat);
  torsoMesh.scale.set(1.12, 1, 0.72);
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  upperBody.add(torsoMesh);

  // Broad royal Usekh layered collar (3 tiered concentric rings in gold & lapis)
  for (let i = 0; i < 3; i++) {
    const ringMat = i % 2 === 0 ? goldMat : inlayMat;
    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(0.28 + i * 0.085, 0.036 - i * 0.004, 12, 32),
      ringMat
    );
    collar.rotation.x = Math.PI * 0.48;
    collar.position.set(0, 0.94 - i * 0.055, 0.03);
    collar.scale.set(1.12, 0.78, 1);
    collar.castShadow = true;
    upperBody.add(collar);
  }

  // Sculpted shoulder pauldrons
  for (const side of [-1, 1]) {
    const pauldron = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.62),
      goldMat
    );
    pauldron.position.set(side * 0.5, 0.82, 0);
    pauldron.rotation.z = -side * 0.35;
    pauldron.castShadow = true;
    upperBody.add(pauldron);
  }

  return { lowerBody, upperBody };
}

function buildArticulatedArms(
  skinMat: THREE.Material,
  goldMat: THREE.Material,
  glowMat: THREE.Material,
  staffStyle: 'scepter' | 'scroll' | 'crook'
): {
  rightArmPivot: THREE.Group;
  leftArmPivot: THREE.Group;
  staffOrb: THREE.Mesh;
} {
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(-0.54, 0.76, 0.02);

  const upperR = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.082, 0.44, 14), skinMat);
  upperR.position.set(0, -0.22, 0);
  rightArmPivot.add(upperR);

  // Golden armlet
  const armletR = new THREE.Mesh(new THREE.TorusGeometry(0.094, 0.02, 10, 20), goldMat);
  armletR.rotation.x = Math.PI / 2;
  armletR.position.set(0, -0.22, 0);
  rightArmPivot.add(armletR);

  const forearmR = new THREE.Group();
  forearmR.position.set(0, -0.44, 0);
  forearmR.rotation.x = -0.95;
  forearmR.rotation.z = 0.25;
  const fMeshR = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.068, 0.42, 14), skinMat);
  fMeshR.position.y = -0.2;
  forearmR.add(fMeshR);
  const cuffR = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.1, 14), goldMat);
  cuffR.position.y = -0.34;
  forearmR.add(cuffR);
  const handR = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), skinMat);
  handR.position.y = -0.43;
  forearmR.add(handR);

  // Right hand holds Ankh or Papyrus Scroll
  if (staffStyle === 'scroll') {
    const scroll = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.46, 16), goldMat);
    scroll.rotation.z = Math.PI / 2;
    scroll.position.set(0.02, -0.45, 0.06);
    forearmR.add(scroll);
  } else {
    const ankh = buildAnkhMesh(goldMat, glowMat);
    ankh.position.set(0, -0.46, 0.12);
    ankh.rotation.x = Math.PI / 2;
    forearmR.add(ankh);
  }
  rightArmPivot.add(forearmR);

  // Left arm holding tall ceremonial Was-scepter / Crook
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(0.54, 0.76, 0.02);

  const upperL = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.082, 0.44, 14), skinMat);
  upperL.position.set(0, -0.22, 0);
  leftArmPivot.add(upperL);

  const forearmL = new THREE.Group();
  forearmL.position.set(0, -0.44, 0);
  forearmL.rotation.x = -0.78;
  forearmL.rotation.z = -0.18;
  const fMeshL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.068, 0.42, 14), skinMat);
  fMeshL.position.y = -0.2;
  forearmL.add(fMeshL);
  const cuffL = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.1, 14), goldMat);
  cuffL.position.y = -0.34;
  forearmL.add(cuffL);

  // Ceremonial tall gilded staff with luminous crown orb
  const staffGroup = new THREE.Group();
  staffGroup.position.set(0, -0.42, 0.08);
  staffGroup.rotation.x = 0.78;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.024, 2.35, 14), goldMat);
  shaft.position.y = -0.15;
  staffGroup.add(shaft);

  const staffCrown = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 10, 20), goldMat);
  staffCrown.position.y = 1.08;
  staffGroup.add(staffCrown);

  const staffOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 1), glowMat);
  staffOrb.position.y = 1.08;
  staffGroup.add(staffOrb);

  forearmL.add(staffGroup);
  leftArmPivot.add(forearmL);

  return { rightArmPivot, leftArmPivot, staffOrb };
}

function buildNemesHeaddress(
  goldMat: THREE.Material,
  inlayMat: THREE.Material
): THREE.Group {
  const nemes = new THREE.Group();
  // Crown dome
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.62),
    inlayMat
  );
  dome.position.set(0, 0.16, -0.02);
  dome.scale.set(1.06, 1.08, 1.15);
  nemes.add(dome);

  // Golden diadem brow band + raised Uraeus cobra
  const browBand = new THREE.Mesh(new THREE.TorusGeometry(0.265, 0.026, 10, 28), goldMat);
  browBand.rotation.x = Math.PI / 2;
  browBand.position.set(0, 0.18, 0.02);
  nemes.add(browBand);

  const cobraCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.19, 0.27),
    new THREE.Vector3(0, 0.3, 0.34),
    new THREE.Vector3(0, 0.39, 0.29),
    new THREE.Vector3(0, 0.37, 0.36),
  ]);
  const cobra = new THREE.Mesh(new THREE.TubeGeometry(cobraCurve, 14, 0.026, 8, false), goldMat);
  nemes.add(cobra);

  // Flared Nemes side wings & front lappets (beveled ExtrudeGeometry)
  for (const side of [-1, 1]) {
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0.24);
    wingShape.quadraticCurveTo(0.26, 0.22, 0.34, 0.02);
    wingShape.lineTo(0.24, -0.34);
    wingShape.lineTo(0.05, -0.36);
    wingShape.lineTo(0.04, 0.1);
    wingShape.closePath();

    const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
      depth: 0.07,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.015,
      bevelSegments: 2,
    });
    const wing = new THREE.Mesh(wingGeo, side === 1 ? goldMat : goldMat);
    wing.position.set(side * 0.11, 0.02, -0.05);
    if (side === -1) {
      wing.scale.x = -1;
    }
    wing.castShadow = true;
    nemes.add(wing);

    // Alternating lapis stripe inlays on the lappets
    for (let s = 0; s < 4; s++) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.028, 0.095), inlayMat);
      stripe.position.set(side * 0.24, 0.08 - s * 0.095, -0.01);
      stripe.rotation.z = side * -0.15;
      nemes.add(stripe);
    }
  }
  return nemes;
}

function buildCharacterRig(
  id: CharacterId,
  mats: TempleMaterialLibrary
): SculptedCharacterRig {
  const root = new THREE.Group();

  const skinMat =
    id === 'anubis'
      ? mats.obsidian
      : id === 'thoth'
        ? mats.turquoiseFaience
        : id === 'ramesses'
          ? mats.redGranite
          : mats.alabaster;

  const kiltMat =
    id === 'anubis'
      ? mats.linenWhite
      : id === 'hatshepsut'
        ? mats.alabaster
        : mats.linenWhite;

  const inlayMat =
    id === 'thoth'
      ? mats.turquoiseFaience
      : id === 'anubis'
        ? mats.lapisLazuli
        : mats.lapisLazuli;

  const glowMat =
    id === 'thoth' ? mats.emissiveTurquoise : mats.emissiveGold;

  // Sculpted stone & gold character plinth (bottom-center pivot flush at y=0)
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.78, 0.24, 24), mats.obsidian);
  plinth.position.y = 0.12;
  plinth.receiveShadow = true;
  root.add(plinth);
  const plinthTrim = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.028, 10, 32), mats.brushedGold);
  plinthTrim.rotation.x = Math.PI / 2;
  plinthTrim.position.y = 0.24;
  root.add(plinthTrim);

  const bodyAnchor = new THREE.Group();
  bodyAnchor.position.y = 0.24;
  root.add(bodyAnchor);

  const { lowerBody, upperBody } = buildSculptedTorsoAndKilt(
    skinMat,
    kiltMat,
    mats.brushedGold,
    inlayMat
  );
  bodyAnchor.add(lowerBody);
  bodyAnchor.add(upperBody);

  const staffStyle = id === 'imhotep' ? 'scroll' : id === 'hatshepsut' ? 'crook' : 'scepter';
  const { rightArmPivot, leftArmPivot, staffOrb } = buildArticulatedArms(
    skinMat,
    mats.brushedGold,
    glowMat,
    staffStyle
  );
  upperBody.add(rightArmPivot);
  upperBody.add(leftArmPivot);

  // Head pivot
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.06, 0.02);
  upperBody.add(headPivot);

  // Sculpted neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.2, 16), skinMat);
  neck.position.y = -0.02;
  headPivot.add(neck);

  const eyeMeshes: THREE.Mesh[] = [];

  if (id === 'anubis') {
    // Sculpted Jackal Head (Cinema 4D composite anatomy)
    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 18), mats.obsidian);
    cranium.position.set(0, 0.18, -0.02);
    cranium.scale.set(0.92, 1.02, 1.15);
    headPivot.add(cranium);

    const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.16, 0.44, 16), mats.obsidian);
    muzzle.rotation.x = Math.PI / 2 + 0.12;
    muzzle.position.set(0, 0.1, 0.24);
    headPivot.add(muzzle);

    const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 12), mats.brushedGold);
    noseTip.position.set(0, 0.07, 0.46);
    headPivot.add(noseTip);

    // Tall sculpted jackal ears with gilded inner channel
    const earShape = new THREE.Shape();
    earShape.moveTo(-0.07, 0);
    earShape.lineTo(0.07, 0);
    earShape.lineTo(0.02, 0.56);
    earShape.lineTo(-0.02, 0.56);
    earShape.closePath();
    const earGeo = new THREE.ExtrudeGeometry(earShape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.012,
      bevelSegments: 2,
    });
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(earGeo, mats.obsidian);
      ear.position.set(side * 0.13, 0.34, -0.06);
      ear.rotation.z = side * -0.14;
      ear.rotation.y = side * 0.18;
      headPivot.add(ear);

      const earGold = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.4, 0.02), mats.brushedGold);
      earGold.position.set(side * 0.13, 0.54, -0.02);
      earGold.rotation.z = side * -0.14;
      headPivot.add(earGold);
    }

    headPivot.add(buildNemesHeaddress(mats.brushedGold, mats.lapisLazuli));

    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 12), mats.emissiveGold);
      eye.position.set(side * 0.115, 0.2, 0.18);
      eye.scale.set(1.2, 0.72, 0.8);
      headPivot.add(eye);
      eyeMeshes.push(eye);
    }
  } else if (id === 'thoth') {
    // Sculpted Ibis Head + Curved TubeGeometry Beak + Lunar Crescent Crown
    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 18), mats.obsidian);
    cranium.position.set(0, 0.18, 0);
    cranium.scale.set(0.95, 1.0, 1.12);
    headPivot.add(cranium);

    const beakCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.17, 0.18),
      new THREE.Vector3(0, 0.14, 0.42),
      new THREE.Vector3(0, 0.02, 0.62),
      new THREE.Vector3(0, -0.12, 0.7),
    ]);
    const beak = new THREE.Mesh(
      new THREE.TubeGeometry(beakCurve, 18, 0.042, 10, false),
      mats.brushedGold
    );
    headPivot.add(beak);

    // Lunar Crescent + Full Moon Disk Crown
    const crescent = new THREE.Mesh(
      new THREE.TorusGeometry(0.23, 0.032, 10, 26, Math.PI * 1.15),
      mats.brushedGold
    );
    crescent.rotation.z = Math.PI * 0.92;
    crescent.position.set(0, 0.54, 0);
    headPivot.add(crescent);

    const moonDisk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.055, 24),
      mats.emissiveTurquoise
    );
    moonDisk.rotation.x = Math.PI / 2;
    moonDisk.position.set(0, 0.58, 0);
    headPivot.add(moonDisk);

    headPivot.add(buildNemesHeaddress(mats.brushedGold, mats.turquoiseFaience));

    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 12), mats.emissiveTurquoise);
      eye.position.set(side * 0.13, 0.21, 0.16);
      headPivot.add(eye);
      eyeMeshes.push(eye);
    }
  } else {
    // Sculpted Regal Human Pharaoh / Sage Head (Imhotep, Hatshepsut, Ramesses)
    const face = new THREE.Mesh(new THREE.SphereGeometry(0.235, 24, 20), skinMat);
    face.position.set(0, 0.18, 0.02);
    face.scale.set(0.92, 1.12, 0.98);
    face.castShadow = true;
    headPivot.add(face);

    // Sculpted nose bridge & brow ridge
    const nose = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.11, 0.08), skinMat);
    nose.position.set(0, 0.16, 0.24);
    nose.rotation.x = -0.15;
    headPivot.add(nose);

    // Ceremonial curved royal beard for Ramesses & Hatshepsut
    if (id === 'ramesses' || id === 'hatshepsut') {
      const beard = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.024, 0.24, 10), mats.brushedGold);
      beard.position.set(0, -0.08, 0.18);
      beard.rotation.x = -0.2;
      headPivot.add(beard);
    }

    if (id === 'imhotep') {
      // Imhotep's iconic fitted priestly sage cap with golden fillet
      const cap = new THREE.Mesh(
        new THREE.SphereGeometry(0.248, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.58),
        mats.lapisLazuli
      );
      cap.position.set(0, 0.2, 0.0);
      headPivot.add(cap);
      const fillet = new THREE.Mesh(new THREE.TorusGeometry(0.244, 0.022, 10, 28), mats.brushedGold);
      fillet.rotation.x = Math.PI / 2;
      fillet.position.set(0, 0.22, 0.01);
      headPivot.add(fillet);
    } else if (id === 'ramesses') {
      // Khepresh Blue War Crown + Solar Disk
      const khepreshPoints = [
        new THREE.Vector2(0.24, 0.0),
        new THREE.Vector2(0.29, 0.22),
        new THREE.Vector2(0.32, 0.44),
        new THREE.Vector2(0.24, 0.58),
        new THREE.Vector2(0.08, 0.64),
        new THREE.Vector2(0.0, 0.65),
      ];
      const khepresh = new THREE.Mesh(
        new THREE.LatheGeometry(khepreshPoints, 24),
        mats.lapisLazuli
      );
      khepresh.position.set(0, 0.2, -0.06);
      khepresh.rotation.x = -0.22;
      headPivot.add(khepresh);
      headPivot.add(buildNemesHeaddress(mats.brushedGold, mats.lapisLazuli));
    } else {
      // Hatshepsut's Nemes + Double-Plume & Solar Disk Crown
      headPivot.add(buildNemesHeaddress(mats.brushedGold, mats.lapisLazuli));
      const sunDisk = new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 16), mats.emissiveGold);
      sunDisk.position.set(0, 0.56, 0.02);
      headPivot.add(sunDisk);
      for (const side of [-1, 1]) {
        const hornCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 0.05, 0.4, 0.02),
          new THREE.Vector3(side * 0.22, 0.54, 0.02),
          new THREE.Vector3(side * 0.19, 0.78, 0.02),
        ]);
        const horn = new THREE.Mesh(
          new THREE.TubeGeometry(hornCurve, 12, 0.022, 8, false),
          mats.brushedGold
        );
        headPivot.add(horn);
      }
    }

    for (const side of [-1, 1]) {
      const kohl = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.036, 0.02), mats.obsidian);
      kohl.position.set(side * 0.09, 0.21, 0.215);
      headPivot.add(kohl);

      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), glowMat);
      eye.position.set(side * 0.085, 0.21, 0.228);
      headPivot.add(eye);
      eyeMeshes.push(eye);
    }
  }

  // 4D Sacred Rotating Halo Rings behind character
  const auraRings = new THREE.Group();
  auraRings.position.set(0, 2.25, -0.45);
  const outerHalo = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.022, 10, 48), mats.brushedGold);
  auraRings.add(outerHalo);
  const innerHalo = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.016, 8, 36), glowMat);
  auraRings.add(innerHalo);
  root.add(auraRings);

  return {
    id,
    root,
    upperBody,
    headPivot,
    rightArmPivot,
    leftArmPivot,
    auraRings,
    eyeMeshes,
    staffOrb,
  };
}

export function createCharacterStage(
  mats: TempleMaterialLibrary
): CharacterStageController {
  const stageGroup = new THREE.Group();

  // Monumental Stepped Alabaster & Lapis Dais at Layer 3 (Z = 4)
  const daisBase = new THREE.Mesh(
    new THREE.CylinderGeometry(2.7, 3.1, 0.36, 32),
    mats.sandstoneCarved
  );
  daisBase.position.y = 0.18;
  daisBase.receiveShadow = true;
  stageGroup.add(daisBase);

  const daisTop = new THREE.Mesh(
    new THREE.CylinderGeometry(2.1, 2.35, 0.26, 32),
    mats.alabaster
  );
  daisTop.position.y = 0.49;
  daisTop.receiveShadow = true;
  stageGroup.add(daisTop);

  const zodiacRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.14, 0.04, 12, 48),
    mats.brushedGold
  );
  zodiacRing.rotation.x = Math.PI / 2;
  zodiacRing.position.y = 0.62;
  stageGroup.add(zodiacRing);

  // Soft radial contact shadow flush on top of dais
  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(1.15, 24),
    mats.contactShadow
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.635;
  stageGroup.add(shadowDisc);

  const characterIds: CharacterId[] = [
    'imhotep',
    'thoth',
    'hatshepsut',
    'ramesses',
    'anubis',
  ];
  const rigs = new Map<CharacterId, SculptedCharacterRig>();
  for (const id of characterIds) {
    const rig = buildCharacterRig(id, mats);
    rig.root.position.y = 0.62;
    rig.root.scale.setScalar(1.18);
    rig.root.visible = id === 'imhotep';
    stageGroup.add(rig.root);
    rigs.set(id, rig);
  }

  let activeId: CharacterId = 'imhotep';
  let morphProgress = 1;
  const _localTarget = new THREE.Vector3();

  function setActiveCharacter(id: CharacterId) {
    if (id === activeId) return;
    activeId = id;
    morphProgress = 0;
    for (const [key, rig] of rigs.entries()) {
      rig.root.visible = key === id;
      if (key === id) {
        rig.root.scale.setScalar(0.15);
        rig.root.rotation.y = Math.PI * 0.65;
      }
    }
  }

  function update(
    dt: number,
    elapsed: number,
    cameraPos: THREE.Vector3,
    isSpeaking: boolean,
    audioEnergy: number
  ) {
    const rig = rigs.get(activeId);
    if (!rig) return;

    // Smooth ceremonial scale & spin-in reveal when switching characters
    if (morphProgress < 1) {
      morphProgress = Math.min(1, morphProgress + dt * 2.1);
      const ease = 1 - Math.pow(1 - morphProgress, 3);
      rig.root.scale.setScalar(0.15 + 1.03 * ease);
      rig.root.rotation.y = (1 - ease) * Math.PI * 0.65;
    } else {
      rig.root.scale.setScalar(1.18);
      rig.root.rotation.y = THREE.MathUtils.damp(rig.root.rotation.y, 0, 5, dt);
    }

    // 4D Breathing & Living Presence
    const breath = Math.sin(elapsed * 1.7);
    rig.upperBody.position.y = 1.32 + breath * 0.018;
    rig.upperBody.scale.set(1 + breath * 0.008, 1 + breath * 0.012, 1 + breath * 0.008);

    // Subtle gaze tracking toward viewer camera
    _localTarget.copy(cameraPos).sub(stageGroup.position);
    const targetYaw = THREE.MathUtils.clamp(
      Math.atan2(_localTarget.x, Math.max(2, _localTarget.z)),
      -0.42,
      0.42
    );
    const speakNod = isSpeaking
      ? Math.sin(elapsed * 5.2) * (0.06 + audioEnergy * 0.08)
      : Math.sin(elapsed * 0.9) * 0.025;
    rig.headPivot.rotation.y = THREE.MathUtils.damp(
      rig.headPivot.rotation.y,
      targetYaw,
      4.5,
      dt
    );
    rig.headPivot.rotation.x = THREE.MathUtils.damp(
      rig.headPivot.rotation.x,
      speakNod,
      7,
      dt
    );

    // Expressive arm gesturing while narrating
    const targetRightArmX = isSpeaking
      ? -0.35 + Math.sin(elapsed * 3.6) * (0.22 + audioEnergy * 0.16)
      : Math.sin(elapsed * 1.1) * 0.05;
    const targetRightArmZ = isSpeaking ? -0.18 + Math.cos(elapsed * 2.4) * 0.12 : 0;
    rig.rightArmPivot.rotation.x = THREE.MathUtils.damp(
      rig.rightArmPivot.rotation.x,
      targetRightArmX,
      6,
      dt
    );
    rig.rightArmPivot.rotation.z = THREE.MathUtils.damp(
      rig.rightArmPivot.rotation.z,
      targetRightArmZ,
      6,
      dt
    );
    rig.leftArmPivot.rotation.x = THREE.MathUtils.damp(
      rig.leftArmPivot.rotation.x,
      Math.sin(elapsed * 1.3 + 1.2) * 0.04,
      5,
      dt
    );

    // Sacred 4D Aura Rings & Staff Orb reaction to speech cadence
    const haloSpeed = isSpeaking ? 1.45 : 0.35;
    rig.auraRings.children[0].rotation.z += dt * haloSpeed * 0.6;
    rig.auraRings.children[1].rotation.z -= dt * haloSpeed;
    rig.auraRings.children[1].rotation.x = Math.sin(elapsed * 1.4) * 0.25;
    const haloScale = isSpeaking ? 1.06 + audioEnergy * 0.12 : 1.0;
    rig.auraRings.scale.setScalar(
      THREE.MathUtils.damp(rig.auraRings.scale.x, haloScale, 6, dt)
    );
    rig.staffOrb.rotation.y += dt * (isSpeaking ? 3.2 : 1.1);
  }

  return {
    stageGroup,
    setActiveCharacter,
    update,
    dispose: () => {
      stageGroup.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
        }
      });
    },
  };
}
