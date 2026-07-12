/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        ink: '#161A2B',
        inkSoft: '#232A45',
        paper: '#F6EFE0',
        paperShade: '#EAE0C9',
        amber: '#F2A93B',
        teal: '#1C7C74',
        rose: '#D6456C',
        skyblue: '#3D6EDB',
        charcoal: '#2A2620',
      },
      fontFamily: {
        display: ['Lalezar', 'sans-serif'],
        sans: ['Vazirmatn', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
