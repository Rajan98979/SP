/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#061224',
          900: '#0B1F3A',
          800: '#132D52',
          700: '#1C3F70',
          600: '#27538F',
        },
        steel: {
          50: '#F8FAFC',
          100: '#F1F5F9',
          200: '#E2E8F0',
          300: '#CBD5E1',
          400: '#94A3B8',
          500: '#64748B',
          600: '#475569',
          700: '#334155',
          800: '#1E293B',
          900: '#0F172A',
        },
        amberforge: {
          400: '#FBBF24',
          500: '#D97706',
          600: '#B45309',
        },
      },
      fontFamily: {
        display: ['Barlow', 'system-ui', 'sans-serif'],
        sans: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        industrial: '0 10px 30px -10px rgba(11, 31, 58, 0.14)',
        steel: '0 4px 20px -2px rgba(15, 23, 42, 0.08)',
      },
    },
  },
  plugins: [],
};
