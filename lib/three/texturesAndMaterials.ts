import * as THREE from 'three';

export interface TempleMaterialLibrary {
  sandstoneWall: THREE.MeshStandardMaterial;
  sandstoneCarved: THREE.MeshStandardMaterial;
  templeFloor: THREE.MeshStandardMaterial;
  desertSand: THREE.MeshStandardMaterial;
  alabaster: THREE.MeshPhysicalMaterial;
  brushedGold: THREE.MeshPhysicalMaterial;
  agedBronze: THREE.MeshStandardMaterial;
  lapisLazuli: THREE.MeshPhysicalMaterial;
  turquoiseFaience: THREE.MeshPhysicalMaterial;
  obsidian: THREE.MeshPhysicalMaterial;
  redGranite: THREE.MeshStandardMaterial;
  linenWhite: THREE.MeshStandardMaterial;
  starVault: THREE.MeshStandardMaterial;
  contactShadow: THREE.MeshBasicMaterial;
  emissiveGold: THREE.MeshStandardMaterial;
  emissiveTurquoise: THREE.MeshStandardMaterial;
  textures: THREE.Texture[];
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function createCarvedSandstoneTextures(maxAniso: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const [cColor, ctx] = makeCanvas(size, size);
  const [cBump, bCtx] = makeCanvas(size, size);

  // Base warm Karnak limestone ochre
  ctx.fillStyle = '#b48a5a';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#888888';
  bCtx.fillRect(0, 0, size, size);

  // Ashlar stone blocks with natural mineral variance
  const rows = 8;
  const rowH = size / rows;
  for (let r = 0; r < rows; r++) {
    const cols = 4;
    const colW = size / cols;
    const offset = (r % 2) * (colW * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * colW + offset;
      const y = r * rowH;
      const shade = ((r * 7 + c * 13) % 15) - 7;
      ctx.fillStyle = `rgb(${182 + shade}, ${138 + shade}, ${90 + shade * 0.7})`;
      ctx.fillRect(x + 2, y + 2, colW - 4, rowH - 4);

      bCtx.fillStyle = `rgb(${145 + shade}, ${145 + shade}, ${145 + shade})`;
      bCtx.fillRect(x + 3, y + 3, colW - 6, rowH - 6);

      // Recessed mortar grooves
      ctx.strokeStyle = 'rgba(52, 34, 18, 0.55)';
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 1, y + 1, colW - 2, rowH - 2);

      bCtx.strokeStyle = '#282828';
      bCtx.lineWidth = 4;
      bCtx.strokeRect(x + 1, y + 1, colW - 2, rowH - 2);
    }
  }

  // Engraved hieroglyphic frieze bands & subtle mineral pigment traces
  const glyphs = ['𓋹', '𓂀', '𓆣', '𓇳', '𓊽', '𓅃', '𓏠', '𓈗'];
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  bCtx.textAlign = 'center';
  bCtx.textBaseline = 'middle';

  // Upper & middle painted Pharaonic friezes
  for (const bandRow of [1, 4, 6]) {
    const bandY = bandRow * rowH;
    // Decorative lapis & gold band lines
    ctx.fillStyle = 'rgba(28, 62, 98, 0.42)';
    ctx.fillRect(0, bandY + 4, size, 5);
    ctx.fillStyle = 'rgba(218, 165, 74, 0.48)';
    ctx.fillRect(0, bandY + rowH - 9, size, 5);

    bCtx.fillStyle = '#404040';
    bCtx.fillRect(0, bandY + 4, size, 4);
    bCtx.fillRect(0, bandY + rowH - 8, size, 4);

    ctx.font = 'bold 28px serif';
    bCtx.font = 'bold 28px serif';
    for (let i = 0; i < 8; i++) {
      const gx = i * 64 + 32;
      const gy = bandY + rowH * 0.5;
      const glyph = glyphs[(bandRow * 3 + i) % glyphs.length];
      ctx.fillStyle = i % 3 === 0 ? 'rgba(176, 128, 42, 0.65)' : 'rgba(65, 42, 22, 0.55)';
      ctx.fillText(glyph, gx, gy);
      bCtx.fillStyle = '#303030';
      bCtx.fillText(glyph, gx, gy);
    }
  }

  // Fine sand grain weathering noise
  for (let i = 0; i < 4200; i++) {
    const nx = (i * 73) % size;
    const ny = (i * 139 + Math.floor(i / 7)) % size;
    const bright = (i % 5) === 0;
    ctx.fillStyle = bright ? 'rgba(242, 214, 168, 0.12)' : 'rgba(42, 26, 14, 0.12)';
    ctx.fillRect(nx, ny, 2, 2);
    bCtx.fillStyle = bright ? 'rgba(210, 210, 210, 0.18)' : 'rgba(60, 60, 60, 0.2)';
    bCtx.fillRect(nx, ny, 2, 2);
  }

