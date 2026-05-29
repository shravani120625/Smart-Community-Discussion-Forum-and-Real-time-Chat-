/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f5f7ff',
          100: '#ebf0ff',
          200: '#dbe2ff',
          300: '#bfcbff',
          400: '#99a8ff',
          500: '#6677ff', // Beautiful purple-indigo brand accent
          600: '#4c52f5',
          700: '#3c3ee0',
          800: '#3232b8',
          900: '#2c2d94',
        },
        dark: {
          bg: '#0a0b10', // Sleek space-dark background
          card: '#12141c', // Card element dark background
          border: '#1f2231', // Subtle dark border
          text: '#f3f4f6',
          muted: '#9ca3af'
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
