/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // WaterWays brand palette – námořní modrá + akcenty
        water: {
          50:  '#e8f4fd',
          100: '#c6e4f9',
          200: '#90c9f1',
          300: '#52abe8',
          400: '#2191d9',
          500: '#0a7abf',
          600: '#0a63a0',
          700: '#0a4d80',
          800: '#0a3d62',  // primary dark
          900: '#072a45',
        },
        depth: {
          safe:    '#27ae60',  // hloubka bezpečná pro loď
          caution: '#f39c12',  // pozor – mělčina
          danger:  '#e74c3c',  // nebezpečí – nedostatečná hloubka
        },
        lock: '#8e44ad',       // plavební komory
        bridge: '#e67e22',     // mosty
      },
      fontFamily: {
        sans: ['System'],
      },
    },
  },
  plugins: [],
};
