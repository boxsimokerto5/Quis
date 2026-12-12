import * as THREE from 'three';

export interface ArenaTextures {
  floorColor: THREE.CanvasTexture;
  floorRoughness: THREE.CanvasTexture;
  metalRoughness: THREE.CanvasTexture;
  coinColor: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  pedestalCaps: THREE.CanvasTexture[];
}

export function createArenaTextures(maxAnisotropy: number): ArenaTextures {
  const aniso = Math.min(8, Math.max(1, maxAnisotropy));

  // 1. Arena Floor Color + Roughness
  const floorSize = 1024;
  const floorCanvas = document.createElement('canvas');
  floorCanvas.width = floorSize;
  floorCanvas.height = floorSize;
  const fCtx = floorCanvas.getContext('2d')!;

  const cx = floorSize / 2;
  const cy = floorSize / 2;

  const bgGrad = fCtx.createRadialGradient(cx, cy, 40, cx, cy, floorSize * 0.52);
  bgGrad.addColorStop(0, '#1b2236');
  bgGrad.addColorStop(0.55, '#121726');
  bgGrad.addColorStop(1, '#0b0e17');
  fCtx.fillStyle = bgGrad;
  fCtx.fillRect(0, 0, floorSize, floorSize);

  // Subtle concentric rings
  const ringRadii = [120, 210, 310, 410, 480];
  ringRadii.forEach((r, idx) => {
    fCtx.beginPath();
    fCtx.arc(cx, cy, r, 0, Math.PI * 2);
    fCtx.strokeStyle = idx % 2 === 0 ? 'rgba(245, 180, 60, 0.28)' : 'rgba(148, 163, 184, 0.14)';
    fCtx.lineWidth = idx === 2 ? 4 : 2;
    fCtx.stroke();
  });

  // Radial architectural spokes
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    fCtx.beginPath();
    fCtx.moveTo(cx + Math.cos(angle) * 120, cy + Math.sin(angle) * 120);
    fCtx.lineTo(cx + Math.cos(angle) * 480, cy + Math.sin(angle) * 480);
    fCtx.strokeStyle = i % 4 === 0 ? 'rgba(245, 180, 60, 0.22)' : 'rgba(148, 163, 184, 0.08)';
    fCtx.lineWidth = i % 4 === 0 ? 3 : 1.5;
    fCtx.stroke();
  }

  const floorColor = new THREE.CanvasTexture(floorCanvas);
  floorColor.colorSpace = THREE.SRGBColorSpace;
  floorColor.anisotropy = aniso;

  // Floor Roughness Map (linear)
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = 512;
  roughCanvas.height = 512;
  const rCtx = roughCanvas.getContext('2d')!;
  rCtx.fillStyle = '#909090';
  rCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2400; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 110 + Math.floor(Math.random() * 65);
    rCtx.fillStyle = `rgb(${v},${v},${v})`;
    rCtx.fillRect(x, y, 3, 3);
  }
  [60, 105, 155, 205, 240].forEach((r) => {
    rCtx.beginPath();
    rCtx.arc(256, 256, r, 0, Math.PI * 2);
    rCtx.strokeStyle = '#383838'; // glossy gold inlays
    rCtx.lineWidth = 3;
    rCtx.stroke();
  });
  const floorRoughness = new THREE.CanvasTexture(roughCanvas);
  floorRoughness.colorSpace = THREE.NoColorSpace;
  floorRoughness.anisotropy = aniso;

  // 2. Brushed Metal Roughness Map (linear)
  const metalCanvas = document.createElement('canvas');
  metalCanvas.width = 256;
  metalCanvas.height = 256;
  const mCtx = metalCanvas.getContext('2d')!;
  mCtx.fillStyle = '#555555';
  mCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    const v = 60 + Math.floor(Math.random() * 48);
    mCtx.fillStyle = `rgb(${v},${v},${v})`;
    mCtx.fillRect(0, y, 256, 1.5);
  }
  const metalRoughness = new THREE.CanvasTexture(metalCanvas);
  metalRoughness.colorSpace = THREE.NoColorSpace;
  metalRoughness.wrapS = THREE.RepeatWrapping;
  metalRoughness.wrapT = THREE.RepeatWrapping;
  metalRoughness.anisotropy = aniso;

  // 3. Stamped Gold Coin Texture
  const coinCanvas = document.createElement('canvas');
  coinCanvas.width = 512;
  coinCanvas.height = 512;
  const cCtx = coinCanvas.getContext('2d')!;
  const cc = 256;
  const coinGrad = cCtx.createRadialGradient(cc - 36, cc - 42, 24, cc, cc, 250);
  coinGrad.addColorStop(0, '#fff3b0');
  coinGrad.addColorStop(0.45, '#f5b82e');
  coinGrad.addColorStop(0.85, '#c98412');
  coinGrad.addColorStop(1, '#8a5408');
  cCtx.fillStyle = coinGrad;
  cCtx.fillRect(0, 0, 512, 512);

  // Embossed outer ring & notches
  cCtx.beginPath();
  cCtx.arc(cc, cc, 212, 0, Math.PI * 2);
  cCtx.strokeStyle = '#7c4a06';
  cCtx.lineWidth = 10;
  cCtx.stroke();

  cCtx.beginPath();
  cCtx.arc(cc, cc, 194, 0, Math.PI * 2);
  cCtx.strokeStyle = '#ffe58f';
  cCtx.lineWidth = 5;
  cCtx.stroke();

  // Milled ticks
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    cCtx.beginPath();
    cCtx.moveTo(cc + Math.cos(a) * 218, cc + Math.sin(a) * 218);
    cCtx.lineTo(cc + Math.cos(a) * 238, cc + Math.sin(a) * 238);
    cCtx.strokeStyle = 'rgba(110, 62, 5, 0.7)';
    cCtx.lineWidth = 4;
    cCtx.stroke();
  }

  // Center K monogram
  cCtx.fillStyle = '#734205';
  cCtx.font = '800 220px Outfit, sans-serif';
  cCtx.textAlign = 'center';
  cCtx.textBaseline = 'middle';
  cCtx.fillText('K', cc + 4, cc + 14);
  cCtx.fillStyle = '#fff1a8';
  cCtx.fillText('K', cc - 2, cc + 8);

  const coinColor = new THREE.CanvasTexture(coinCanvas);
  coinColor.colorSpace = THREE.SRGBColorSpace;
  coinColor.anisotropy = aniso;

  // 4. Soft Contact Shadow Texture
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 256;
  const sCtx = shadowCanvas.getContext('2d')!;
  const sGrad = sCtx.createRadialGradient(128, 128, 12, 128, 128, 124);
  sGrad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  sGrad.addColorStop(0.55, 'rgba(0, 0, 0, 0.32)');
  sGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, 256, 256);
  const contactShadow = new THREE.CanvasTexture(shadowCanvas);
  contactShadow.colorSpace = THREE.SRGBColorSpace;

  // 5. Pedestal Top Emblem Caps (A, B, C, D)
  const letters = ['A', 'B', 'C', 'D'];
  const capColors = ['#f59e0b', '#38bdf8', '#a78bfa', '#34d399'];
  const pedestalCaps = letters.map((letter, idx) => {
    const pCanvas = document.createElement('canvas');
    pCanvas.width = 512;
    pCanvas.height = 512;
    const pCtx = pCanvas.getContext('2d')!;
    const pc = 256;

    const pGrad = pCtx.createRadialGradient(pc, pc, 20, pc, pc, 250);
    pGrad.addColorStop(0, '#1e2538');
    pGrad.addColorStop(0.75, '#121725');
    pGrad.addColorStop(1, '#090c14');
    pCtx.fillStyle = pGrad;
    pCtx.fillRect(0, 0, 512, 512);

    // Outer accent ring
    pCtx.beginPath();
    pCtx.arc(pc, pc, 205, 0, Math.PI * 2);
    pCtx.strokeStyle = capColors[idx];
    pCtx.lineWidth = 14;
    pCtx.stroke();

    // Inner subtle ring
    pCtx.beginPath();
    pCtx.arc(pc, pc, 174, 0, Math.PI * 2);
    pCtx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    pCtx.lineWidth = 3;
    pCtx.stroke();

    // Bold letter
    pCtx.fillStyle = '#f8fafc';
    pCtx.font = '800 220px Outfit, sans-serif';
    pCtx.textAlign = 'center';
    pCtx.textBaseline = 'middle';
    pCtx.fillText(letter, pc, pc + 10);

    const tex = new THREE.CanvasTexture(pCanvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = aniso;
    return tex;
  });

  return {
    floorColor,
    floorRoughness,
    metalRoughness,
    coinColor,
    contactShadow,
    pedestalCaps,
  };
}
