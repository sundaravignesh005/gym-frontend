import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        // Legacy colors kept for compatibility
        navy: {
          700: '#1e293b',
          800: '#111c3a',
          900: '#0a1229',
          950: '#050a18',
        },
        // SmartERP Neon Green Theme
        neon: {
          DEFAULT: '#84cc16',
          50: '#f7fee7',
          100: '#ecfccb',
          200: '#d9f99d',
          300: '#bef264',
          400: '#a3e635',
          500: '#84cc16', // Primary neon green
          600: '#65a30d',
          700: '#4d7c0f',
          800: '#3f6212',
          900: '#365314',
        },
        // Keep primary as neon green
        primary: {
          DEFAULT: '#84cc16',
          dark: '#65a30d',
          light: '#ecfccb',
          50: '#f7fee7',
          100: '#ecfccb',
          500: '#84cc16',
          600: '#65a30d',
          700: '#4d7c0f',
        },
      },
      boxShadow: {
        card: '0 1px 3px rgba(0, 0, 0, 0.3), 0 4px 12px rgba(0, 0, 0, 0.2)',
        elevated: '0 8px 30px rgba(0, 0, 0, 0.5), 0 2px 6px rgba(0, 0, 0, 0.3)',
        glow: '0 4px 20px -2px rgba(132, 204, 22, 0.35)',
        'neon-glow': '0 0 20px rgba(132, 204, 22, 0.5)',
        'neon-glow-lg': '0 0 30px rgba(132, 204, 22, 0.6)',
      },
    },
  },
  plugins: [],
};
export default config;
