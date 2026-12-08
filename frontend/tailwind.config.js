/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F4F4F2',
        ink: '#111110',
        graphite: '#6B6B66',
        line: '#DDDDD7',
        night: '#0A0A0B',
        pos: '#12A594',
        neg: '#F0584A',
        neu: '#F0A81E',
      },
      fontFamily: {
        display: ['"Inter Tight"', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      letterSpacing: { tightest: '-0.045em' },
      screens: { xs: '420px' },
    },
  },
  plugins: [],
}
