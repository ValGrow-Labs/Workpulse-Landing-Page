'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { buildChip, drawWeek, GAP, type Chip } from '@/lib/chip';
import { blankPose, layoutFor, lerpPose, poseFor, POSE_KEYS, type Layout, type Pose } from '@/lib/chip-poses';
import { chipBus } from '@/lib/chip-bus';

gsap.registerPlugin(ScrollTrigger);

const DIM_LABELS = [
  { key: 'w', text: 'A check every 5 seconds' },
  { key: 'h', text: 'Pauses when you step away' },
  { key: 'r', text: 'Simple rules, in order' },
] as const;
const LAYER_LABELS = ['The app on each computer', 'Blocks of work', 'Safe upload', 'Sorting', 'Timesheet'];

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const TIER_COUNT = [1, 3, 9];
const TIER_SCALE = [1, 0.56, 0.38];
const COPY_SLOTS: [number, number][] = [
  [-2.9, 0],
  [2.9, 0],
  [-2.9, -2.9],
  [0, -2.9],
  [2.9, -2.9],
  [-2.9, 2.9],
  [0, 2.9],
  [2.9, 2.9],
];

/**
 * The fixed 3D stage behind the page. It holds the WorkPulse core and moves it from pose to pose as the
 * page scrolls (markers placed by each section), opens with the construction drawing turning into the solid
 * object, and positions the small labels that belong to the object.
 *
 * Without WebGL it does nothing: every section still reads on its own.
 */
