/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        mist: '#F4F6F3',
        paper: '#FBFBF9',
        ink: '#27362F',
        sage: {
          50: '#EEF3EF', 100: '#DDE8E0', 200: '#C3D5C8', 300: '#A5BEAC',
          400: '#86A58F', 500: '#6B8D75', 600: '#53735E', 700: '#425C4C',
        },
        lav: {
          50: '#F3F1F9', 100: '#E6E2F2', 200: '#D2CCE8', 300: '#B9B0DA', 400: '#9D92C6',
        },
        dusk: '#5B5A7A',
      },
      fontFamily: {
        display: ['Newsreader', 'Georgia', 'serif'],
        body: ['Figtree', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
