/**
 * A tiny shared state between the 3D stage and the page sections, read and written outside React's render
 * cycle (no re-renders on every frame).
 */
export const chipBus = {
  /** How far the lid's week grid has filled (0-1), written by the stage. */
  week: 0,
  /** Rollout tab: 0 pilot (1 PC), 1 one office (3), 2 every branch (9). Written by the rollout section. */
  tier: 0 as 0 | 1 | 2,
};
