import * as THREE from 'three';
import type { ArtifactShape } from '../egyptology/types';
import type { TempleMaterialLibrary } from './texturesAndMaterials';

export interface MorphingArtifactController {
  altarGroup: THREE.Group;
  setShape: (shape: ArtifactShape) => void;
  triggerCelebration: () => void;
  update: (dt: number, elapsed: number) => void;
  dispose: () => void;
}

function createPyramidionArtifact(mats: TempleMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  // Floating sculpted Benben Capstone with inner glowing core & separated levitating tiers
  const lowerBase = new THREE.Mesh(new THREE.ConeGeometry(1.05, 0.7, 4), mats.obsidian);
  lowerBase.rotation.y = Math.PI / 4;
  lowerBase.position.y = -0.35;
  g.add(lowerBase);

  const midTier = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.72, 0.48, 4), mats.lapisLazuli);
  midTier.rotation.y = Math.PI / 4;
  midTier.position.y = 0.22;
  g.add(midTier);

  const capstone = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.62, 4), mats.brushedGold);
  capstone.rotation.y = Math.PI / 4;
  capstone.position.y = 0.85;
  capstone.castShadow = true;
  g.add(capstone);

  const energyRing = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.032, 10, 48), mats.emissiveGold);
  energyRing.rotation.x = Math.PI / 2;
  energyRing.position.y = 0.1;
  g.add(energyRing);

  return g;
}

function createScarabArtifact(mats: TempleMaterialLibrary): THREE.Group {
  const g = new THREE.Group();

  // Sculpted Khepri Scarab body in glossy lapis lazuli & brushed gold wings
  const thorax = new THREE.Mesh(new THREE.SphereGeometry(0.54, 24, 18), mats.lapisLazuli);
  thorax.scale.set(0.88, 0.56, 1.25);
  thorax.castShadow = true;
  g.add(thorax);

  const wingDivider = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.34, 1.1), mats.brushedGold);
  wingDivider.position.set(0, 0.14, -0.08);
  g.add(wingDivider);

  // Spread articulated golden falcon/scarab wings
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0);
  wingShape.quadraticCurveTo(0.7, 0.42, 1.38, 0.24);
  wingShape.quadraticCurveTo(1.15, -0.25, 0.55, -0.36);
  wingShape.lineTo(0, -0.18);
  wingShape.closePath();

  const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
    depth: 0.05,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 2,
  });

  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(wingGeo, mats.brushedGold);
    wing.position.set(side * 0.34, 0.05, 0.0);
    wing.rotation.y = side * -0.18;
    if (side === -1) wing.scale.x = -1;
    wing.castShadow = true;
    g.add(wing);

    const inlay = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.1, 0.08), mats.turquoiseFaience);
    inlay.position.set(side * 0.82, 0.12, 0.02);
    inlay.rotation.z = side * 0.1;
    g.add(inlay);
  }

  // Rolling glowing solar disk held by forelegs
  const solarOrb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 22, 18), mats.emissiveGold);
  solarOrb.position.set(0, 0.14, 0.92);
  g.add(solarOrb);

  return g;
}

function createEyeOfHorusArtifact(mats: TempleMaterialLibrary): THREE.Group {
  const g = new THREE.Group();

  // Outer celestial gimbal rings
  const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.04, 12, 48), mats.brushedGold);
  g.add(ringA);
  const ringB = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.028, 10, 40), mats.lapisLazuli);
  ringB.rotation.x = Math.PI * 0.28;
  g.add(ringB);

  // Sculpted Eye almond contour
  const eyeShape = new THREE.Shape();
  eyeShape.moveTo(-0.68, 0);
  eyeShape.quadraticCurveTo(0, 0.42, 0.68, 0);
  eyeShape.quadraticCurveTo(0, -0.34, -0.68, 0);
  const eyeGeo = new THREE.ExtrudeGeometry(eyeShape, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
  eyeGeo.center();
  const eyeBody = new THREE.Mesh(eyeGeo, mats.alabaster);
  g.add(eyeBody);

  const iris = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 16), mats.lapisLazuli);
  iris.scale.set(1, 1, 0.55);
  iris.position.z = 0.07;
  g.add(iris);

  const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), mats.emissiveGold);
  pupil.position.z = 0.16;
  g.add(pupil);

  // Iconic Wedjat spiral teardrop curve
  const spiralCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.05, -0.24, 0.05),
    new THREE.Vector3(0.28, -0.58, 0.05),
    new THREE.Vector3(0.54, -0.55, 0.05),
    new THREE.Vector3(0.46, -0.38, 0.05),
  ]);
  const spiral = new THREE.Mesh(
    new THREE.TubeGeometry(spiralCurve, 18, 0.042, 10, false),
    mats.brushedGold
  );
  g.add(spiral);

  const browCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.74, 0.25, 0.05),
    new THREE.Vector3(0, 0.52, 0.05),
    new THREE.Vector3(0.74, 0.28, 0.05),
  ]);
  const brow = new THREE.Mesh(
    new THREE.TubeGeometry(browCurve, 16, 0.046, 10, false),
    mats.lapisLazuli
  );
  g.add(brow);

  return g;
}

