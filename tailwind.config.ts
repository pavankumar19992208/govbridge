import type { Config } from 'tailwindcss';
import typography from '@tailwindcss/typography';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#114a75', hover: '#0d3859', light: '#E8F1F9' },
        secondary: { DEFAULT: '#0b5241', hover: '#083d30', light: '#E6F5F1' },
        accent: { DEFAULT: '#913b1c', hover: '#6e2d15', light: '#FCF0EB' },
        brand: {
          bg: '#F5F4F0',
          surface: '#FFFFFF',
          border: '#D1CEC4',
          text: '#000000',
          'text-secondary': '#111111',
          'text-hint': '#222222',
        },
        success: '#0d4a2d',
        warning: '#753606',
        error: '#822319',
        category: {
          agriculture: '#0b5241',
          education: '#114a75',
          health: '#822319',
          finance: '#753606',
          women: '#5B346B',
          housing: '#094B5E',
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
    },
  },
  plugins: [typography],
};

export default config;
