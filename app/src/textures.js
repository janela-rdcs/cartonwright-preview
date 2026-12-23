import * as THREE from "three";

function hash(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise(x, y) {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const a = hash(x0, y0);
  const b = hash(x0 + 1, y0);
  const c = hash(x0, y0 + 1);
  const d = hash(x0 + 1, y0 + 1);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

function fbm(x, y) {
  return (
    valueNoise(x, y) * 0.55 +
    valueNoise(x * 2.1, y * 2.1) * 0.28 +
    valueNoise(x * 4.3, y * 4.3) * 0.17
  );
}

function canvasTexture(canvas, { srgb = true, repeat = false } = {}) {
  const map = new THREE.CanvasTexture(canvas);
  if (srgb) map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  map.generateMipmaps = true;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.magFilter = THREE.LinearFilter;
  map.wrapS = map.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  map.needsUpdate = true;
  return map;
}

function paintKraft(ctx, size, base) {
  const img = ctx.createImageData(size, size);
  const d = img.data;
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const i = (y * size + x) * 4;
      const fiber = fbm(x / 18, y / 42);
      const grain = fbm(x / 3.4, y / 7.2);
      const fleck = hash(x * 0.37, y * 0.91);
      const shade = (fiber - 0.5) * 22 + (grain - 0.5) * 10 + (fleck > 0.972 ? 12 : 0) - (fleck < 0.024 ? 10 : 0);
      d[i] = Math.max(0, Math.min(255, base[0] + shade));
      d[i + 1] = Math.max(0, Math.min(255, base[1] + shade * 0.86));
      d[i + 2] = Math.max(0, Math.min(255, base[2] + shade * 0.62));
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  ctx.globalAlpha = 0.08;
  for (let i = 0; i < 1800; i += 1) {
    const x = hash(i, 2.2) * size;
    const y = hash(i, 8.8) * size;
    const len = 6 + hash(i, 4.1) * 18;
    ctx.strokeStyle = hash(i, 1.4) > 0.5 ? "#8a6238" : "#e6c89a";
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y + (hash(i, 6.6) - 0.5) * 2.4);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

export function makeKraftMaps() {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  paintKraft(canvas.getContext("2d"), size, [186, 142, 86]);
  const map = canvasTexture(canvas, { repeat: true });
  map.repeat.set(1.15, 1.15);

  const roughC = document.createElement("canvas");
  roughC.width = roughC.height = 512;
  const rctx = roughC.getContext("2d");
  const rimg = rctx.createImageData(512, 512);
  for (let y = 0; y < 512; y += 1) {
    for (let x = 0; x < 512; x += 1) {
      const i = (y * 512 + x) * 4;
      const v = 168 + fbm(x / 10, y / 16) * 50;
      rimg.data[i] = rimg.data[i + 1] = rimg.data[i + 2] = v;
      rimg.data[i + 3] = 255;
    }
  }
  rctx.putImageData(rimg, 0, 0);
  const roughnessMap = canvasTexture(roughC, { srgb: false, repeat: true });

  const bumpC = document.createElement("canvas");
  bumpC.width = bumpC.height = 512;
  const bctx = bumpC.getContext("2d");
  const bimg = bctx.createImageData(512, 512);
  for (let y = 0; y < 512; y += 1) {
    for (let x = 0; x < 512; x += 1) {
      const i = (y * 512 + x) * 4;
      const v = 118 + fbm(x / 8, y / 14) * 40;
      bimg.data[i] = bimg.data[i + 1] = bimg.data[i + 2] = v;
      bimg.data[i + 3] = 255;
    }
  }
  bctx.putImageData(bimg, 0, 0);
  const bumpMap = canvasTexture(bumpC, { srgb: false, repeat: true });

  return { map, roughnessMap, bumpMap };
}

export function makeStampMaps() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, 1024, 512);
  ctx.save();
  ctx.translate(512, 250);
  ctx.rotate(-0.035);
  ctx.globalAlpha = 0.42;
  ctx.fillStyle = "#3a2616";
  ctx.font = "700 92px Syne, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("CARTONWRIGHT", 0, 0);
  ctx.font = "500 28px 'IBM Plex Mono', monospace";
  ctx.fillText("ALBURY WODONGA   ·   44 ECT", 0, 48);
  ctx.restore();
  return { map: canvasTexture(canvas) };
}

export function makeFluteMaps() {
  const w = 512;
  const h = 128;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#b8884e";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#8d6236";
  ctx.fillRect(0, 0, w, 8);
  ctx.fillRect(0, h - 8, w, 8);
  for (let x = 0; x < w; x += 12) {
    const g = ctx.createLinearGradient(x, 0, x + 12, 0);
    g.addColorStop(0, "#7a542c");
    g.addColorStop(0.45, "#d2a56a");
    g.addColorStop(1, "#7a542c");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x, 10);
    ctx.quadraticCurveTo(x + 6, h * 0.5, x, h - 10);
    ctx.lineTo(x + 6, h - 10);
    ctx.quadraticCurveTo(x + 12, h * 0.5, x + 6, 10);
    ctx.closePath();
    ctx.fill();
  }
  const map = canvasTexture(canvas, { repeat: true });
  map.repeat.set(6, 1);
  return { map };
}

export function makeTapeMaps() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#c9a36e";
  ctx.fillRect(0, 0, 1024, 128);
  ctx.globalAlpha = 0.18;
  for (let i = 0; i < 280; i += 1) {
    ctx.strokeStyle = i % 2 ? "#efe0c4" : "#8d6738";
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    const y = hash(i, 3.3) * 128;
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y + (hash(i, 9.1) - 0.5) * 6);
    ctx.stroke();
  }
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = "#3b2a18";
  ctx.font = "600 26px 'IBM Plex Mono', monospace";
  ctx.fillText("CARTONWRIGHT  ·  WATER-ACTIVATED KRAFT", 36, 74);
  const map = canvasTexture(canvas, { repeat: true });
  map.repeat.set(1.4, 1);
  return { map };
}

export function makeInnerMaps() {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  paintKraft(canvas.getContext("2d"), size, [214, 180, 128]);
  return { map: canvasTexture(canvas, { repeat: true }) };
}
