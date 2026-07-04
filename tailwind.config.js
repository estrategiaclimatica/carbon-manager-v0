/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Identidad visual de Estrategia Climática
        ec: {
          dark: '#0F3D2E',      // verde oscuro principal
          emerald: '#1F9D6E',   // verde esmeralda secundario
          emerald50: '#E7F6EF',
          emerald100: '#CDEEE0',
          slate: '#3C4A47',
          bg: '#F5F7F6',
          border: '#E1E7E4',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(15, 61, 46, 0.08), 0 1px 2px rgba(15, 61, 46, 0.06)',
      },
    },
  },
  plugins: [],
};
