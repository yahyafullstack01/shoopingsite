
/** @type {import('tailwindcss').Config} */
import forms from '@tailwindcss/forms';
import { fontFamily } from 'tailwindcss/defaultTheme';

export default {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        gold: {
          DEFAULT: "#c4a574",
          light: "#d4b888",
        },
        ink: "#0a0a0a",
        cream: "#f4f0ea",
      },
      animation: {
        'fade-in-up': 'fadeInUp 0.3s ease-out',
      },
      keyframes: {
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      fontFamily: {
        sans: ['Montserrat', ...fontFamily.sans],
      },
    },
  },
  plugins: [forms],
};
