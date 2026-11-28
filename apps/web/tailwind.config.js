/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        tria: {
          green: '#11550b',
          greenLight: '#1a7a12',
          obsidian: '#0b0f0d',
          gold: '#b09e3e',
          goldLight: '#cbb955',
          sand: '#f6f5f0',
        },
      },
      fontFamily: {
        serif: ['Georgia', 'Cambria', '"Times New Roman"', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
