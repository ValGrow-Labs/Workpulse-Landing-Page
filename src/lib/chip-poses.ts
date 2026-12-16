/**
 * Where the WorkPulse core sits, and what state it is in, at each point of the page.
 * Sections drop zero-height markers (`<PoseMark name="hero" />`); the stage blends between the two markers
 * around the middle of the screen.
 *
 * fx, fy: position as a fraction of the half-screen (-1 left/bottom, 1 right/top).
 * s: size, relative to the screen. Angles are in radians.
 */
export type Pose = {
  fx: number;
  fy: number;
  s: number;
  rx: number;
  ry: number;
  rz: number;
  /** 0 assembled, 1 pulled apart into its five layers. */
  explode: number;
  /** 0 solid, 1 construction drawing (edges only). */
  wire: number;
  /** How far the lid's week grid has filled in. */
  week: number;
  alpha: number;
  shadow: number;
  /** Gentle float, sway and pointer lean. */
  idle: number;
  /** Dimension lines of the construction drawing. */
  dims: number;
  /** The seven rule rings. */
  rings: number;
  /** Which layer is highlighted (0-4), and how strongly the others step back. */
  focus: number;
  focusOn: number;
  /** Use the rollout tabs to show 1, 3 or 9 copies. */
  copies: number;
  /** Draw in front of the page text (for the fly-through). */
  front: number;
};

export const POSE_KEYS = [
  'fx',
  'fy',
  's',
  'rx',
  'ry',
  'rz',
  'explode',
  'wire',
  'week',
  'alpha',
  'shadow',
  'idle',
  'dims',
  'rings',
  'focus',
  'focusOn',
  'copies',
  'front',
] as const satisfies readonly (keyof Pose)[];

const BASE: Pose = {
  fx: 0,
  fy: 0,
  s: 0.8,
  rx: 0.6,
  ry: -0.6,
  rz: 0,
  explode: 0,
  wire: 0,
  week: 0,
  alpha: 1,
  shadow: 1,
  idle: 0,
  dims: 0,
  rings: 0,
  focus: 0,
  focusOn: 0,
  copies: 0,
  front: 0,
};

const P = (p: Partial<Pose>): Pose => ({ ...BASE, ...p });
const HALF_PI = Math.PI / 2;

export type Layout = 'wide' | 'narrow';

/** Landscape screens of 900 px and up get the side-by-side layouts; everything else stacks. */
export const layoutFor = (w: number, h: number): Layout => (w >= 900 && w / h >= 1.05 ? 'wide' : 'narrow');

const inside = (layout: Layout, focus: number): Pose =>
  layout === 'wide'
    ? P({ fx: 0.16, fy: 0.02, s: 0.56, rx: 0.3, ry: -0.74, rz: 0.02, explode: 1, shadow: 0, focus, focusOn: 1 })
    : P({ fx: 0, fy: 0.4, s: 0.5, rx: 0.3, ry: -0.74, explode: 1, shadow: 0, focus, focusOn: 1 });

