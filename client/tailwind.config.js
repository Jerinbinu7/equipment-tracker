/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#14243A',
          light: '#1E3452',
          dark: '#0E1929',
        },
        accent: {
          DEFAULT: '#16A36A',
          hover: '#128858',
        },
        surface: '#FFFFFF',
        canvas: '#F5F7FA',
      },
    },
  },
  plugins: [],
};