  const map = new THREE.CanvasTexture(cColor);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = maxAniso;

  const bumpMap = new THREE.CanvasTexture(cBump);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = maxAniso;

  return { map, bumpMap };
}

function createTempleFloorTextures(maxAniso: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const [cColor, ctx] = makeCanvas(size, size);
  const [cBump, bCtx] = makeCanvas(size, size);

  ctx.fillStyle = '#3c2e22';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#909090';
  bCtx.fillRect(0, 0, size, size);

  const tiles = 4;
  const tileSize = size / tiles;
  for (let y = 0; y < tiles; y++) {
    for (let x = 0; x < tiles; x++) {
      const px = x * tileSize;
      const py = y * tileSize;
      const v = ((x * 11 + y * 17) % 16) - 8;
      ctx.fillStyle = `rgb(${112 + v}, ${88 + v}, ${62 + v * 0.8})`;
      ctx.fillRect(px + 3, py + 3, tileSize - 6, tileSize - 6);

      // Subtle inlaid gold corner diamond motif
      ctx.strokeStyle = 'rgba(214, 168, 80, 0.24)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(px + 10, py + 10, tileSize - 20, tileSize - 20);

      bCtx.fillStyle = `rgb(${155 + v}, ${155 + v}, ${155 + v})`;
      bCtx.fillRect(px + 4, py + 4, tileSize - 8, tileSize - 8);
      bCtx.strokeStyle = '#202020';
      bCtx.lineWidth = 5;
      bCtx.strokeRect(px + 1, py + 1, tileSize - 2, tileSize - 2);
    }
  }

  for (let i = 0; i < 3000; i++) {
    const nx = (i * 97) % size;
    const ny = (i * 193) % size;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(240, 210, 155, 0.08)' : 'rgba(20, 14, 10, 0.14)';
    ctx.fillRect(nx, ny, 2, 2);
  }

  const map = new THREE.CanvasTexture(cColor);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(8, 22);
  map.anisotropy = maxAniso;

  const bumpMap = new THREE.CanvasTexture(cBump);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(8, 22);
  bumpMap.anisotropy = maxAniso;

  return { map, bumpMap };
}

