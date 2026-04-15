import type { Config } from 'tailwindcss';
import typography from '@tailwindcss/typography';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#1B6CA8', hover: '#155a8a', light: '#E8F1F9' },
        secondary: { DEFAULT: '#138A6E', hover: '#0f6f58', light: '#E6F5F1' },
        accent: { DEFAULT: '#E05B2B', hover: '#c44e24', light: '#FCF0EB' },
        brand: {
          bg: '#F5F4F0',
          surface: '#FFFFFF',
          border: '#E2E0D8',
          text: '#1A1917',
          'text-secondary': '#6B6963',
          'text-hint': '#595651',
        },
        success: '#1D7A4E',
        warning: '#B45309',
        error: '#C0392B',
        category: {
          agriculture: '#138A6E',
          education: '#1B6CA8',
          health: '#C0392B',
          finance: '#B45309',
          women: '#9B59B6',
          housing: '#0E7490',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        devanagari: ['"Noto Sans Devanagari"', 'sans-serif'],
      },
      borderRadius: {
        input: '8px',
        card: '12px',
        modal: '16px',
        pill: '9999px',
      },
      spacing: {
        1: '4px',
        2: '8px',
        3: '12px',
        4: '16px',
        5: '20px',
        6: '24px',
        8: '32px',
        10: '40px',
        12: '48px',
        16: '64px',
      },
      boxShadow: {
        card: '0 1px 3px rgba(0,0,0,0.07), 0 1px 2px rgba(0,0,0,0.05)',
        'card-hover': '0 4px 12px rgba(0,0,0,0.10)',
        input: '0 4px 16px rgba(27,108,168,0.12)',
      },
      keyframes: {
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(200%)' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.8s ease-in-out infinite',
      },
    },
  },
  plugins: [typography],
};

export default config;
