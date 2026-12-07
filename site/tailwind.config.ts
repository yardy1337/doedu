import type { Config } from 'tailwindcss';

// Палитра «рассвет над дорогой»: тёплый молочный фон, чернильный текст, один акцент — «ночное небо».
export default {
  content: ['./index.html', './account/index.html', './admin/index.html', './src/**/*.{ts,tsx}', './scripts/**/*.mjs'],
  theme: {
    extend: {
      colors: {
        paper: '#F6F0E4',
        card: '#FFFCF6',
        clay: '#C1622F',
        'clay-soft': '#F6E2D3',
        haze: '#EFE5D0',
        rule: '#E2D6BD',
        night: '#102824',
        text: '#33453f',
        dim: '#617068',
        sky: '#0F5C4E',
        'sky-soft': '#E1EDE5',
        go: '#4A7C2A',
        'go-soft': '#E8F0D8',
        warn: '#B97400',
        'warn-soft': '#FFF3D6',
        stop: '#D9363E',
        'stop-soft': '#FDEBEC',
        peach: '#F2C98B',
        rose: '#E8B89A',
        lavender: '#9CC9B4',
        ice: '#B7D9D0',
        mint: '#CFE3D4',
        sand: '#F2DDB0',
      },
      fontFamily: {
        head: ['"Manrope Variable"', 'system-ui', 'sans-serif'],
        body: ['"Inter Variable"', 'system-ui', 'sans-serif'],
      },
      maxWidth: { page: '1180px' },
      borderRadius: { xl2: '18px', box: '24px', big: '30px' },
      boxShadow: {
        soft: '0 1px 2px rgba(16,40,36,0.05), 0 10px 28px -14px rgba(16,40,36,0.14)',
        float: '0 2px 6px rgba(16,40,36,0.06), 0 26px 56px -20px rgba(16,60,50,0.22)',
      },
    },
  },
  plugins: [],
} satisfies Config;
