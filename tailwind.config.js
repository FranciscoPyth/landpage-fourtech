/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'brand-dark': '#172B36',
        'brand-teal': '#114C5A',
        'brand-orange': '#FF9932',
        // Superficies de la landing comercial: gris cemento de corralón, no el crema de siempre.
        'cemento': '#E6E8E6',
        'cemento-claro': '#F4F5F3',
        'papel': '#FFFDF7',
      },
      fontFamily: {
        sans: ['Archivo', 'system-ui', 'sans-serif'],
        remito: ['"Courier Prime"', 'Courier New', 'monospace'],
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out forwards',
        'blob': 'blob 10s infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        blob: {
          '0%': { transform: 'translate(0px, 0px) scale(1)' },
          '33%': { transform: 'translate(30px, -50px) scale(1.1)' },
          '66%': { transform: 'translate(-20px, 20px) scale(0.9)' },
          '100%': { transform: 'translate(0px, 0px) scale(1)' },
        }
      }
    },
  },
  plugins: [],
}