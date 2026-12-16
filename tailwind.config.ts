import type { Config } from 'tailwindcss';

// WorkPulse by ValGrow Labs, cinematic. Each chapter of the page has its own colour (see SceneBackdrop and
// src/lib/scenes.ts): navy blueprint, rust, violet, emerald, a thermal purple, cobalt, teal, wine, cream and gold.
// There is no black: text tokens are for the coloured chapters, and the light ones use the navy `night` for text.
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#0F2A55', // navy: the stage before the first chapter paints
        mist: 'rgb(255 255 255 / 0.08)', // a light tint over the chapter colour (no opacity modifiers)
        line: '#2E2C28', // hairlines on dark
        ink: '#F4EEE2', // primary text on dark (cream)
        muted: '#B4ADA1', // secondary text on the coloured chapters
        night: '#14213D', // deep navy ink: text on the light chapters, and dark fills
        cream: '#F3ECDC', // the light chapter
        cobalt: { DEFAULT: '#1D3F8C', deep: '#0B2342', light: '#9CC3FF' },
        plum: '#2B0F4A',
        oxide: '#B4441E',
        gold: {
          DEFAULT: '#E2B64E', // brand fill: buttons, highlights
          deep: '#D9A73C', // data and strokes
          ink: '#EBC870', // gold text on dark
          soft: 'rgb(226 182 78 / 0.16)', // a gold tint over the chapter colour (no opacity modifiers)
          dark: '#7A5710', // gold text on cream
        },
        steel: '#7FA3D9',
        sage: { DEFAULT: '#4FBF80', ink: '#7DD3A0' },
        clay: '#E07A52',
      },
      fontFamily: {
        sans: ['var(--font-archivo)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      screens: {
        // The stage's side-by-side layout (see layoutFor in chip-poses.ts): landscape, 900 px and up.
        land: { raw: '(min-width: 900px) and (min-aspect-ratio: 21/20)' },
      },
      maxWidth: {
        page: '84rem',
      },
      transitionTimingFunction: {
        silk: 'cubic-bezier(0.32, 0.72, 0, 1)',
        expo: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
};

export default config;
