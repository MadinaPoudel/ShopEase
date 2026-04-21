import defaultTheme from "tailwindcss/defaultTheme";

export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Poppins", ...defaultTheme.fontFamily.sans],
      },
      colors: {
        charcoal: "#1d1b1d",
        gold: "#b99058",
        "soft-gold": "#f8f1e7",
      },
    },
  },
  plugins: [],
};
