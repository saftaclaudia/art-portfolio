/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Modern, warm palette: white background, warm greys, one soft light-blue turquoise accent.
        // Page background
        cream: "#FFFFFF",
        // Warm light grey fill: image frames, placeholders, soft sections
        sand: "#F6F4F1",
        // Borders and soft fills
        blush: "#E8E4DF",
        // Handwritten titles and prices, in turquoise (the accent)
        coralText: "#256F87",
        // Soft light-blue turquoise, the same hue as the logo. "teal" is for decoration and focus
        // rings only (too light for text). tealText (5.7:1 on white, also
        // with white text) is for buttons and links, tealDark for hover.
        teal: "#6AB4CC",
        tealText: "#256F87",
        tealDark: "#1A576B",
        // Success and status labels (5:1 on white)
        sage: "#3D7A4E",
        // Errors (6.2:1 on white)
        clay: "#B0352B",
        // Main text: warm charcoal
        ink: "#2B2724",
      },
      fontFamily: {
        display: ["Fraunces", "serif"],
        body: ["Inter", "sans-serif"],
        accent: ["Caveat", "cursive"],
      },
    },
  },
  plugins: [],
};
