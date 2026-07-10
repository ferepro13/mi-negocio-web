/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
        display: ['DM Serif Display', 'serif'],
      },
      colors: {
        brand: {
          sage: '#2D6A4F',
          'sage-light': '#40916C',
          amber: '#E9A84C',
          cream: '#FAFAF8',
          ink: '#1A1A18',
        },
      },
    },
  },
  plugins: [],
}

