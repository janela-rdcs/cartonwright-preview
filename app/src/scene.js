import * as THREE from "three";
import { makeFluteMaps, makeInnerMaps, makeKraftMaps, makeStampMaps, makeTapeMaps } from "./textures.js";

const L = 1.85;
const W = 1.38;
const H = 1.18;
const T = 0.038;
const FLAP = W / 2 - 0.01;

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}
function smooth(a, b, t) {
  const x = clamp01((t - a) / (b - a));
  return x * x * (3 - 2 * x);
}
function lerp(a, b, t) {
  return a + (b - a) * t;
}
function damp(current, target, lambda, dt) {
  return lerp(current, target, 1 - Math.exp(-lambda * dt));
}

function kraftMat(maps, color = 0xffffff) {
  return new THREE.MeshStandardMaterial({
    map: maps.map,
    roughnessMap: maps.roughnessMap,
    bumpMap: maps.bumpMap,
    bumpScale: 0.018,
    roughness: 0.86,
    metalness: 0.01,
    color,
    side: THREE.DoubleSide,
  });
}

function shadowed(mesh) {
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function makeBottle() {
  const g = new THREE.Group();
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0x1f3320,
    roughness: 0.06,
    metalness: 0.02,
    transmission: 0.55,
    thickness: 0.38,
    ior: 1.5,
    transparent: true,
  });
  const body = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.124, 0.56, 28), glass));
  body.position.y = 0.28;
  const shoulder = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.112, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), glass));
  shoulder.position.y = 0.56;
  const neck = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.046, 0.2, 16), glass));
  neck.position.y = 0.76;
  const lip = shadowed(new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.008, 8, 16), glass));
  lip.rotation.x = Math.PI / 2;
  lip.position.y = 0.86;
  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(0.125, 0.125, 0.2, 28),
    new THREE.MeshStandardMaterial({ color: 0xefe2c4, roughness: 0.7 }),
  );
  label.position.y = 0.3;
  const cork = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, 0.055, 12),
    new THREE.MeshStandardMaterial({ color: 0xc4a574, roughness: 0.7 }),
  );
  cork.position.y = 0.9;
  g.add(body, shoulder, neck, lip, label, cork);
  return g;
}

function makeJar() {
  const g = new THREE.Group();
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xe8d2a4,
    roughness: 0.1,
    transmission: 0.48,
    thickness: 0.22,
    transparent: true,
  });
  const body = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.24, 18), glass));
  body.position.y = 0.12;
  const lid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.114, 0.114, 0.032, 18),
    new THREE.MeshStandardMaterial({ color: 0xb08948, metalness: 0.45, roughness: 0.32 }),
  );
  lid.position.y = 0.25;
  g.add(body, lid);
  return g;
}

function makeProduce(color) {
  const mesh = shadowed(
    new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 18, 14),
      new THREE.MeshStandardMaterial({ color, roughness: 0.48 }),
    ),
  );
  mesh.scale.y = 0.88;
  mesh.position.y = 0.12;
  return mesh;
}

