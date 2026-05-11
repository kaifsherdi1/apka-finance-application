/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: {
          DEFAULT: '#0A0A0F',
          card: '#12121A',
          hover: '#181825',
          input: '#0F0F16',
        },
        brand: {
          DEFAULT: '#C8F000',
          hover: '#B5D800',
          dark: '#1F2400',
          light: '#E2F966',
        },
        border: {
          DEFAULT: '#1E1E2F',
          active: '#2E2E44',
        }
      },
      fontFamily: {
        sans: ['Inter', 'Outfit', 'sans-serif'],
      },
      boxShadow: {
        brand: '0 0 20px rgba(200, 240, 0, 0.15)',
        'brand-lg': '0 0 35px rgba(200, 240, 0, 0.25)',
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
}
