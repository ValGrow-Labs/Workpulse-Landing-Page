import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/**
 * The WorkPulse core: the page's one 3D object. It is built from five stacked layers, one per part of the
 * real system (desktop app, sessions, secure sync, matching rules, timesheet), so the same object can be drawn
 * as a construction drawing, shown assembled, and pulled apart to explain how WorkPulse works.
 *
 * Units: the chip is 2.4 wide. Y is up; the lid faces +Y.
 */

export const CHIP_W = 2.4;
/** Space between layers when the chip is pulled apart. */
export const GAP = 0.8;

export const PALETTE = {
  ink: '#F4EEE2', // edges and drawing lines: cream, for the dark chapters
  graphite: '#34302B',
  graphite2: '#3D3832',
  gold: '#E2B64E',
  goldDeep: '#E8BE5A',
  metal: '#D4D0C8',
};

export type ChipLayer = {
  group: THREE.Group;
  baseY: number;
  /** Materials that fade with wireframe, focus and overall opacity, with their full opacity. */
  solids: THREE.Material[];
  edges: THREE.LineBasicMaterial;
  /** Where the layer's label leader starts, in the layer's own space. */
  labelPoint: THREE.Vector3;
};

export type Body = { group: THREE.Group; layers: ChipLayer[]; week: THREE.Mesh; tubeMat: THREE.Material };

export type Chip = {
  root: THREE.Group;
  body: Body;
  /** Extra copies for the rollout view (1, 3 or 9 PCs). */
  copies: THREE.Group[];
  dims: THREE.Group;
  dimMats: (THREE.LineBasicMaterial | THREE.MeshBasicMaterial)[];
  dimPoints: { w: THREE.Vector3; h: THREE.Vector3; r: THREE.Vector3 };
  rings: THREE.Group;
  ringMats: THREE.LineDashedMaterial[];
  shadow: THREE.Mesh;
  weekCanvas: HTMLCanvasElement;
  weekTex: THREE.CanvasTexture;
  dispose: () => void;
};

/* ------------------------------------------------------------------ textures */

function canvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  return [c, c.getContext('2d')!];
}

function mulberry(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function rr(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

function tex(c: HTMLCanvasElement, anisotropy = 4) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = anisotropy;
  return t;
}

/** Brushed metal lid with engraved marks. The gold trace itself is real geometry on top. */
function lidTexture(font: string) {
  const [c, g] = canvas(1024);
  const rnd = mulberry(7);
  g.fillStyle = '#D2CEC6';
  g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y++) {
    const v = 196 + Math.floor(rnd() * 26);
    g.fillStyle = `rgba(${v},${v - 3},${v - 9},0.55)`;
    g.fillRect(0, y, 1024, 1);
  }
  // Engraved inset border.
  g.strokeStyle = 'rgba(70,64,54,0.35)';
  g.lineWidth = 3;
  rr(g, 56, 56, 912, 912, 64);
  g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.5)';
  g.lineWidth = 1.5;
  rr(g, 59, 59, 912, 912, 64);
  g.stroke();
  // Pin-1 marker.
  g.fillStyle = 'rgba(70,64,54,0.4)';
  g.beginPath();
  g.arc(130, 130, 16, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = 'rgba(62,57,49,0.72)';
  g.font = `600 30px ${font}`;
  g.fillText('VALGROW LABS', 170, 141);
  g.font = `700 76px ${font}`;
  g.fillText('WorkPulse', 112, 900);
  g.font = `500 30px ${font}`;
  g.textAlign = 'right';
  g.fillText('EVERY 5 SECONDS', 912, 896);
  return tex(c, 8);
}

/** Sessions: runs of the same window, stored on the PC. Gold squares are sessions, grey are gaps. */
function sessionsTexture() {
  const [c, g] = canvas(512);
  const rnd = mulberry(3);
  g.fillStyle = PALETTE.graphite2;
  g.fillRect(0, 0, 512, 512);
  const n = 18;
  const step = 512 / n;
  let run = 0;
  let on = false;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (run <= 0) {
        on = rnd() > 0.35;
        run = 2 + Math.floor(rnd() * 6);
      }
      run--;
      g.fillStyle = on ? `rgba(226,182,78,${0.55 + rnd() * 0.45})` : 'rgba(255,255,255,0.07)';
      rr(g, x * step + 5, y * step + 5, step - 10, step - 10, 4);
      g.fill();
    }
  }
  return tex(c);
}

