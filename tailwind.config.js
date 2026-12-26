/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Instrument Sans Variable"', 'system-ui', 'sans-serif'],
        display: ['"Anybody Variable"', '"Instrument Sans Variable"', 'sans-serif'],
      },
      // Paleta del manual de marca (carpeta identidad)
      colors: {
        noche: '#172B36',
        petroleo: '#114C5A',
        naranja: '#FF9932',
        amarillo: '#FFC803',
        menta: '#D9E8E1',
      },
    },
  },
  plugins: [],
};
