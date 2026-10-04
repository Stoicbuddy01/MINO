/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Montserrat', 'system-ui', 'sans-serif'],
        heading: ['Montserrat', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
        num: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        'brand-green': '#1DB954',
        emerald: {
          50: '#eefcf3',
          100: '#d6f7e2',
          200: '#b0eec8',
          300: '#7be1a4',
          400: '#1DB954',
          500: '#1DB954',
          600: '#179b45',
          700: '#147b38',
          800: '#13612f',
          900: '#115029',
          950: '#042d14',
        },
        green: {
          50: '#eefcf3',
          100: '#d6f7e2',
          200: '#b0eec8',
          300: '#7be1a4',
          400: '#1DB954',
          500: '#1DB954',
          600: '#179b45',
          700: '#147b38',
          800: '#13612f',
          900: '#115029',
          950: '#042d14',
        },
        primary: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c2d6b',
        },
      },
    },
  },
  plugins: [],
}