export default function ChipStage() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const overlay = overlayRef.current;
    if (!wrap || !overlay) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setClearColor(0x000000, 0);
    const cv = renderer.domElement;
    cv.style.width = '100%';
    cv.style.height = '100%';
    cv.style.display = 'block';
    wrap.appendChild(cv);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 1.0;
    const key = new THREE.DirectionalLight('#FFF6E6', 1.6);
    key.position.set(-4, 7, 6);
    scene.add(key);
    const rim = new THREE.DirectionalLight('#FFE3A3', 1.1);
    rim.position.set(5, -3, -4);
    scene.add(rim);
    // A cool back light from above, so the dark body keeps its edges against the dark chapters.
    const back = new THREE.DirectionalLight('#CFE0FF', 1.4);
    back.position.set(0, 6, -8);
    scene.add(back);

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 0, 12);
    const visH = 2 * 12 * Math.tan(THREE.MathUtils.degToRad(15));
    let visW = visH;
    let W = 0;
    let H = 0;
    let layout: Layout = 'wide';

    /* ---------- scroll anchors ---------- */
    type Anchor = { name: string; y: number };
    let anchors: Anchor[] = [];
    let cache = new Map<string, Pose>();
    const pose = (name: string) => {
      let p = cache.get(name);
      if (!p) {
        p = poseFor(name, layout);
        cache.set(name, p);
      }
      return p;
    };
    const measure = () => {
      const sy = window.scrollY;
      const vh = window.innerHeight;
      anchors = Array.from(document.querySelectorAll<HTMLElement>('[data-pose]'))
        .filter((el) => !el.dataset.poseOnly || el.dataset.poseOnly === layout)
        .map((el) => ({ name: el.dataset.pose || 'gone', y: el.getBoundingClientRect().top + sy - vh * 0.5 }))
        .sort((a, b) => a.y - b.y);
    };

    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
      visW = visH * camera.aspect;
      layout = layoutFor(W, H);
      cache = new Map();
      measure();
    };
    resize();

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 120);
    };
    window.addEventListener('resize', onResize);
    ScrollTrigger.addEventListener('refresh', measure);
    let roTimer = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(roTimer);
      roTimer = window.setTimeout(measure, 150);
    });
    ro.observe(document.body);
    const settle = [400, 1500, 3500].map((ms) => window.setTimeout(measure, ms));

    /* ---------- pointer ---------- */
    const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      ptr.tx = (e.clientX / W) * 2 - 1;
      ptr.ty = (e.clientY / H) * 2 - 1;
    };
    if (!reduce) window.addEventListener('pointermove', onPointer, { passive: true });

    /* ---------- labels ---------- */
    const dimEls = DIM_LABELS.map((d) => overlay.querySelector<HTMLElement>(`[data-label="dim-${d.key}"]`)!);
    const layerEls = LAYER_LABELS.map((_, i) => overlay.querySelector<HTMLElement>(`[data-label="layer-${i}"]`)!);
    const leadEls = layerEls.map((el) => el.querySelector<HTMLElement>('[data-lead]')!);
    const v = new THREE.Vector3();
    const toScreen = (obj: THREE.Object3D, local: THREE.Vector3) => {
      v.copy(local);
      obj.localToWorld(v);
      v.project(camera);
      return [(v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * H] as const;
    };

    /* ---------- state ---------- */
    let chip: Chip | null = null;
    let t0 = 0;
    let introP = 1;
    let time = 0;
    let last = performance.now();
    let lastVisible = true;
    let weekDrawn = -1;
    let tierS = 1;
    let activeLayer = -1;
    const sp = blankPose();
    const P = blankPose();
    const bp = blankPose();

    const scrollPose = (y: number): Pose => {
      if (!anchors.length) return lerpPose(pose('hero'), pose('hero'), 0, sp);
      if (y <= anchors[0].y) return lerpPose(pose(anchors[0].name), pose(anchors[0].name), 0, sp);
      for (let i = 0; i < anchors.length - 1; i++) {
        const a = anchors[i];
        const b = anchors[i + 1];
        if (y < b.y) {
          let t = (y - a.y) / Math.max(1, b.y - a.y);
          t = reduce ? (t < 0.5 ? 0 : 1) : ease(clamp(t));
          return lerpPose(pose(a.name), pose(b.name), t, sp);
        }
      }
      const z = anchors[anchors.length - 1].name;
      return lerpPose(pose(z), pose(z), 0, sp);
    };

    const setMat = (m: THREE.Material, o: number) => {
      m.opacity = o;
      m.transparent = o < 0.995;
      m.depthWrite = o > 0.5;
      m.visible = o > 0.003;
    };

    const apply = (dt: number) => {
      if (!chip) return;
      const c = chip;
      ptr.x += (ptr.tx - ptr.x) * Math.min(1, dt * 3);
      ptr.y += (ptr.ty - ptr.y) * Math.min(1, dt * 3);
      const idle = reduce ? 0 : P.idle;

      // Rollout copies.
      const tier = chipBus.tier;
      const n = P.copies > 0.5 ? TIER_COUNT[tier] : 1;
      const targetS = P.copies > 0.5 ? TIER_SCALE[tier] : 1;
      tierS += (targetS - tierS) * Math.min(1, dt * (reduce ? 60 : 4));
      c.copies.forEach((cp, i) => {
        const want = i < n - 1 ? 1 : 0;
        const slot = n === 3 ? (i < 2 ? COPY_SLOTS[i] : [0, 0]) : COPY_SLOTS[i];
        cp.position.set(slot[0], -0.16, slot[1]);
        const k = reduce ? 1 : Math.min(1, dt * (5 - i * 0.35));
        const sc = cp.scale.x + (want - cp.scale.x) * k;
        cp.scale.setScalar(Math.max(0.001, sc));
        cp.visible = sc > 0.01;
      });

      const unit = (layout === 'wide' ? Math.min(visW, visH * 1.3) : Math.min(visW * 1.9, visH * 1.3)) / 6;
      c.root.position.set((P.fx * visW) / 2, (P.fy * visH) / 2 + Math.sin(time * 0.9) * 0.05 * idle, 0);
      c.root.rotation.set(
        P.rx + ptr.y * 0.1 * idle,
        P.ry + Math.sin(time * 0.35) * 0.16 * idle + ptr.x * 0.2 * idle,
        P.rz
      );
      c.root.scale.setScalar(Math.max(0.0001, P.s * unit * (1 + (tierS - 1) * clamp(P.copies))));

      // Pull the layers apart, keeping the stack centred.
      c.body.group.position.y = -0.16 - P.explode * GAP * 2;
      c.body.layers.forEach((L, i) => {
        L.group.position.y = L.baseY + P.explode * GAP * i;
        const focusW = 1 + (Math.max(0.1, 1 - Math.abs(i - P.focus)) - 1) * P.focusOn;
        const solid = P.alpha * (1 - P.wire) * focusW;
        L.solids.forEach((m) => setMat(m, solid));
        // The gold beat on the lid steps aside while the week grid is shown.
        if (i === 4) setMat(c.body.tubeMat, solid * (1 - clamp(P.week * 4)));
        const ghost = P.focusOn * (1 - focusW) * 0.75;
        const glassEdge = i === 2 ? 0.5 * (1 - P.wire) : 0;
        L.edges.opacity = P.alpha * Math.max(P.wire * 0.62, ghost, glassEdge);
        L.edges.visible = L.edges.opacity > 0.003;
      });

      // The week grid on the lid.
      const weekMat = c.body.week.material as THREE.MeshBasicMaterial;
      weekMat.opacity = P.alpha * (1 - P.wire) * clamp(P.week * 5);
      weekMat.visible = weekMat.opacity > 0.003;
      chipBus.week = P.week;
      if (Math.abs(P.week - weekDrawn) > 0.004) {
        drawWeek(c.weekCanvas, P.week);
        c.weekTex.needsUpdate = true;
        weekDrawn = P.week;
      }

      // Construction drawing and rule rings.
      const dimO = P.alpha * P.dims;
      c.dimMats.forEach((m) => {
        m.opacity = dimO * 0.95;
        m.visible = dimO > 0.003;
      });
      c.ringMats.forEach((m, i) => {
        m.opacity = P.alpha * P.rings * (0.8 - i * 0.06);
        m.visible = m.opacity > 0.003;
      });
      if (!reduce) c.rings.children.forEach((r, i) => (r.rotation.y += dt * (0.1 + i * 0.035) * (i % 2 ? -1 : 1)));

      const sh = c.shadow.material as THREE.MeshBasicMaterial;
      sh.opacity = P.alpha * P.shadow * (1 - P.explode) * (1 - P.wire);
      sh.visible = sh.opacity > 0.003;
      c.shadow.scale.setScalar(n === 1 ? 1 : n === 3 ? 2.2 : 2.6);

      wrap.style.zIndex = P.front > 0.5 ? '20' : '0';

      // Labels.
      c.root.updateMatrixWorld(true);
      DIM_LABELS.forEach((d, i) => {
        const el = dimEls[i];
        const o = dimO * smooth(0.25, 0.7, P.dims);
        if (o < 0.02) {
          el.style.opacity = '0';
          return;
        }
        const [x, y] = toScreen(c.root, c.dimPoints[d.key]);
        el.style.opacity = String(o);
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      });
      const showLayers = layout === 'wide' && P.explode > 0.4 && P.alpha > 0.05;
      const nowActive = P.focusOn > 0.5 ? Math.round(P.focus) : -1;
      if (!showLayers) layerEls.forEach((el) => (el.style.opacity = '0'));
      else {
        // Each leader starts at its layer's right-hand corner; the names line up in one column past the widest layer.
        const pts = c.body.layers.map((L) => toScreen(L.group, L.labelPoint));
        const col = Math.max(...pts.map(([x]) => x)) + 36;
        c.body.layers.forEach((_, i) => {
          const el = layerEls[i];
          const [x, y] = pts[i];
          const focusW = Math.max(0, 1 - Math.abs(i - P.focus));
          el.style.opacity = String(smooth(0.4, 0.95, P.explode) * (0.35 + 0.65 * focusW));
          el.style.transform = `translate3d(${(x + 6).toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
          leadEls[i].style.width = `${Math.max(24, col - x - 6).toFixed(0)}px`;
        });
      }
      if (nowActive !== activeLayer) {
        activeLayer = nowActive;
        layerEls.forEach((el, i) => el.toggleAttribute('data-active', i === nowActive));
      }
    };

    const tick = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += dt;
      if (!chip) return;

      scrollPose(window.scrollY);
      if (introP < 1) {
        // The opening: the construction drawing turns in and settles into place, then its dimensions appear.
        introP = clamp((now - t0) / 2200);
        lerpPose(pose('intro'), pose('intro'), 0, bp);
        lerpPose(bp, sp, ease(smooth(0, 0.8, introP)), P);
        P.dims = sp.dims * smooth(0.55, 1, introP);
        P.idle = sp.idle * smooth(0.8, 1, introP);
      } else {
        for (const k of POSE_KEYS) P[k] = sp[k];
      }

      const visible = P.alpha > 0.004;
      if (!visible) {
        if (lastVisible) {
          apply(dt);
          renderer.clear();
          lastVisible = false;
        }
        return;
      }
      lastVisible = true;
      apply(dt);
      renderer.render(scene, camera);
    };

    let disposed = false;
    const fontReady = document.fonts?.ready ?? Promise.resolve();
    fontReady.then(() => {
      if (disposed) return;
      const font = getComputedStyle(document.body).fontFamily || 'system-ui, sans-serif';
      chip = buildChip(font);
      scene.add(chip.root);
      measure();
      t0 = performance.now();
      introP = reduce || window.scrollY > 60 ? 1 : 0;
      document.documentElement.dataset.chip = 'ready';
    });

    gsap.ticker.add(tick);

    return () => {
      disposed = true;
      gsap.ticker.remove(tick);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointer);
      ScrollTrigger.removeEventListener('refresh', measure);
      ro.disconnect();
      settle.forEach((t) => window.clearTimeout(t));
      window.clearTimeout(resizeTimer);
      window.clearTimeout(roTimer);
      chip?.dispose();
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      cv.remove();
    };
  }, []);

  return (
    <>
      <div ref={wrapRef} aria-hidden="true" className="pointer-events-none fixed inset-0" style={{ zIndex: 0 }} />
      <div ref={overlayRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
        {DIM_LABELS.map((d) => (
          <div key={d.key} data-label={`dim-${d.key}`} className="absolute left-0 top-0 opacity-0">
            <span className="block -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-md bg-paper/90 px-2 py-1 font-mono text-[0.72rem] text-gold-ink shadow-[0_0_0_1px_rgba(207,148,36,0.4)]">
              {d.text}
            </span>
          </div>
        ))}
        {LAYER_LABELS.map((t, i) => (
          <div key={t} data-label={`layer-${i}`} className="group/l absolute left-0 top-0 opacity-0">
            <span className="flex -translate-y-1/2 items-center gap-3">
              <span data-lead className="h-px w-14 bg-ink/30 group-data-[active]/l:bg-gold-deep" />
              <span className="whitespace-nowrap font-mono text-[0.8rem] text-ink group-data-[active]/l:font-semibold group-data-[active]/l:text-gold-ink">
                {t}
              </span>
            </span>
          </div>
        ))}
      </div>
    </>
  );
}