export function poseFor(name: string, layout: Layout): Pose {
  const wide = layout === 'wide';
  switch (name) {
    case 'intro':
      // Before the opening: smaller, faded and turned, so the drawing turns into place.
      return wide
        ? P({ fx: 0, fy: 0.04, s: 0.5, rx: HALF_PI, ry: 0, rz: -0.9, wire: 1, alpha: 0, shadow: 0 })
        : P({ fx: 0, fy: 0.4, s: 0.46, rx: HALF_PI, ry: 0, rz: -0.9, wire: 1, alpha: 0, shadow: 0 });
    case 'blueprint':
      return wide
        ? P({ fx: 0, fy: 0.04, s: 0.74, rx: HALF_PI, ry: 0, wire: 1, dims: 1, shadow: 0 })
        : P({ fx: 0, fy: 0.42, s: 0.72, rx: HALF_PI, ry: 0, wire: 1, dims: 1, shadow: 0 });
    case 'hero':
      return wide
        ? P({ fx: 0, fy: 0.02, s: 0.78, rx: 0.62, ry: -0.62, rz: 0.06, idle: 1 })
        : P({ fx: 0, fy: 0.42, s: 0.74, rx: 0.62, ry: -0.62, rz: 0.06, idle: 1 });
    case 'hero-out':
      return wide
        ? P({ fx: 0, fy: 0.0, s: 0.66, rx: 1.0, ry: -0.2, rz: 0.02, idle: 0.6 })
        : P({ fx: 0, fy: 0.3, s: 0.6, rx: 1.0, ry: -0.2, idle: 0.6 });
    case 'rules-in':
      return wide
        ? P({ fx: 0, fy: -0.62, s: 0.44, rx: 1.12, ry: 0, shadow: 0.4, idle: 0.25 })
        : P({ fx: 0, fy: -0.4, s: 0.36, rx: 1.12, ry: 0, shadow: 0.4, idle: 0.25 });
    case 'rules':
      return wide
        ? P({ fx: 0, fy: -0.16, s: 0.5, rx: 1.18, ry: 0, rings: 1, shadow: 0.5, idle: 0.25 })
        : P({ fx: 0, fy: 0.12, s: 0.36, rx: 1.18, ry: 0, rings: 1, shadow: 0.5, idle: 0.25 });
    case 'rules-2':
      return wide
        ? P({ fx: 0, fy: -0.16, s: 0.5, rx: 1.18, ry: 0.9, rings: 1, shadow: 0.5, idle: 0.25 })
        : // On a phone the rule list scrolls up under the chip as the chapter leaves, so the chip leaves first.
          P({ fx: 0, fy: 1.3, s: 0.3, rx: 1.18, ry: 0.9, rings: 1, alpha: 0, shadow: 0, idle: 0.25 });
    case 'gone-right':
      return P({ fx: 1.7, fy: -0.3, s: 0.46, rx: 0.2, ry: -2.4, rz: -0.8, alpha: 0, shadow: 0 });
    case 'quiet-in':
      return P({ fx: -1.6, fy: 0.4, s: 0.5, rx: 0.15, ry: 2.8, rz: 0.9, shadow: 0, front: 1 });
    case 'quiet-mid':
      return wide
        ? P({ fx: 0.02, fy: -0.04, s: 0.58, rx: 0.48, ry: 0.35, rz: -0.32, shadow: 0, front: 1 })
        : P({ fx: 0, fy: 0.42, s: 0.52, rx: 0.48, ry: 0.35, rz: -0.32, shadow: 0, front: 1 });
    case 'quiet-out':
      return P({ fx: 1.6, fy: -0.35, s: 0.46, rx: 0.2, ry: -2.4, rz: -0.8, shadow: 0, front: 1 });
    case 'inside-0':
      return wide
        ? P({ fx: 0.18, fy: -0.04, s: 0.62, rx: 0.44, ry: -0.74, shadow: 0.6 })
        : P({ fx: 0, fy: 0.4, s: 0.6, rx: 0.44, ry: -0.74, shadow: 0.6 });
    case 'inside-1':
      return inside(layout, 0);
    case 'inside-2':
      return inside(layout, 1);
    case 'inside-3':
      return inside(layout, 2);
    case 'inside-4':
      return inside(layout, 3);
    case 'inside-5':
      return inside(layout, 4);
    case 'week-0':
      return wide
        ? P({ fx: 0.36, fy: -0.02, s: 0.8, rx: 0.98, ry: -0.3, shadow: 0.8 })
        : P({ fx: 0, fy: 0.4, s: 0.78, rx: 0.98, ry: -0.3, shadow: 0.8 });
    case 'week-1':
      return wide
        ? P({ fx: 0.36, fy: -0.02, s: 0.8, rx: 1.06, ry: -0.16, week: 1, shadow: 0.8 })
        : P({ fx: 0, fy: 0.4, s: 0.78, rx: 1.06, ry: -0.16, week: 1, shadow: 0.8 });
    case 'mark':
      return wide
        ? P({ fx: 0, fy: 0.3, s: 0.74, rx: 0.72, ry: 0.78, rz: 0.1, wire: 1, shadow: 0 })
        : P({ fx: 0, fy: 0.38, s: 0.62, rx: 0.72, ry: 0.78, rz: 0.1, wire: 1, shadow: 0 });
    case 'roles':
      return wide
        ? P({ fx: 0.55, fy: 0.02, s: 0.5, rx: 0.62, ry: 0.9, idle: 1, shadow: 0.8 })
        : P({ fx: 0, fy: -1.4, s: 0.4, alpha: 0, shadow: 0 });
    case 'rollout':
      return wide
        ? P({ fx: 0.0, fy: -0.04, s: 0.54, rx: 0.66, ry: -0.5, copies: 1, idle: 0.35 })
        : P({ fx: 0, fy: 0, s: 0.5, rx: 0.66, ry: -0.5, copies: 1, idle: 0.35 });
    case 'gone-up':
      return P({ fx: 0, fy: 1.5, s: 0.5, alpha: 0, shadow: 0 });
    case 'gone':
    default:
      return P({ fx: 0, fy: -1.5, s: 0.5, alpha: 0, shadow: 0 });
  }
}

export function lerpPose(a: Pose, b: Pose, t: number, out: Pose): Pose {
  for (const k of POSE_KEYS) out[k] = a[k] + (b[k] - a[k]) * t;
  return out;
}

export const blankPose = (): Pose => ({ ...BASE });
