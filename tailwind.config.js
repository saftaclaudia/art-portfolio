/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Modern, warm palette: white background, warm greys and one soft
        // light-blue turquoise accent, the same hue as the logo.
        // Page background
        page: "#FFFFFF",
        // Warm light grey fill: image frames, placeholders, soft sections
        mist: "#F6F4F1",
        // Borders and soft fills
        line: "#E8E4DF",
        // Handwritten titles and prices (5.7:1 on white)
        accent: "#256F87",
        // "teal" is for decoration and focus rings only (too light for
        // text). tealText (5.7:1 on white, also with white text) is for
        // buttons and links, tealDark for hover.
        teal: "#6AB4CC",
        tealText: "#256F87",
        tealDark: "#1A576B",
        // Success and status labels (5:1 on white)
        success: "#3D7A4E",
        // Errors (6.2:1 on white)
        danger: "#B0352B",
        // Main text: warm charcoal
        ink: "#2B2724",
      },
      fontFamily: {
        // Loaded with next/font in src/app/layout.jsx
        display: ["var(--font-fraunces)", "serif"],
        body: ["var(--font-inter)", "sans-serif"],
        accent: ["var(--font-caveat)", "cursive"],
      },
    },
  },
  plugins: [],
};
