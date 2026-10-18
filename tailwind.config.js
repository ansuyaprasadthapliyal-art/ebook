/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./app.js"
  ],
  theme: {
    extend: {
      colors: {
        paper: {
          bg: '#FAF7F2',
          surface: '#FFFFFF',
          soft: '#F5EFE6',
          card: '#FFFFFF',
          text: '#2C2723',
          muted: '#7A7269',
          caramel: {
            DEFAULT: '#B37D44',
            hover: '#9E6A34',
            light: '#F7EFE4',
            subtle: 'rgba(179, 125, 68, 0.12)',
          },
          border: {
            DEFAULT: '#E8E1D5',
            subtle: '#F0EAE1',
            strong: '#D5CBBF',
          }
        }
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Literata', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'book': '0 8px 24px -4px rgba(44, 39, 35, 0.08), 0 2px 6px -1px rgba(44, 39, 35, 0.04)',
        'book-hover': '0 18px 40px -4px rgba(44, 39, 35, 0.16), 0 6px 14px -2px rgba(44, 39, 35, 0.08)',
        'dropdown': '0 12px 32px -4px rgba(44, 39, 35, 0.12), 0 4px 12px -2px rgba(44, 39, 35, 0.06)',
        'pill': '0 2px 8px rgba(44, 39, 35, 0.04)',
      },
      aspectRatio: {
        'book': '1 / 1.48',
      }
    },
  },
  plugins: [],
}
