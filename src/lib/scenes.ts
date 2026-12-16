/**
 * The light of each chapter. The backdrop eases from one look to the next as a chapter reaches the middle of
 * the screen (see SceneBackdrop and SceneMark). `tone` tells the fixed chrome which ink to use.
 */
export type Look = {
  /** The stage colour. */
  base: string;
  /** A large glow from the lower left, and a smaller one from the upper right. */
  glowA: string;
  glowB: string;
  /** Blueprint grid lines (0 to 1). */
  grid: number;
  /** The moving edge light around the whole screen (0 to 1). */
  aura: number;
  tone: 'dark' | 'light';
};

export const LOOKS = {
  blueprint: { base: '#0F2A55', glowA: 'rgba(120,170,255,0.26)', glowB: 'rgba(226,182,78,0.12)', grid: 1, aura: 0, tone: 'dark' },
  ember: { base: '#5A1E0E', glowA: 'rgba(240,170,80,0.40)', glowB: 'rgba(255,110,50,0.24)', grid: 0, aura: 0, tone: 'dark' },
  aura: { base: '#2B1254', glowA: 'rgba(226,182,78,0.30)', glowB: 'rgba(236,72,153,0.22)', grid: 0, aura: 1, tone: 'dark' },
  capture: { base: '#0C3A2D', glowA: 'rgba(226,182,78,0.24)', glowB: 'rgba(90,210,150,0.20)', grid: 0, aura: 0, tone: 'dark' },
  thermal: { base: '#22105A', glowA: 'rgba(236,72,153,0.34)', glowB: 'rgba(249,115,22,0.30)', grid: 0, aura: 0, tone: 'dark' },
  cobalt: { base: '#123274', glowA: 'rgba(110,160,255,0.36)', glowB: 'rgba(226,182,78,0.14)', grid: 0.35, aura: 0, tone: 'dark' },
  steel: { base: '#0E3A44', glowA: 'rgba(120,220,230,0.18)', glowB: 'rgba(226,182,78,0.10)', grid: 0, aura: 0, tone: 'dark' },
  night: { base: '#3D1028', glowA: 'rgba(226,182,78,0.20)', glowB: 'rgba(236,72,153,0.14)', grid: 0, aura: 0, tone: 'dark' },
  cream: { base: '#F3ECDC', glowA: 'rgba(226,182,78,0.30)', glowB: 'rgba(255,255,255,0.5)', grid: 0, aura: 0, tone: 'light' },
  gold: { base: '#E2B64E', glowA: 'rgba(255,236,190,0.55)', glowB: 'rgba(180,68,30,0.22)', grid: 0, aura: 0, tone: 'light' },
} as const satisfies Record<string, Look>;

export type LookName = keyof typeof LOOKS;
