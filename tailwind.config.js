/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        zifora: {
          dark: '#092820',
          base: '#0F3E32',
          jade: '#1B5E4B',
          light: '#2D7D67',
          soft: '#4E9B84',
          mint: '#E8F3EE',
          mintLight: '#F3FAF6',
          gold: '#D4AF37',
          goldWarm: '#C5A059',
          goldSoft: '#FAF5E8',
        }
      },
      fontFamily: {
        display: ['Sora', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        'zifora': '0 10px 30px -5px rgba(15, 62, 50, 0.07), 0 4px 6px -2px rgba(15, 62, 50, 0.03)',
        'zifora-lg': '0 20px 40px -10px rgba(15, 62, 50, 0.12)',
        'glass': '0 8px 32px 0 rgba(15, 62, 50, 0.06)',
      }
    },
  },
  plugins: [],
};