/** Matching rules: seven traces, checked in order. */
function rulesTexture(font: string) {
  const [c, g] = canvas(512);
  g.fillStyle = PALETTE.graphite;
  g.fillRect(0, 0, 512, 512);
  const lens = [360, 300, 380, 250, 330, 280, 220];
  g.font = `600 20px ${font}`;
  for (let i = 0; i < 7; i++) {
    const y = 76 + i * 56;
    g.fillStyle = 'rgba(226,182,78,0.85)';
    g.fillText(`${i + 1}`, 40, y + 7);
    g.strokeStyle = 'rgba(226,182,78,0.8)';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(92, y);
    g.lineTo(92 + lens[i], y);
    g.stroke();
    g.fillStyle = PALETTE.gold;
    g.beginPath();
    g.arc(92 + lens[i], y, 8, 0, Math.PI * 2);
    g.fill();
  }
  return tex(c);
}

/** Radial shadow under the chip: warm, soft, never black. */
function shadowTexture() {
  const [c, g] = canvas(256);
  const grd = g.createRadialGradient(128, 128, 10, 128, 128, 126);
  // On the dark chapters the "shadow" is a pool of warm light under the object.
  grd.addColorStop(0, 'rgba(226,182,78,0.34)');
  grd.addColorStop(0.45, 'rgba(226,182,78,0.12)');
  grd.addColorStop(1, 'rgba(226,182,78,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Hours per project per day, Monday to Sunday (made-up example week). */
const WEEK_HOURS = [
  [3.5, 4.0, 2.5, 5.0, 3.0, 0, 0],
  [2.0, 1.5, 3.0, 1.0, 2.5, 0, 0],
  [1.5, 1.0, 1.5, 1.0, 1.5, 0.5, 0],
  [0.75, 1.0, 0.5, 0.75, 0.5, 0, 0],
];

/** The lid's week grid. Cells fill day by day as `p` goes from 0 to 1. */
let weekFont = 'sans-serif';
const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export function drawWeek(c: HTMLCanvasElement, p: number) {
  const g = c.getContext('2d')!;
  g.clearRect(0, 0, c.width, c.height);
  g.fillStyle = '#F1F0EC';
  rr(g, 18, 18, c.width - 36, c.height - 36, 34);
  g.fill();
  g.strokeStyle = 'rgba(207,148,36,0.55)';
  g.lineWidth = 3;
  g.stroke();
  const pad = 70;
  const cols = 7;
  const rows = 4;
  const gap = 12;
  const cw = (c.width - pad * 2 - gap * (cols - 1)) / cols;
  const top = pad + 38;
  const ch = (c.height - top - pad - gap * (rows - 1)) / rows;
  g.font = `600 26px ${weekFont}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = 'rgba(24,24,27,0.55)';
  DAYS.forEach((d, col) => g.fillText(d, pad + col * (cw + gap) + cw / 2, pad + 6));
  for (let col = 0; col < cols; col++) {
    for (let row = 0; row < rows; row++) {
      const x = pad + col * (cw + gap);
      const y = top + row * (ch + gap);
      g.fillStyle = 'rgba(24,24,27,0.12)';
      rr(g, x, y, cw, ch, 10);
      g.fill();
      const h = WEEK_HOURS[row][col];
      const start = (col + row * 0.18) / (cols + 0.6);
      const k = Math.min(1, Math.max(0, (p - start) * 6));
      if (h > 0 && k > 0) {
        const fillH = ch * Math.min(1, h / 5) * k;
        g.fillStyle = row === 3 ? 'rgba(24,24,27,0.55)' : `rgba(207,148,36,${0.55 + 0.45 * Math.min(1, h / 5)})`;
        rr(g, x, y + ch - fillH, cw, fillH, 10);
        g.fill();
      }
    }
  }
}

export const WEEK_TOTALS = WEEK_HOURS.map((r) => r.reduce((a, b) => a + b, 0));

/* ------------------------------------------------------------------ build */

/** A plate's outline: its rounded top and bottom edges and four short corner lines. */
function outlineGeo(w: number, h: number, r: number) {
  const ring: [number, number][] = [];
  const c = w / 2 - r;
  const corners: [number, number, number][] = [
    [c, c, 0],
    [-c, c, Math.PI / 2],
    [-c, -c, Math.PI],
    [c, -c, Math.PI * 1.5],
  ];
  for (const [cx, cz, a0] of corners) {
    for (let i = 0; i <= 6; i++) {
      const a = a0 + (i / 6) * (Math.PI / 2);
      ring.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]);
    }
  }
  const pts: number[] = [];
  for (const y of [h / 2, -h / 2]) {
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i];
      const b = ring[(i + 1) % ring.length];
      pts.push(a[0], y, a[1], b[0], y, b[1]);
    }
  }
  for (const [cx, cz, a0] of corners) {
    const a = a0 + Math.PI / 4;
    const x = cx + Math.cos(a) * r;
    const z = cz + Math.sin(a) * r;
    pts.push(x, h / 2, z, x, -h / 2, z);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  return g;
}

function pulseTube(mat: THREE.Material, size: number, y: number) {
  // The WorkPulse beat, from the logo (32 x 32 box), laid flat on the lid.
  const pts: [number, number][] = [
    [4, 17.5],
    [11, 17.5],
    [13.2, 11],
    [16.8, 23],
    [19.4, 14.5],
    [21, 17.5],
    [28, 17.5],
  ];
  const path = new THREE.CurvePath<THREE.Vector3>();
  const v = pts.map(([px, py]) => new THREE.Vector3(((px - 16) / 32) * size, y, ((py - 16) / 32) * size));
  for (let i = 0; i < v.length - 1; i++) path.add(new THREE.LineCurve3(v[i], v[i + 1]));
  const geo = new THREE.TubeGeometry(path as unknown as THREE.Curve<THREE.Vector3>, 240, 0.034, 10, false);
  return new THREE.Mesh(geo, mat);
}

function buildBody(env: { font: string }, shared: Shared): Body {
  const group = new THREE.Group();
  const layers: ChipLayer[] = [];
  const edgeMat = () => new THREE.LineBasicMaterial({ color: PALETTE.ink, transparent: true, opacity: 0 });

  /** One plate: [width, height, corner radius, corner segments]. The label starts at its right-hand corner. */
  const add = (box: [number, number, number, number], mat: THREE.Material, y: number, extra: THREE.Object3D[] = [], extraMats: THREE.Material[] = []) => {
    const [w, h, r, seg] = box;
    const g = new THREE.Group();
    g.position.y = y;
    g.add(new THREE.Mesh(new RoundedBoxGeometry(w, h, w, seg, r), mat));
    const em = edgeMat();
    g.add(new THREE.LineSegments(outlineGeo(w, h, r), em));
    extra.forEach((o) => g.add(o));
    group.add(g);
    layers.push({ group: g, baseY: y, solids: [mat, ...extraMats], edges: em, labelPoint: new THREE.Vector3(w / 2, 0, -w / 2) });
    return { g, em };
  };

  // 0. Desktop app: the package that touches the PC, with gold contacts on every side.
  const pinMat = shared.gold.clone();
  const pinGeo = new THREE.BoxGeometry(0.075, 0.03, 0.24);
  const pins = new THREE.InstancedMesh(pinGeo, pinMat, 40);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const s = new THREE.Vector3(1, 1, 1);
  let k = 0;
  for (let side = 0; side < 4; side++) {
    for (let i = 0; i < 10; i++) {
      const t = -0.9 + (i / 9) * 1.8;
      const out = 1.2 + 0.07;
      const pos =
        side === 0
          ? new THREE.Vector3(t, -0.02, out)
          : side === 1
            ? new THREE.Vector3(t, -0.02, -out)
            : side === 2
              ? new THREE.Vector3(out, -0.02, t)
              : new THREE.Vector3(-out, -0.02, t);
      q.setFromEuler(new THREE.Euler(0, side >= 2 ? Math.PI / 2 : 0, 0));
      m.compose(pos, q, s);
      pins.setMatrixAt(k++, m);
    }
  }
  const base = new THREE.MeshPhysicalMaterial({
    color: PALETTE.graphite,
    roughness: 0.42,
    metalness: 0.15,
    clearcoat: 0.9,
    clearcoatRoughness: 0.22,
  });
  const baseLayer = add([CHIP_W, 0.16, 0.13, 4], base, 0, [pins], [pinMat]);
  // The contacts in outline too, for the construction drawing.
  const pinEdges = new THREE.EdgesGeometry(pinGeo);
  const pinPts: number[] = [];
  const pv = new THREE.Vector3();
  const pm = new THREE.Matrix4();
  for (let i = 0; i < 40; i++) {
    pins.getMatrixAt(i, pm);
    const a = pinEdges.attributes.position;
    for (let j = 0; j < a.count; j++) {
      pv.fromBufferAttribute(a, j).applyMatrix4(pm);
      pinPts.push(pv.x, pv.y, pv.z);
    }
  }
  const pinLines = new THREE.BufferGeometry();
  pinLines.setAttribute('position', new THREE.Float32BufferAttribute(pinPts, 3));
  baseLayer.g.add(new THREE.LineSegments(pinLines, baseLayer.em));

  // 1. Sessions: runs of the same window, kept on the PC first.
  const sessions = new THREE.MeshPhysicalMaterial({ map: shared.sessionsTex, roughness: 0.5, metalness: 0.2, clearcoat: 0.6 });
  add([2.1, 0.06, 0.05, 3], sessions, 0.11);

  // 2. Secure sync: a glass plate.
  const glass = new THREE.MeshPhysicalMaterial({
    color: '#F3DC9E',
    roughness: 0.22,
    metalness: 0,
    transmission: 0.55,
    thickness: 0.35,
    ior: 1.45,
    clearcoat: 1,
  });
  const glassLayer = add([1.95, 0.08, 0.06, 3], glass, 0.18);
  glassLayer.em.color.set(PALETTE.goldDeep);

  // 3. Matching rules: seven gold traces.
  const rules = new THREE.MeshPhysicalMaterial({ map: shared.rulesTex, roughness: 0.45, metalness: 0.25, clearcoat: 0.7 });
  add([1.8, 0.05, 0.04, 3], rules, 0.245);

  // 4. Timesheet: the brushed lid with the gold beat, and the week grid that fills in.
  const lid = new THREE.MeshPhysicalMaterial({ map: shared.lidTex, color: '#FFFFFF', metalness: 0.85, roughness: 0.34, clearcoat: 0.4 });
  const tubeMat = shared.gold.clone();
  tubeMat.transparent = true;
  const tube = pulseTube(tubeMat, 1.5, 0.062);
  const weekMat = new THREE.MeshBasicMaterial({ map: shared.weekTex, transparent: true, opacity: 0, depthWrite: false });
  const week = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 1.56), weekMat);
  week.rotation.x = -Math.PI / 2;
  week.position.y = 0.052;
  week.renderOrder = 2;
  add([1.7, 0.1, 0.08, 4], lid, 0.32, [tube, week], [tubeMat]);

  // Centre the assembled stack on the origin.
  group.position.y = -0.16;
  return { group, layers, week, tubeMat };
}

type Shared = {
  gold: THREE.MeshPhysicalMaterial;
  lidTex: THREE.Texture;
  sessionsTex: THREE.Texture;
  rulesTex: THREE.Texture;
  weekTex: THREE.CanvasTexture;
};

export function buildChip(font: string): Chip {
  weekFont = font;
  const [weekCanvas] = canvas(512);
  drawWeek(weekCanvas, 0);
  const weekTex = tex(weekCanvas);
  const shared: Shared = {
    gold: new THREE.MeshPhysicalMaterial({ color: PALETTE.gold, metalness: 1, roughness: 0.24, clearcoat: 0.3 }),
    lidTex: lidTexture(font),
    sessionsTex: sessionsTexture(),
    rulesTex: rulesTexture(font),
    weekTex,
  };

  const root = new THREE.Group();
  const body = buildBody({ font }, shared);
  root.add(body.group);

  // Copies for the rollout view share geometry and materials with the main body (they never pull apart).
  const copies: THREE.Group[] = [];
  for (let i = 0; i < 8; i++) {
    const c = body.group.clone(true);
    c.traverse((o) => {
      if ((o as THREE.Mesh).isMesh && (o as THREE.Mesh).geometry instanceof THREE.PlaneGeometry) o.visible = false;
    });
    c.visible = false;
    c.scale.setScalar(0.001);
    root.add(c);
    copies.push(c);
  }

  /* Construction drawing: dimension lines, extension lines, a dashed circle with handles. */
  const dims = new THREE.Group();
  const dimMats: (THREE.LineBasicMaterial | THREE.MeshBasicMaterial)[] = [];
  const lineMat = new THREE.LineBasicMaterial({ color: PALETTE.goldDeep, transparent: true, opacity: 0, depthTest: false });
  dimMats.push(lineMat);
  const yTop = 0.22;
  const seg = (pts: number[][]) => {
    const g = new THREE.BufferGeometry().setFromPoints(pts.map((p) => new THREE.Vector3(p[0], yTop, p[1])));
    const l = new THREE.LineSegments(g, lineMat);
    l.renderOrder = 5;
    dims.add(l);
  };
  const h = CHIP_W / 2;
  // Width, above the chip (in plan view).
  seg([
    [-h, -h - 0.08], [-h, -h - 0.62],
    [h, -h - 0.08], [h, -h - 0.62],
    [-h, -h - 0.48], [h, -h - 0.48],
    [-h - 0.06, -h - 0.42], [-h + 0.06, -h - 0.54],
    [h - 0.06, -h - 0.42], [h + 0.06, -h - 0.54],
  ]);
  // Depth, to the right.
  seg([
    [h + 0.08, -h], [h + 0.62, -h],
    [h + 0.08, h], [h + 0.62, h],
    [h + 0.48, -h], [h + 0.48, h],
    [h + 0.42, -h - 0.06], [h + 0.54, -h + 0.06],
    [h + 0.42, h - 0.06], [h + 0.54, h + 0.06],
  ]);
  // Centre lines.
  seg([
    [-h - 0.3, 0], [h + 0.3, 0],
    [0, -h - 0.3], [0, h + 0.3],
  ]);
  const dashMat = new THREE.LineDashedMaterial({ color: PALETTE.goldDeep, dashSize: 0.07, gapSize: 0.05, transparent: true, opacity: 0, depthTest: false });
  dimMats.push(dashMat);
  const circle = (r: number) => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 160; i++) {
      const a = (i / 160) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * r, yTop, Math.sin(a) * r));
    }
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), dashMat);
    l.computeLineDistances();
    l.renderOrder = 5;
    dims.add(l);
  };
  circle(1.86);
  circle(0.62);
  const handleMat = new THREE.MeshBasicMaterial({ color: PALETTE.goldDeep, transparent: true, opacity: 0, depthTest: false, side: THREE.DoubleSide });
  dimMats.push(handleMat);
  const handleGeo = new THREE.PlaneGeometry(0.1, 0.1);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const hm = new THREE.Mesh(handleGeo, handleMat);
    hm.rotation.x = -Math.PI / 2;
    hm.position.set(Math.cos(a) * 1.86, yTop, Math.sin(a) * 1.86);
    hm.renderOrder = 6;
    dims.add(hm);
  }
  root.add(dims);
  const dimPoints = {
    w: new THREE.Vector3(0, yTop, -h - 0.48),
    h: new THREE.Vector3(h + 0.48, yTop, 0.35),
    r: new THREE.Vector3(Math.cos(Math.PI * 0.25) * 1.86, yTop, Math.sin(Math.PI * 0.25) * 1.86),
  };

  /* Seven rule rings, checked from the outside in. */
  const rings = new THREE.Group();
  const ringMats: THREE.LineDashedMaterial[] = [];
  for (let i = 0; i < 7; i++) {
    const r = 1.62 + i * 0.17;
    const mat = new THREE.LineDashedMaterial({
      color: i % 2 ? PALETTE.ink : PALETTE.goldDeep,
      dashSize: 0.05 + (i % 3) * 0.05,
      gapSize: 0.04 + (i % 2) * 0.06,
      transparent: true,
      opacity: 0,
      depthTest: false,
    });
    ringMats.push(mat);
    const pts: THREE.Vector3[] = [];
    for (let j = 0; j <= 200; j++) {
      const a = (j / 200) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * r, 0.05, Math.sin(a) * r));
    }
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat);
    l.computeLineDistances();
    l.renderOrder = 4;
    rings.add(l);
  }
  root.add(rings);

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(5.2, 5.2),
    new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, opacity: 0, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.42;
  shadow.renderOrder = -1;
  root.add(shadow);

  const dispose = () => {
    root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
      const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
      else mat?.dispose();
    });
    [shared.lidTex, shared.sessionsTex, shared.rulesTex, shared.weekTex].forEach((t) => t.dispose());
  };

  return { root, body, copies, dims, dimMats, dimPoints, rings, ringMats, shadow, weekCanvas, weekTex, dispose };
}
