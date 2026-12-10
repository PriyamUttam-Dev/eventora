/** @type {import('tailwindcss').Config} */
// Neutral, Aceternity-style design system: black/white/neutral surfaces, one blue accent,
// hairline borders and layered "input" shadows. No gradient fills.
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        // Accent (links, focus, active states). Primary actions use neutral-900.
        brand: {
          50: '#EFF6FF', 100: '#DBEAFE', 200: '#BFDBFE', 300: '#93C5FD', 400: '#60A5FA',
          500: '#3B82F6', 600: '#2563EB', 700: '#1D4ED8', 800: '#1E40AF', 900: '#1E3A8A',
        },
        ink: { DEFAULT: '#171717', soft: '#404040', muted: '#737373', faint: '#a3a3a3' },
        canvas: '#FAFAFA',
        coral: '#F97316',
        amber: { DEFAULT: '#F59E0B' },
        mint: '#10B981',
        grape: '#8B5CF6',
      },
      boxShadow: {
        // From Aceternity's theme: a 1px ring plus a soft drop.
        input: '0px 2px 3px -1px rgba(0,0,0,0.1), 0px 1px 0px 0px rgba(25,28,33,0.02), 0px 0px 0px 1px rgba(25,28,33,0.08)',
        soft: '0px 2px 3px -1px rgba(0,0,0,0.08), 0px 1px 0px 0px rgba(25,28,33,0.02), 0px 0px 0px 1px rgba(25,28,33,0.06)',
        lift: '0 0 24px rgba(34,42,53,0.06), 0 1px 1px rgba(0,0,0,0.05), 0 0 0 1px rgba(34,42,53,0.04), 0 0 4px rgba(34,42,53,0.08), 0 16px 68px rgba(47,48,55,0.05)',
        glow: 'none',
        button: '0px -1px 0px 0px rgba(255,255,255,0.25) inset, 0px 1px 0px 0px rgba(255,255,255,0.25) inset, 0 1px 2px rgba(0,0,0,0.2)',
      },
      borderRadius: { xl2: '1.25rem' },
      keyframes: {
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
        scroll: { to: { transform: 'translate(calc(-50% - 0.5rem))' } },
        'cell-ripple': { '0%': { opacity: '0.4' }, '50%': { opacity: '0.8' }, '100%': { opacity: '0.4' } },
        shimmer: { '100%': { transform: 'translateX(100%)' } },
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        scroll: 'scroll var(--animation-duration, 40s) var(--animation-direction, forwards) linear infinite',
        'cell-ripple': 'cell-ripple var(--duration, 200ms) ease-out var(--delay, 0ms) 1',
      },
    },
  },
  plugins: [],
};