export function createShowroom(canvas, { reducedMotion = false } = {}) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);

  const kraftMaps = makeKraftMaps();
  const fluteMaps = makeFluteMaps();
  const tapeMaps = makeTapeMaps();
  const innerMaps = makeInnerMaps();
  const stampMaps = makeStampMaps();
  const kraft = kraftMat(kraftMaps);
  const kraftSide = kraftMat(kraftMaps, 0xd8b888);
  const kraftTop = kraftMat(kraftMaps, 0xf0d2a4);
  const inner = kraftMat({ map: innerMaps.map, roughnessMap: kraftMaps.roughnessMap, bumpMap: kraftMaps.bumpMap }, 0xf3e0bc);
  const fluteMat = new THREE.MeshStandardMaterial({ map: fluteMaps.map, roughness: 0.9 });
  const tapeMat = new THREE.MeshStandardMaterial({
    map: tapeMaps.map,
    roughness: 0.38,
    metalness: 0.03,
    transparent: true,
    opacity: 0.96,
  });
  const stampMat = new THREE.MeshStandardMaterial({
    map: stampMaps.map,
    transparent: true,
    roughness: 0.92,
    metalness: 0,
    depthWrite: false,
  });

  const hemi = new THREE.HemisphereLight(0xfff6ea, 0x8d765c, 0.82);
  const key = new THREE.DirectionalLight(0xfff1dc, 1.72);
  key.position.set(3.8, 5.8, 2.4);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 18;
  key.shadow.camera.left = -5;
  key.shadow.camera.right = 5;
  key.shadow.camera.top = 5;
  key.shadow.camera.bottom = -5;
  key.shadow.bias = -0.0008;
  const rim = new THREE.DirectionalLight(0xffd7a1, 0.92);
  rim.position.set(-3.8, 2.6, -2.4);
  const fill = new THREE.DirectionalLight(0xe7efe8, 0.28);
  fill.position.set(-1.2, 1.4, 3.2);
  const spot = new THREE.SpotLight(0xffe2b8, 0, 20, 0.46, 0.4, 1);
  spot.position.set(0.2, 4.8, 2.4);
  scene.add(hemi, key, rim, fill, spot);

  const ground = new THREE.Mesh(new THREE.CircleGeometry(5.2, 64), new THREE.ShadowMaterial({ opacity: 0.22 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const dragRoot = new THREE.Group();
  scene.add(dragRoot);

  const assembled = new THREE.Group();
  dragRoot.add(assembled);

  const floor = shadowed(new THREE.Mesh(new THREE.BoxGeometry(L, T, W), kraftTop));
  floor.position.y = T / 2;
  assembled.add(floor);

  const wallFront = shadowed(new THREE.Mesh(new THREE.BoxGeometry(L, H, T), kraft));
  wallFront.position.set(0, H / 2, W / 2 - T / 2);
  const wallBack = shadowed(new THREE.Mesh(new THREE.BoxGeometry(L, H, T), kraftSide));
  wallBack.position.set(0, H / 2, -W / 2 + T / 2);
  const wallLeft = shadowed(new THREE.Mesh(new THREE.BoxGeometry(T, H, W - T * 2), kraftSide));
  wallLeft.position.set(-L / 2 + T / 2, H / 2, 0);
  const wallRight = shadowed(new THREE.Mesh(new THREE.BoxGeometry(T, H, W - T * 2), kraftSide));
  wallRight.position.set(L / 2 - T / 2, H / 2, 0);
  assembled.add(wallFront, wallBack, wallLeft, wallRight);

  const stampFront = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.7), stampMat);
  stampFront.position.set(0, 0.58, W / 2 + 0.002);
  const stampRight = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 0.52), stampMat);
  stampRight.position.set(L / 2 + 0.002, 0.58, 0);
  stampRight.rotation.y = Math.PI / 2;
  assembled.add(stampFront, stampRight);

  const liner = new THREE.Mesh(new THREE.BoxGeometry(L - T * 2.4, 0.012, W - T * 2.4), inner);
  liner.position.y = T + 0.008;
  assembled.add(liner);

  const rimFlute = shadowed(new THREE.Mesh(new THREE.BoxGeometry(L - 0.01, 0.046, 0.042), fluteMat));
  rimFlute.position.set(0, H - 0.01, W / 2 - T / 2);
  const rimBack = rimFlute.clone();
  rimBack.position.z = -W / 2 + T / 2;
  const rimLeft = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.046, W - 0.03), fluteMat));
  rimLeft.position.set(-L / 2 + T / 2, H - 0.01, 0);
  const rimRight = rimLeft.clone();
  rimRight.position.x = L / 2 - T / 2;
  assembled.add(rimFlute, rimBack, rimLeft, rimRight);

  function makeFlap(geo, x, z) {
    const hinge = new THREE.Group();
    const flap = shadowed(new THREE.Mesh(geo, kraftTop));
    flap.position.set(x, 0, z);
    hinge.add(flap);
    const edge = new THREE.Mesh(
      geo.parameters
        ? new THREE.BoxGeometry(
            Math.max(0.02, geo.parameters.width - 0.02),
            0.016,
            Math.max(0.02, geo.parameters.depth - 0.02),
          )
        : new THREE.BoxGeometry(0.2, 0.016, 0.2),
      fluteMat,
    );
    edge.position.copy(flap.position);
    hinge.add(edge);
    return hinge;
  }

  const flapFront = makeFlap(new THREE.BoxGeometry(L - 0.04, T, FLAP), 0, -FLAP / 2);
  flapFront.position.set(0, H, W / 2 - T);
  const flapBack = makeFlap(new THREE.BoxGeometry(L - 0.04, T, FLAP), 0, FLAP / 2);
  flapBack.position.set(0, H, -W / 2 + T);
  const flapLeft = makeFlap(new THREE.BoxGeometry(FLAP, T, W - 0.1), FLAP / 2, 0);
  flapLeft.position.set(-L / 2 + T, H - 0.01, 0);
  const flapRight = makeFlap(new THREE.BoxGeometry(FLAP, T, W - 0.1), -FLAP / 2, 0);
  flapRight.position.set(L / 2 - T, H - 0.01, 0);
  assembled.add(flapFront, flapBack, flapLeft, flapRight);

  const tape = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.006, W * 1.01), tapeMat));
  tape.position.set(0, H + T + 0.008, 0);
  const tapeDropMat = new THREE.MeshStandardMaterial({ color: 0xc4a06a, roughness: 0.42, metalness: 0.02 });
  const tapeFront = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.006), tapeDropMat));
  tapeFront.position.set(0, H - 0.06, W / 2 + 0.005);
  const tapeBack = tapeFront.clone();
  tapeBack.position.z = -W / 2 - 0.005;
  assembled.add(tape, tapeFront, tapeBack);

  const cavity = new THREE.PointLight(0xffe2b8, 0, 3.2, 1.4);
  cavity.position.set(0, 0.82, 0);
  assembled.add(cavity);

  const cargo = new THREE.Group();
  assembled.add(cargo);
  const divMat = inner;
  const d1 = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.62, W - 0.18), divMat);
  d1.position.set(-0.3, 0.36, 0);
  const d2 = d1.clone();
  d2.position.x = 0.3;
  const d3 = new THREE.Mesh(new THREE.BoxGeometry(L - 0.22, 0.62, 0.018), divMat);
  d3.position.set(0, 0.36, 0);
  cargo.add(d1, d2, d3);

  const items = [];
  const spots = [
    [-0.52, -0.28, "bottle"],
    [0, -0.28, "bottle"],
    [0.52, -0.28, "bottle"],
    [-0.52, 0.28, "bottle"],
    [0, 0.28, "jar"],
    [0.52, 0.28, "produce"],
  ];
  spots.forEach(([x, z, kind], i) => {
    const item = kind === "bottle" ? makeBottle() : kind === "jar" ? makeJar() : makeProduce(i % 2 ? 0xb4332a : 0x6f8f3a);
    item.scale.setScalar(kind === "bottle" ? 1.12 : 1.08);
    item.position.set(x, 0.1, z);
    item.userData.restY = 0.1;
    cargo.add(item);
    items.push(item);
  });

  const blank = new THREE.Group();
  dragRoot.add(blank);
  const widths = [L, W, L, W];
  let cursor = 0;
  const total = widths.reduce((a, b) => a + b, 0);
  widths.forEach((w) => {
    const wall = shadowed(new THREE.Mesh(new THREE.BoxGeometry(w - 0.004, T, H), kraft));
    wall.position.set(cursor + w / 2 - total / 2, T / 2, 0);
    blank.add(wall);
    const top = shadowed(new THREE.Mesh(new THREE.BoxGeometry(w - 0.01, T, FLAP), kraft));
    top.position.set(cursor + w / 2 - total / 2, T / 2, H / 2 + FLAP / 2);
    const bot = top.clone();
    bot.position.z = -H / 2 - FLAP / 2;
    blank.add(top, bot);
    const crease = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(cursor - total / 2, T + 0.004, -H / 2),
        new THREE.Vector3(cursor - total / 2, T + 0.004, H / 2),
      ]),
      new THREE.LineDashedMaterial({ color: 0x5a3d22, dashSize: 0.07, gapSize: 0.045 }),
    );
    crease.computeLineDistances();
    blank.add(crease);
    const hingeTop = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(cursor - total / 2, T + 0.004, H / 2),
        new THREE.Vector3(cursor + w - total / 2, T + 0.004, H / 2),
      ]),
      new THREE.LineDashedMaterial({ color: 0x5a3d22, dashSize: 0.06, gapSize: 0.04 }),
    );
    hingeTop.computeLineDistances();
    const hingeBot = hingeTop.clone();
    hingeBot.geometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(cursor - total / 2, T + 0.004, -H / 2),
      new THREE.Vector3(cursor + w - total / 2, T + 0.004, -H / 2),
    ]);
    hingeBot.computeLineDistances();
    blank.add(hingeTop, hingeBot);
    cursor += w;
  });
  const glue = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.12, T, H - 0.08), kraft));
  glue.position.set(-total / 2 - 0.07, T / 2, 0);
  blank.add(glue);
  const blankStamp = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.55), stampMat);
  blankStamp.rotation.x = -Math.PI / 2;
  blankStamp.position.set(0, T + 0.006, 0);
  blank.userData.stamp = blankStamp;
  blank.add(blankStamp);

  let progress = 0;
  let yaw = 0.62;
  let pitch = 0.12;
  let yawVel = 0;
  let pitchVel = 0;
  let dragging = false;
  let pointerId = null;
  let startX = 0;
  let startY = 0;
  let lastX = 0;
  let lastY = 0;
  let dark = 0;
  let raf = 0;
  let disposed = false;
  let fit = 1;
  let lastTime = performance.now();
  const look = new THREE.Vector3(0, 0.55, 0);
  const keys = [
    { p: 0.0, cx: 4.05, cy: 1.92, cz: 3.55, lx: 0.08, ly: 0.52, yaw: 0.78, pitch: 0.1 },
    { p: 0.2, cx: 0.02, cy: 7.35, cz: 0.38, lx: 0, ly: 0.02, yaw: 0.08, pitch: 0.02 },
    { p: 0.38, cx: 3.75, cy: 0.18, cz: 2.55, lx: -0.06, ly: 0.78, yaw: 0.42, pitch: 0.02 },
    { p: 0.56, cx: 1.35, cy: 6.55, cz: 2.15, lx: 0, ly: 0.28, yaw: 0.22, pitch: 0.0 },
    { p: 0.74, cx: 2.95, cy: 2.35, cz: 3.35, lx: 0, ly: 0.74, yaw: 0.4, pitch: 0.03 },
    { p: 0.94, cx: 2.65, cy: 1.05, cz: 4.65, lx: 0, ly: 0.88, yaw: 0.42, pitch: 0.02 },
  ];

  function sampleKeys(p) {
    let i = 0;
    while (i < keys.length - 2 && p > keys[i + 1].p) i += 1;
    const a = keys[i];
    const b = keys[i + 1];
    const t = smooth(a.p, b.p, p);
    const yBoost = fit > 1.15 ? 1.12 : 1;
    return {
      cx: lerp(a.cx, b.cx, t) * fit,
      cy: lerp(a.cy, b.cy, t) * yBoost,
      cz: lerp(a.cz, b.cz, t) * fit,
      lx: lerp(a.lx, b.lx, t),
      ly: lerp(a.ly, b.ly, t),
      yaw: lerp(a.yaw, b.yaw, t),
      pitch: lerp(a.pitch, b.pitch, t),
    };
  }

  function layout() {
    const w = canvas.parentElement.clientWidth || window.innerWidth;
    if (w < 640) {
      return { kind: "phone", fit: 1.28, modelScale: 0.7, blankScale: 0.74, heroX: 0.04, heroY: 0.52 };
    }
    if (w < 1100) {
      return { kind: "tablet", fit: 1.08, modelScale: 0.92, blankScale: 0.86, heroX: 0.12, heroY: 0.12 };
    }
    return { kind: "desktop", fit: 1, modelScale: 1, blankScale: 0.88, heroX: 0.42, heroY: 0 };
  }

  function resize() {
    const parent = canvas.parentElement;
    const w = parent.clientWidth;
    const h = parent.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
    fit = layout().fit;
  }

  function setProgress(p) {
    progress = clamp01(p);
  }

  function chapter() {
    if (progress < 0.12) return 0;
    if (progress < 0.32) return 1;
    if (progress < 0.48) return 2;
    if (progress < 0.66) return 3;
    if (progress < 0.82) return 4;
    return 5;
  }

  function setFlaps(openAmt) {
    const open = 1.92;
    flapFront.rotation.x = lerp(0, open, openAmt);
    flapBack.rotation.x = lerp(0, -open, openAmt);
    flapLeft.rotation.z = lerp(0, open, openAmt);
    flapRight.rotation.z = lerp(0, -open, openAmt);
  }

  function applyPose(dt) {
    const p = progress;
    const unfold = smooth(0.12, 0.2, p);
    const foldUp = smooth(0.3, 0.36, p);
    const showBlank = p >= 0.12 && p < 0.36;
    blank.visible = showBlank;
    assembled.visible = p < 0.12 || p >= 0.32;
    const viewNow = layout();
    const modelScale = viewNow.modelScale;
    blank.scale.setScalar(modelScale * viewNow.blankScale);
    blank.rotation.x = lerp(0, 0.08, unfold);
    const phoneBlank = viewNow.kind === "phone" && p >= 0.12 && p < 0.32;
    blank.rotation.y = phoneBlank ? Math.PI / 2 : 0;
    blank.userData.stamp.rotation.set(-Math.PI / 2, 0, 0);
    blank.userData.stamp.visible = !phoneBlank;

    const packed = smooth(0.46, 0.56, p);
    const sealed = smooth(0.66, 0.76, p);
    dark = smooth(0.82, 0.92, p);
    const foldedOpen = p >= 0.32 && p < 0.5 ? lerp(0.15, 1, foldUp) : 0;
    const openAmt = Math.max(foldedOpen * (1 - packed), packed * (1 - sealed));
    const packedOpen = openAmt > 0.2;
    const shippedScale = p > 0.82 ? 1.06 : 1;
    assembled.scale.setScalar((p < 0.12 ? modelScale : modelScale * (packedOpen ? 0.82 : 0.96)) * shippedScale);
    assembled.scale.y = assembled.visible && p >= 0.32 && p < 0.37 ? lerp(0.22, 1, foldUp) * assembled.scale.x : assembled.scale.x;
    setFlaps(openAmt);

    const tapeAmt = p < 0.12 ? 1 : sealed;
    tape.visible = tapeFront.visible = tapeBack.visible = tapeAmt > 0.06;
    tape.scale.z = Math.max(0.08, tapeAmt);
    tapeFront.scale.y = tapeBack.scale.y = Math.max(0.08, tapeAmt);

    cargo.visible = packed > 0.04 && sealed < 0.92;
    cavity.intensity = cargo.visible ? 1.45 : 0;
    items.forEach((item, i) => {
      const local = clamp01((packed - i * 0.06) / 0.42);
      item.position.y = lerp(1.15, item.userData.restY, local);
      item.visible = local > 0.02;
    });

    const pose = sampleKeys(p);
    if (viewNow.kind !== "desktop" && p >= 0.12 && p < 0.36) {
      if (viewNow.kind === "phone") {
        pose.cy *= 1.08;
        pose.cz *= 1.02;
        pose.ly = 1.16;
      } else {
        pose.cy *= 1.08;
        pose.cz *= 1.04;
      }
    }
    if (viewNow.kind === "phone" && p >= 0.32 && p < 0.82) {
      pose.cx *= 1.08;
      pose.cz *= 1.1;
      pose.cy += 0.18;
    }
    const lambda = reducedMotion ? 40 : 5.2;
    camera.position.x = damp(camera.position.x, pose.cx, lambda, dt);
    camera.position.y = damp(camera.position.y, pose.cy, lambda, dt);
    camera.position.z = damp(camera.position.z, pose.cz, lambda, dt);
    look.x = damp(look.x, pose.lx, lambda, dt);
    look.y = damp(look.y, pose.ly, lambda, dt);
    camera.lookAt(look);

    if (p > 0.12 && !dragging) {
      yaw = damp(yaw, pose.yaw, 4.4, dt);
      pitch = damp(pitch, pose.pitch, 4.2, dt);
    }
    dragRoot.rotation.y = yaw;
    dragRoot.rotation.x = pitch * 0.22;
    dragRoot.position.x = p < 0.12 ? viewNow.heroX : 0;
    dragRoot.position.y = p < 0.12 ? viewNow.heroY : 0;
    assembled.position.y = 0;
    blank.position.y = 0.01;

    hemi.intensity = lerp(0.95, 0.22, dark);
    key.intensity = lerp(1.55, 0.28, dark);
    rim.intensity = lerp(0.72, 0.38, dark);
    fill.intensity = lerp(0.34, 0.12, dark);
    spot.intensity = lerp(0, 5.1, dark);
    ground.material.opacity = lerp(0.22, 0.42, dark);
    renderer.toneMappingExposure = lerp(1.08, 1.14, dark);
  }

  function tick(now) {
    if (disposed) return;
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.05, ((now || performance.now()) - lastTime) / 1000 || 0.016);
    lastTime = now || performance.now();
    if (!dragging) {
      yaw += yawVel;
      pitch += pitchVel;
      yawVel *= Math.pow(0.94, dt * 60);
      pitchVel *= Math.pow(0.92, dt * 60);
      pitch = Math.max(-0.35, Math.min(0.45, pitch));
    }
    applyPose(dt);
    renderer.render(scene, camera);
  }

  function onPointerDown(e) {
    if (progress > 0.14) return;
    pointerId = e.pointerId;
    startX = lastX = e.clientX;
    startY = lastY = e.clientY;
    dragging = e.pointerType === "mouse";
    if (dragging) canvas.setPointerCapture?.(e.pointerId);
  }
  function onPointerMove(e) {
    if (pointerId !== e.pointerId) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    if (!dragging) {
      const adx = Math.abs(e.clientX - startX);
      const ady = Math.abs(e.clientY - startY);
      if (adx > 8 && adx > ady) {
        dragging = true;
        canvas.setPointerCapture?.(e.pointerId);
      } else {
        return;
      }
    }
    lastX = e.clientX;
    lastY = e.clientY;
    yaw += dx * 0.008;
    pitch += dy * 0.005;
    yawVel = dx * 0.008;
    pitchVel = dy * 0.004;
  }
  function onPointerUp() {
    dragging = false;
    pointerId = null;
  }

  canvas.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("resize", resize);

  camera.position.set(4.15, 2.05, 4.55);
  resize();
  applyPose(0.016);
  tick(performance.now());

  return {
    setProgress,
    chapter,
    resize,
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      renderer.dispose();
    },
  };
}

export function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}