function createObeliskArtifact(mats: TempleMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.42, 1.95, 4), mats.redGranite);
  shaft.rotation.y = Math.PI / 4;
  shaft.castShadow = true;
  g.add(shaft);

  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.44, 4), mats.brushedGold);
  tip.rotation.y = Math.PI / 4;
  tip.position.y = 1.195;
  g.add(tip);

  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.68 + i * 0.18, 0.022, 10, 42),
      i === 1 ? mats.emissiveGold : mats.brushedGold
    );
    ring.rotation.x = Math.PI / 2 + (i - 1) * 0.24;
    ring.position.y = -0.35 + i * 0.45;
    g.add(ring);
  }
  return g;
}

function createAnkhOrreryArtifact(mats: TempleMaterialLibrary): THREE.Group {
  const g = new THREE.Group();

  // Monumental 3D Golden Ankh at center
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.075, 14, 32), mats.brushedGold);
  loop.scale.set(0.84, 1.24, 1);
  loop.position.y = 0.52;
  g.add(loop);

  const cross = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.13, 0.13), mats.brushedGold);
  cross.position.y = 0.06;
  g.add(cross);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.098, 0.96, 14), mats.brushedGold);
  stem.position.y = -0.42;
  g.add(stem);

  const sunCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 1), mats.emissiveTurquoise);
  sunCore.position.y = 0.52;
  g.add(sunCore);

  // Two inclined astronomical orbits with tiny golden spheres
  for (let i = 0; i < 2; i++) {
    const orbit = new THREE.Group();
    const torus = new THREE.Mesh(
      new THREE.TorusGeometry(1.12 + i * 0.22, 0.02, 10, 48),
      i === 0 ? mats.lapisLazuli : mats.brushedGold
    );
    orbit.add(torus);
    const planet = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 14), mats.emissiveGold);
    planet.position.x = 1.12 + i * 0.22;
    orbit.add(planet);
    orbit.rotation.x = Math.PI * (0.35 + i * 0.25);
    orbit.rotation.y = i * 0.7;
    g.add(orbit);
  }

  return g;
}

function createScalesOfMaatArtifact(mats: TempleMaterialLibrary): THREE.Group {
  const g = new THREE.Group();

  // Central pillar & lotus finial
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.14, 1.6, 16), mats.obsidian);
  g.add(pillar);

  const beamGroup = new THREE.Group();
  beamGroup.name = 'scaleBeam';
  beamGroup.position.y = 0.65;
  g.add(beamGroup);

  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1.9, 14), mats.brushedGold);
  beam.rotation.z = Math.PI / 2;
  beamGroup.add(beam);

  for (const side of [-1, 1]) {
    const panGroup = new THREE.Group();
    panGroup.position.set(side * 0.88, -0.62, 0);
    // Suspension rod
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.62, 8), mats.brushedGold);
    cord.position.y = 0.31;
    panGroup.add(cord);

    const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.18, 0.08, 20), mats.brushedGold);
    panGroup.add(pan);

    if (side === -1) {
      // Glowing Heart Crystal (Ib)
      const heart = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 1), mats.emissiveGold);
      heart.scale.set(0.85, 1.25, 0.85);
      heart.position.y = 0.24;
      panGroup.add(heart);
    } else {
      // Sculpted Feather of Ma'at in turquoise & gold
      const feather = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.56, 8), mats.turquoiseFaience);
      feather.scale.set(0.55, 1, 1.25);
      feather.position.y = 0.3;
      feather.rotation.z = -0.14;
      panGroup.add(feather);
    }
    beamGroup.add(panGroup);
  }

  return g;
}

