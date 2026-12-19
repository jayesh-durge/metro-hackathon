import * as THREE from 'https://esm.sh/three@0.170.0';

function makeCanvasTex(size, drawFn, repeatX = 1, repeatY = 1) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  drawFn(c.getContext('2d'), size);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSimulationMaterials() {
  const textures = [];

  const brushTex = makeCanvasTex(128, (ctx, s) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y++) {
      const v = 108 + Math.floor(Math.random() * 40);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(0, y, s, 1);
    }
  }, 2, 2);
  brushTex.colorSpace = THREE.NoColorSpace;
  textures.push(brushTex);

  const tileTex = makeCanvasTex(256, (ctx, s) => {
    ctx.fillStyle = '#33413b';
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = '#24302b';
    ctx.lineWidth = 3;
    const step = s / 4;
    for (let i = 0; i <= 4; i++) {
      ctx.beginPath();
      ctx.moveTo(i * step, 0);
      ctx.lineTo(i * step, s);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * step);
      ctx.lineTo(s, i * step);
      ctx.stroke();
    }
    for (let i = 0; i < 400; i++) {
      ctx.fillStyle = i % 2 ? '#ffffff08' : '#0000000a';
      ctx.fillRect(Math.random() * s, Math.random() * s, 3, 3);
    }
  }, 12, 2);
  textures.push(tileTex);

  const ballastTex = makeCanvasTex(256, (ctx, s) => {
    ctx.fillStyle = '#232826';
    ctx.fillRect(0, 0, s, s);
    const shades = ['#343b38', '#2a302d', '#1c211f', '#424946'];
    for (let i = 0; i < 1600; i++) {
      ctx.fillStyle = shades[i % shades.length];
      ctx.fillRect(Math.random() * s, Math.random() * s, 3 + Math.random() * 4, 2 + Math.random() * 4);
    }
  }, 16, 2);
  textures.push(ballastTex);

  const epoxyTex = makeCanvasTex(256, (ctx, s) => {
    ctx.fillStyle = '#18241f';
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = '#22332c';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, s, s);
    for (let i = 0; i < 250; i++) {
      ctx.fillStyle = '#ffffff05';
      ctx.fillRect(Math.random() * s, Math.random() * s, 2, 2);
    }
  }, 10, 4);
  textures.push(epoxyTex);

  const hazardTex = makeCanvasTex(128, (ctx, s) => {
    ctx.fillStyle = '#eab308';
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#18181b';
    for (let x = -s; x < s * 2; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 16, 0);
      ctx.lineTo(x + 16 - s, s);
      ctx.lineTo(x - s, s);
      ctx.closePath();
      ctx.fill();
    }
  }, 12, 1);
  textures.push(hazardTex);

  const mats = {
    machinedSteel: new THREE.MeshPhysicalMaterial({
      color: 0xd9e0e6, metalness: 0.92, roughness: 0.24, roughnessMap: brushTex, clearcoat: 0.14
    }),
    chrome: new THREE.MeshPhysicalMaterial({
      color: 0xf1f5f9, metalness: 0.98, roughness: 0.08, clearcoat: 0.4
    }),
    railSteel: new THREE.MeshPhysicalMaterial({
      color: 0xcbd5e1, metalness: 0.92, roughness: 0.2, roughnessMap: brushTex
    }),
    castIron: new THREE.MeshStandardMaterial({
      color: 0x26312d, metalness: 0.68, roughness: 0.52
    }),
    darkSteel: new THREE.MeshStandardMaterial({
      color: 0x1a221f, metalness: 0.78, roughness: 0.36
    }),
    brass: new THREE.MeshPhysicalMaterial({
      color: 0xc99f4f, metalness: 0.88, roughness: 0.24, roughnessMap: brushTex
    }),
    rubber: new THREE.MeshStandardMaterial({
      color: 0x181b1e, metalness: 0.06, roughness: 0.84
    }),
    trainBody: new THREE.MeshPhysicalMaterial({
      color: 0xe6ece9, metalness: 0.65, roughness: 0.24, clearcoat: 0.45, clearcoatRoughness: 0.18
    }),
    trainNose: new THREE.MeshPhysicalMaterial({
      color: 0xd7e0dc, metalness: 0.6, roughness: 0.22, clearcoat: 0.55, clearcoatRoughness: 0.14
    }),
    tintedGlass: new THREE.MeshPhysicalMaterial({
      color: 0x0f242c, metalness: 0.1, roughness: 0.06, transmission: 0.35, transparent: true, opacity: 0.86, clearcoat: 0.8
    }),
    canopyGlass: new THREE.MeshPhysicalMaterial({
      color: 0x8fb8a8, metalness: 0.1, roughness: 0.15, transparent: true, opacity: 0.35
    }),
    emeraldPaint: new THREE.MeshPhysicalMaterial({
      color: 0x0f5c3f, metalness: 0.28, roughness: 0.34, clearcoat: 0.35
    }),
    limeGlow: new THREE.MeshStandardMaterial({
      color: 0xc1f776, emissive: 0x65a30d, emissiveIntensity: 0.45, roughness: 0.3
    }),
    platformTile: new THREE.MeshStandardMaterial({
      map: tileTex, roughness: 0.78, metalness: 0.08
    }),
    ballast: new THREE.MeshStandardMaterial({
      map: ballastTex, roughness: 0.95, metalness: 0.04
    }),
    epoxyFloor: new THREE.MeshStandardMaterial({
      map: epoxyTex, roughness: 0.42, metalness: 0.15
    }),
    hazard: new THREE.MeshStandardMaterial({
      map: hazardTex, roughness: 0.6, metalness: 0.1
    }),
    cyanTip: new THREE.MeshPhysicalMaterial({
      color: 0x06b6d4, roughness: 0.26, metalness: 0.12, clearcoat: 0.3
    }),
    blueTip: new THREE.MeshPhysicalMaterial({
      color: 0x2563eb, roughness: 0.26, metalness: 0.12, clearcoat: 0.3
    }),
    seatFabric: new THREE.MeshStandardMaterial({
      color: 0x1e4d3b, roughness: 0.85, metalness: 0.05
    }),
    warmLed: new THREE.MeshStandardMaterial({
      color: 0xfef9c3, emissive: 0xfef08a, emissiveIntensity: 0.9
    }),
    headlight: new THREE.MeshStandardMaterial({
      color: 0xffffff, emissive: 0xe0f2fe, emissiveIntensity: 1.4
    }),
    taillight: new THREE.MeshStandardMaterial({
      color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 1.1
    })
  };

  return {
    mats,
    dispose() {
      textures.forEach(t => t.dispose());
      Object.values(mats).forEach(m => m.dispose());
    }
  };
}
