/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        brand: {
          50: '#EEF3FF', 100: '#DCE6FF', 200: '#B9CCFF', 300: '#8AA9FF', 400: '#5B85FF',
          500: '#2F6BFF', 600: '#1F55E6', 700: '#1843B8', 800: '#163A91', 900: '#152F6E',
        },
        ink: { DEFAULT: '#0F172A', soft: '#334155', muted: '#64748B', faint: '#94A3B8' },
        canvas: '#F5F7FB',
        coral: '#FF6B4A',
        amber: { DEFAULT: '#FFB020' },
        mint: '#12B886',
        grape: '#7C5CFF',
      },
      boxShadow: {
        soft: '0 1px 2px rgba(15,23,42,.04), 0 4px 16px rgba(15,23,42,.06)',
        lift: '0 10px 40px -10px rgba(15,23,42,.18)',
        glow: '0 10px 40px -12px rgba(47,107,255,.55)',
      },
      borderRadius: { xl2: '1.25rem' },
      keyframes: {
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
        shimmer: { '100%': { transform: 'translateX(100%)' } },
        'spin-slow': { to: { transform: 'rotate(360deg)' } },
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        'float-slow': 'float 9s ease-in-out infinite',
        marquee: 'marquee 30s linear infinite',
        'spin-slow': 'spin-slow 24s linear infinite',
      },
    },
  },
  plugins: [],
};
