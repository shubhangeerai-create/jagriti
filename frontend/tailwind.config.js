/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        forest: "#14532D",
        emerald: "#10B981",
        paper: "#F8FAF5",
        gold: "#F4B942",
        ink: "#1F2937",
      },
      fontFamily: {
        display: ['"Yatra One"', "Mukta", "serif"],
        body: ["Mukta", "system-ui", "sans-serif"],
      },
      boxShadow: { soft: "0 8px 30px -12px rgba(20,83,45,.25)" },
    },
  },
  plugins: [],
};
