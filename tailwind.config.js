/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#F8F5F0',
        champagne: { DEFAULT: '#E8DCCB', light: '#F2EBDF', dark: '#D3C2A9' },
        burgundy: { DEFAULT: '#8B4555', dark: '#723645', tint: '#F5E9EC' },
        forest: { DEFAULT: '#263B35', light: '#E6ECE9', dark: '#1B2A26' },
        gold: { DEFAULT: '#C5A46D', light: '#E9DBBE' },
        ink: '#292624',
        // Brand "Muted Text" (#827B74) is used for icons and large text; `muted-dark`
        // is a slightly deeper tone for small copy so it keeps AA contrast on ivory.
        muted: { DEFAULT: '#827B74', dark: '#6A645D' },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
      },
      keyframes: {
        'fade-up': { '0%': { opacity: '0', transform: 'translateY(14px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        'fade-in': { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        'page-in': { '0%': { opacity: '0', transform: 'translateY(8px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        float: { '0%, 100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
        'gradient-x': { '0%, 100%': { backgroundPosition: '0% 50%' }, '50%': { backgroundPosition: '100% 50%' } },
        'scroll-cue': { '0%': { opacity: '0', transform: 'translateY(-4px)' }, '40%': { opacity: '1' }, '100%': { opacity: '0', transform: 'translateY(10px)' } },
      },
      animation: {
        'fade-up': 'fade-up 0.5s ease-out both',
        'fade-in': 'fade-in 0.3s ease-out both',
        'page-in': 'page-in 0.4s ease-out both',
        float: 'float 6s ease-in-out infinite',
        'gradient-x': 'gradient-x 6s ease infinite',
        'scroll-cue': 'scroll-cue 1.8s ease-in-out infinite',
      },
      boxShadow: {
        soft: '0 1px 2px rgba(60, 40, 30, 0.05), 0 10px 28px -14px rgba(60, 40, 30, 0.18)',
        lift: '0 2px 4px rgba(60, 40, 30, 0.06), 0 18px 40px -16px rgba(60, 40, 30, 0.28)',
      },
    },
  },
  plugins: [],
}
