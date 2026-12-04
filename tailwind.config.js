/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['"Plus Jakarta Sans Variable"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'] },
      colors: {
        espresso: { DEFAULT: '#2b1d16', 700: '#3d2a20', 600: '#5a4033' },
        cream: { DEFAULT: '#f6f1ea', 200: '#ece3d7', 300: '#dfd2c1' },
        caramel: { DEFAULT: '#b8672e', 600: '#9a5423', 100: '#f6e6d8' },
        leaf: { DEFAULT: '#4f7a45', 100: '#e3eedf' },
        berry: { DEFAULT: '#b23a3a', 100: '#f7dede' },
      },
    },
  },
  plugins: [],
};
