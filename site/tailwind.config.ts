import type { Config } from 'tailwindcss';

// Палитра «рассвет над дорогой»: тёплый молочный фон, чернильный текст, один акцент — «ночное небо».
export default {
  content: ['./index.html', './account/index.html', './admin/index.html', './src/**/*.{ts,tsx}', './scripts/**/*.mjs'],
  theme: {
    extend: {
      colors: {
        paper: '#FAF8F5',
        card: '#FFFFFF',
        haze: '#F2EFEA',
        rule: '#E5E0D8',
        night: '#121A2B',
        text: '#384256',
        dim: '#687186',
        sky: '#4C5BF0',
        'sky-soft': '#ECEEFF',
        go: '#14936A',
        'go-soft': '#E4F5EE',
        warn: '#B97400',
        'warn-soft': '#FFF3D6',
        stop: '#D9363E',
        'stop-soft': '#FDEBEC',
        peach: '#FFB08F',
        rose: '#F7A1C4',
        lavender: '#A9A2FF',
        ice: '#93D5F5',
        mint: '#A6E8CF',
        sand: '#FFE3A3',
      },
      fontFamily: {
        head: ['"Manrope Variable"', 'system-ui', 'sans-serif'],
        body: ['"Inter Variable"', 'system-ui', 'sans-serif'],
      },
      maxWidth: { page: '1180px' },
      borderRadius: { xl2: '18px', box: '24px', big: '30px' },
      boxShadow: {
        soft: '0 1px 2px rgba(18,26,43,0.05), 0 10px 28px -14px rgba(18,26,43,0.14)',
        float: '0 2px 6px rgba(18,26,43,0.06), 0 26px 56px -20px rgba(40,46,120,0.28)',
      },
    },
  },
  plugins: [],
} satisfies Config;
