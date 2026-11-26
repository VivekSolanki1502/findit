/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx}",
    "./index.html",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#0A0F33",
        secondary: "#F5F5F0",
        accent: "#00B3B0",
        success: "#6DAA75",
        warning: "#E6A23C",
        error: "#C44D58",
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        display: ["Manrope", "sans-serif"],
        mono: ["DM Sans", "sans-serif"],
      },
    },
  },
};
