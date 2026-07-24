/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        mono: ['"JetBrains Mono"', 'Consolas', 'monospace'],
      },
      keyframes: {
        bounce_land: {
          '0%':   { transform: 'translateY(0)' },
          '30%':  { transform: 'translateY(-18px)' },
          '55%':  { transform: 'translateY(0)' },
          '72%':  { transform: 'translateY(-7px)' },
          '88%':  { transform: 'translateY(0)' },
          '96%':  { transform: 'translateY(-2px)' },
          '100%': { transform: 'translateY(0)' },
        },
        pip_pop: {
          '0%':   { transform: 'scale(0)', opacity: '0' },
          '70%':  { transform: 'scale(1.3)', opacity: '1' },
          '100%': { transform: 'scale(1)',   opacity: '1' },
        },
        result_in: {
          '0%':   { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        bounce_land: 'bounce_land 0.55s ease-out forwards',
        pip_pop:     'pip_pop 0.25s ease-out forwards',
        result_in:   'result_in 0.3s ease-out forwards',
      },
    },
  },
  plugins: [],
}
