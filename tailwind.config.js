/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0F0F0F',
        muted: '#757575',
        line: '#E8E8E8',
        brand: { DEFAULT: '#6E42E5', dark: '#5A32CC', soft: '#F1ECFD' },
        coral: { DEFAULT: '#E8695C', soft: '#FDECEA' },
        warn: '#8A6D0B',
      },
      borderRadius: { card: '16px' },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
      keyframes: {
        pageIn: { '0%': { opacity: '0', transform: 'translateX(12px)' }, '100%': { opacity: '1', transform: 'none' } },
        sheetUp: { '0%': { opacity: '0.4', transform: 'translateY(24px)' }, '100%': { opacity: '1', transform: 'none' } },
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        shimmer: { '0%': { backgroundPosition: '-200px 0' }, '100%': { backgroundPosition: '200px 0' } },
      },
      animation: {
        pageIn: 'pageIn 180ms ease-out',
        sheetUp: 'sheetUp 200ms ease-out',
        fadeIn: 'fadeIn 180ms ease-out',
        shimmer: 'shimmer 1.2s linear infinite',
      },
    },
  },
  plugins: [],
};
