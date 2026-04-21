/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}" // ✔ Suffisant pour Angular
  ],
  theme: {
    extend: {
      colors: {
        primary: "#4361ee", // ton bleu personnalisé
      },
      boxShadow: {
        custom: "0 4px 12px rgba(67, 97, 238, 0.25)"
      }
    },
  },
  plugins: [],
}