export function createMorphingArtifactAltar(
  mats: TempleMaterialLibrary
): MorphingArtifactController {
  const altarGroup = new THREE.Group();

  // Monumental Stepped Obsidian & Brushed Gold Altar Base
  const step1 = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.32, 3.8), mats.sandstoneCarved);
  step1.position.y = 0.16;
  step1.receiveShadow = true;
  altarGroup.add(step1);

  const step2 = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.36, 2.7), mats.obsidian);
  step2.position.y = 0.5;
  step2.receiveShadow = true;
  altarGroup.add(step2);

  const altarPedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.92, 1.12, 1.12, 8),
    mats.alabaster
  );
  altarPedestal.position.y = 1.24;
  altarPedestal.castShadow = true;
  altarPedestal.receiveShadow = true;
  altarGroup.add(altarPedestal);

  const altarCollar = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.055, 12, 32),
    mats.brushedGold
  );
  altarCollar.rotation.x = Math.PI / 2;
  altarCollar.position.y = 1.8;
  altarGroup.add(altarCollar);

  const shadowDisc = new THREE.Mesh(new THREE.CircleGeometry(1.4, 24), mats.contactShadow);
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 1.815;
  altarGroup.add(shadowDisc);

  // Floating Artifact Container
  const floatingAnchor = new THREE.Group();
  floatingAnchor.position.y = 3.2;
  altarGroup.add(floatingAnchor);

  const shapes: Record<ArtifactShape, THREE.Group> = {
    pyramidion: createPyramidionArtifact(mats),
    scarab: createScarabArtifact(mats),
    eyeOfHorus: createEyeOfHorusArtifact(mats),
    obelisk: createObeliskArtifact(mats),
    ankhOrrery: createAnkhOrreryArtifact(mats),
    scalesOfMaat: createScalesOfMaatArtifact(mats),
  };

  let activeShape: ArtifactShape = 'obelisk';
  for (const [key, grp] of Object.entries(shapes) as [ArtifactShape, THREE.Group][]) {
    grp.visible = key === activeShape;
    floatingAnchor.add(grp);
  }

  // Celebration Pulse Ring
  const pulseRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.5, 0.045, 12, 48),
    mats.emissiveGold
  );
  pulseRing.rotation.x = Math.PI / 2;
  pulseRing.position.y = 3.1;
  pulseRing.visible = false;
  altarGroup.add(pulseRing);

  let morphAlpha = 1;
  let celebrationTimer = 0;

  function setShape(shape: ArtifactShape) {
    if (shape === activeShape) return;
    activeShape = shape;
    morphAlpha = 0;
    for (const [key, grp] of Object.entries(shapes) as [ArtifactShape, THREE.Group][]) {
      grp.visible = key === shape;
      if (key === shape) {
        grp.scale.setScalar(0.05);
      }
    }
  }

  function triggerCelebration() {
    celebrationTimer = 1.6;
    pulseRing.visible = true;
    pulseRing.scale.setScalar(0.6);
  }

  function update(dt: number, elapsed: number) {
    const activeGroup = shapes[activeShape];
    if (!activeGroup) return;

    // Smooth morph-in burst
    if (morphAlpha < 1) {
      morphAlpha = Math.min(1, morphAlpha + dt * 2.4);
      // Elastic overshoot settle
      const ease = 1 - Math.pow(1 - morphAlpha, 3);
      const overshoot = Math.sin(morphAlpha * Math.PI) * 0.16;
      activeGroup.scale.setScalar(0.05 + (0.95 + overshoot) * ease);
      floatingAnchor.rotation.y += dt * 4.5 * (1 - ease);
    } else {
      activeGroup.scale.setScalar(1);
    }

    // Levitating bob & serene rotation
    floatingAnchor.position.y = 3.22 + Math.sin(elapsed * 1.45) * 0.18;
    const spinBoost = celebrationTimer > 0 ? 4.2 * celebrationTimer : 0;
    floatingAnchor.rotation.y += dt * (0.45 + spinBoost);

    // Subtle internal kinetic motion for Scales of Ma'at
    if (activeShape === 'scalesOfMaat') {
      const beam = activeGroup.getObjectByName('scaleBeam');
      if (beam) {
        beam.rotation.z = Math.sin(elapsed * 1.6) * 0.08;
      }
    }

    // Celebration expanding golden ring
    if (celebrationTimer > 0) {
      celebrationTimer = Math.max(0, celebrationTimer - dt);
      const progress = 1 - celebrationTimer / 1.6;
      pulseRing.scale.setScalar(0.6 + progress * 2.4);
      pulseRing.position.y = 2.6 + progress * 1.4;
      pulseRing.visible = celebrationTimer > 0.05;
    }
  }

  return {
    altarGroup,
    setShape,
    triggerCelebration,
    update,
    dispose: () => {
      altarGroup.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
        }
      });
    },
  };
}
