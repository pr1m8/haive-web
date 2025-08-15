/** @type {import('tailwindcss').Config} */
module.exports = {
  presets: [require('@haive/config/tailwind-preset')],
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
    "../../packages/ui/src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // App-specific theme extensions can go here
    },
  },
};