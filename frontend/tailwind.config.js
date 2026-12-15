
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],

  theme: {
    extend: {
      colors: {
        brand: {
          navy: "var(--brand-navy)",
          teal: "var(--brand-teal)",
          cyan: "var(--brand-cyan)",
          blue: "var(--brand-blue)",
        },

        page: "var(--page-bg)",

        surface: {
          DEFAULT: "var(--surface)",
          soft: "var(--surface-soft)",
          muted: "var(--surface-muted)",
        },

        text: {
          primary: "var(--text-primary)",
          secondary: "var(--text-secondary)",
          body: "var(--text-body)",
        },

        border: {
          DEFAULT: "var(--border-color)",
        },

        success: "var(--success)",
        danger: "var(--danger)",
      },

      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },

      boxShadow: {
        card: "0 4px 18px rgba(16, 44, 82, 0.06)",
        soft: "0 8px 25px rgba(16, 44, 82, 0.09)",
      },
    },
  },

  plugins: [],
};