function createLapisTexture(maxAniso: number): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = makeCanvas(size, size);
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#10244a');
  grad.addColorStop(0.5, '#1b3e7c');
  grad.addColorStop(1, '#0d1c3d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Mineral calcite veins & golden pyrite specks
  for (let i = 0; i < 240; i++) {
    const x = (i * 67) % size;
    const y = (i * 131) % size;
    ctx.fillStyle = i % 4 === 0 ? 'rgba(235, 194, 96, 0.72)' : 'rgba(130, 175, 240, 0.18)';
    ctx.beginPath();
    ctx.arc(x, y, i % 4 === 0 ? 1.4 : 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAniso;
  return tex;
}

function createStarVaultTexture(maxAniso: number): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = makeCanvas(size, size);
  const grad = ctx.createRadialGradient(size / 2, size / 2, 40, size / 2, size / 2, size * 0.7);
  grad.addColorStop(0, '#132044');
  grad.addColorStop(0.6, '#0b1228');
  grad.addColorStop(1, '#060812');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle astronomical Decan concentric arcs
  ctx.strokeStyle = 'rgba(218, 174, 86, 0.22)';
  ctx.lineWidth = 1.5;
  for (let r = 60; r <= 230; r += 45) {
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Golden 5-point Egyptian stars
  for (let i = 0; i < 160; i++) {
    const x = (i * 89 + 23) % size;
    const y = (i * 157 + 41) % size;
    const radius = i % 7 === 0 ? 4.2 : 2.2;
    ctx.fillStyle = i % 5 === 0 ? '#ffe5a3' : '#d8a952';
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.55, 0, Math.PI * 2);
    ctx.fill();
    if (i % 7 === 0) {
      ctx.strokeStyle = 'rgba(255, 224, 148, 0.65)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x - radius * 1.4, y);
      ctx.lineTo(x + radius * 1.4, y);
      ctx.moveTo(x, y - radius * 1.4);
      ctx.lineTo(x, y + radius * 1.4);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAniso;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const [canvas, ctx] = makeCanvas(size, size);
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    4,
    size / 2,
    size / 2,
    size / 2
  );
  grad.addColorStop(0, 'rgba(5, 3, 2, 0.72)');
  grad.addColorStop(0.55, 'rgba(5, 3, 2, 0.34)');
  grad.addColorStop(1, 'rgba(5, 3, 2, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

export function createTempleMaterialLibrary(
  renderer: THREE.WebGLRenderer
): TempleMaterialLibrary {
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const stone = createCarvedSandstoneTextures(maxAniso);
  const floor = createTempleFloorTextures(maxAniso);
  const lapisTex = createLapisTexture(maxAniso);
  const starTex = createStarVaultTexture(maxAniso);
  const shadowTex = createContactShadowTexture();

  const textures: THREE.Texture[] = [
    stone.map,
    stone.bumpMap,
    floor.map,
    floor.bumpMap,
    lapisTex,
    starTex,
    shadowTex,
  ];

  const sandstoneWall = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: stone.map,
    bumpMap: stone.bumpMap,
    bumpScale: 0.08,
    roughness: 0.84,
    metalness: 0.04,
  });

  const sandstoneCarved = new THREE.MeshStandardMaterial({
    color: 0xf4e3c6,
    map: stone.map,
    bumpMap: stone.bumpMap,
    bumpScale: 0.12,
    roughness: 0.74,
    metalness: 0.08,
  });

  const templeFloor = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: floor.map,
    bumpMap: floor.bumpMap,
    bumpScale: 0.05,
    roughness: 0.56,
    metalness: 0.12,
  });

  const desertSand = new THREE.MeshStandardMaterial({
    color: 0x6f5134,
    bumpMap: stone.bumpMap,
    bumpScale: 0.03,
    roughness: 0.94,
    metalness: 0.02,
  });

  const alabaster = new THREE.MeshPhysicalMaterial({
    color: 0xeadbc0,
    roughness: 0.32,
    metalness: 0.05,
    clearcoat: 0.4,
    clearcoatRoughness: 0.28,
    bumpMap: stone.bumpMap,
    bumpScale: 0.015,
  });

  const brushedGold = new THREE.MeshPhysicalMaterial({
    color: 0xe9bc5a,
    metalness: 0.94,
    roughness: 0.2,
    anisotropy: 0.72,
    anisotropyRotation: Math.PI / 4,
    clearcoat: 0.35,
    clearcoatRoughness: 0.18,
  });

  const agedBronze = new THREE.MeshStandardMaterial({
    color: 0x5c422a,
    metalness: 0.78,
    roughness: 0.44,
    bumpMap: stone.bumpMap,
    bumpScale: 0.03,
  });

  const lapisLazuli = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: lapisTex,
    roughness: 0.18,
    metalness: 0.15,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
  });

  const turquoiseFaience = new THREE.MeshPhysicalMaterial({
    color: 0x2f9b90,
    roughness: 0.22,
    metalness: 0.12,
    clearcoat: 0.78,
    clearcoatRoughness: 0.14,
  });

  const obsidian = new THREE.MeshPhysicalMaterial({
    color: 0x17171f,
    roughness: 0.22,
    metalness: 0.2,
    clearcoat: 0.75,
    clearcoatRoughness: 0.16,
  });

  const redGranite = new THREE.MeshStandardMaterial({
    color: 0x8e563f,
    bumpMap: stone.bumpMap,
    bumpScale: 0.05,
    roughness: 0.62,
    metalness: 0.1,
  });

  const linenWhite = new THREE.MeshStandardMaterial({
    color: 0xdfd2ba,
    roughness: 0.88,
    metalness: 0.02,
  });

  const starVault = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: starTex,
    emissive: new THREE.Color(0x1b2c59),
    emissiveMap: starTex,
    emissiveIntensity: 0.55,
    roughness: 0.7,
    metalness: 0.1,
    side: THREE.DoubleSide,
  });

  const contactShadow = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
  });

  const emissiveGold = new THREE.MeshStandardMaterial({
    color: 0xffd26a,
    emissive: new THREE.Color(0xffa92b),
    emissiveIntensity: 1.4,
    roughness: 0.2,
    metalness: 0.7,
  });

  const emissiveTurquoise = new THREE.MeshStandardMaterial({
    color: 0x7ef3e6,
    emissive: new THREE.Color(0x28d1be),
    emissiveIntensity: 1.35,
    roughness: 0.18,
    metalness: 0.5,
  });

  const allMaterials: THREE.Material[] = [
    sandstoneWall,
    sandstoneCarved,
    templeFloor,
    desertSand,
    alabaster,
    brushedGold,
    agedBronze,
    lapisLazuli,
    turquoiseFaience,
    obsidian,
    redGranite,
    linenWhite,
    starVault,
    contactShadow,
    emissiveGold,
    emissiveTurquoise,
  ];

  return {
    sandstoneWall,
    sandstoneCarved,
    templeFloor,
    desertSand,
    alabaster,
    brushedGold,
    agedBronze,
    lapisLazuli,
    turquoiseFaience,
    obsidian,
    redGranite,
    linenWhite,
    starVault,
    contactShadow,
    emissiveGold,
    emissiveTurquoise,
    textures,
    dispose: () => {
      for (const m of allMaterials) m.dispose();
      for (const t of textures) t.dispose();
    },
  };
}
