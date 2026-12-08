import type { Config } from 'tailwindcss';

// Палитра «рассвет над дорогой»: тёплый молочный фон, чернильный текст, один акцент — «ночное небо».
export default {
  darkMode: 'class',
  content: ['./index.html', './account/index.html', './admin/index.html', './src/**/*.{ts,tsx}', './scripts/**/*.mjs'],
  theme: {
    extend: {
      colors: {
        paper: 'rgb(var(--c-paper) / <alpha-value>)',
        card: 'rgb(var(--c-card) / <alpha-value>)',
        clay: 'rgb(var(--c-clay) / <alpha-value>)',
        'clay-soft': 'rgb(var(--c-clay-soft) / <alpha-value>)',
        haze: 'rgb(var(--c-haze) / <alpha-value>)',
        rule: 'rgb(var(--c-rule) / <alpha-value>)',
        night: 'rgb(var(--c-night) / <alpha-value>)',
        text: 'rgb(var(--c-text) / <alpha-value>)',
        dim: 'rgb(var(--c-dim) / <alpha-value>)',
        sky: 'rgb(var(--c-sky) / <alpha-value>)',
        'sky-soft': 'rgb(var(--c-sky-soft) / <alpha-value>)',
        go: 'rgb(var(--c-go) / <alpha-value>)',
        'go-soft': 'rgb(var(--c-go-soft) / <alpha-value>)',
        warn: 'rgb(var(--c-warn) / <alpha-value>)',
        'warn-soft': 'rgb(var(--c-warn-soft) / <alpha-value>)',
        stop: 'rgb(var(--c-stop) / <alpha-value>)',
        'stop-soft': 'rgb(var(--c-stop-soft) / <alpha-value>)',
        peach: 'rgb(var(--c-peach) / <alpha-value>)',
        rose: 'rgb(var(--c-rose) / <alpha-value>)',
        lavender: 'rgb(var(--c-lavender) / <alpha-value>)',
        ice: 'rgb(var(--c-ice) / <alpha-value>)',
        mint: 'rgb(var(--c-mint) / <alpha-value>)',
        sand: 'rgb(var(--c-sand) / <alpha-value>)',
      },
      fontFamily: {
        head: ['"Manrope Variable"', 'system-ui', 'sans-serif'],
        body: ['"Inter Variable"', 'system-ui', 'sans-serif'],
      },
      maxWidth: { page: '1180px' },
      borderRadius: { xl2: '18px', box: '24px', big: '30px' },
      boxShadow: {
        soft: '0 1px 2px rgba(0,0,0,0.25), 0 10px 28px -14px rgba(0,0,0,0.5)',
        float: '0 2px 6px rgba(0,0,0,0.3), 0 26px 56px -20px rgba(0,0,0,0.6)',
      },
    },
  },
  plugins: [],
} satisfies Config;
