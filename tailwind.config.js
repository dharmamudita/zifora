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
          dark: '#13265E',
          base: '#1F3A8B',
          jade: '#2749A3',
          light: '#3B5FA8',
          soft: '#5C7EC2',
          mint: '#E8F0FC',
          mintLight: '#F0F6FE',
          gold: '#FEC955',
          goldWarm: '#F5B335',
          goldSoft: '#FFF9EB',
        }
      },
      fontFamily: {
        display: ['Sora', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        'zifora': '0 10px 30px -5px rgba(19, 38, 94, 0.08), 0 4px 6px -2px rgba(19, 38, 94, 0.04)',
        'zifora-lg': '0 20px 40px -10px rgba(19, 38, 94, 0.14)',
        'glass': '0 8px 32px 0 rgba(19, 38, 94, 0.08)',
      }
    },
  },
  plugins: [],
};
