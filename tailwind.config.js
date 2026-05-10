/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
      },
      colors: {
        ink: {
          50: '#f7f7f8',
          100: '#eeeef0',
          200: '#d9d9de',
          300: '#b5b5bd',
          400: '#86868f',
          500: '#5a5a63',
          600: '#3f3f46',
          700: '#2c2c33',
          800: '#1c1c21',
          900: '#0f0f12',
        },
      },
      boxShadow: {
        soft: '0 1px 2px rgba(15,15,18,0.04), 0 8px 24px rgba(15,15,18,0.06)',
        card: '0 1px 3px rgba(15,15,18,0.05), 0 12px 40px rgba(15,15,18,0.08)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'pulse-dot': {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.55', transform: 'scale(0.9)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 320ms cubic-bezier(0.2, 0.8, 0.2, 1) both',
        'pulse-dot': 'pulse-dot 1.6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
