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
      boxShadow: {
        soft: '0 1px 2px rgba(60, 40, 30, 0.05), 0 10px 28px -14px rgba(60, 40, 30, 0.18)',
        lift: '0 2px 4px rgba(60, 40, 30, 0.06), 0 18px 40px -16px rgba(60, 40, 30, 0.28)',
      },
    },
  },
  plugins: [],
}
