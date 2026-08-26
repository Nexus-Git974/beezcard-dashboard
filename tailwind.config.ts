import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#241d12",
        paper: "#f2e9cd",
        honey: "#b97a1e",
        "honey-deep": "#8c5a12",
      },
    },
  },
  plugins: [],
};

export default config;
