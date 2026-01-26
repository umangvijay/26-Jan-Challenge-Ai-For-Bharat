/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Republic Day theme colors
        saffron: {
          DEFAULT: '#f97316',
          500: '#f97316',
          600: '#ea580c',
        },
        'india-green': {
          DEFAULT: '#15803d',
          700: '#15803d',
        },
        'india-navy': {
          DEFAULT: '#000080',
        },
      },
      animation: {
        'spin-slow': 'spin 3s linear infinite',
      },
    },
  },
  plugins: [],
}
