/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        urdu: ['"Noto Nastaliq Urdu"', 'Gulzar', 'serif'],
        arabic: ['Amiri', 'serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif']
      },
      colors: {
        app: 'var(--bg-app)',
        card: 'var(--bg-card)',
        elevated: 'var(--bg-elevated)',
        inset: 'var(--bg-inset)',
        line: 'var(--border-line)',
        ink: 'var(--text-ink)',
        muted: 'var(--text-muted)'
      }
    }
  },
  plugins: []
};