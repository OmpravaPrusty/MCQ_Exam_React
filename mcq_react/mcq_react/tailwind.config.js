/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}", // 👈 this is the key line
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};
