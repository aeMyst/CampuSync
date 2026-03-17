/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  safelist: ["bg-coral", "text-coral"],
  theme: {
    extend: {
      colors: {
        coral: "#EF6F6C",
      },
    },
  },
  plugins: [],
};
