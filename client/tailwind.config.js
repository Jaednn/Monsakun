/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Baloo 2"', 'cursive', 'sans-serif'],
        body: ['"Nunito"', 'system-ui', 'sans-serif'],
      },
      colors: {
        monsakun: {
          cream: '#FFFDF4',
          admin: '#F8FAFC',
          ink: '#1E293B',
          muted: '#475976',
          border: '#E6DEC8',
          blue: '#2596FF',
          blueEdge: '#1D4ED8',
          green: '#22C55E',
          greenEdge: '#15803D',
          yellow: '#FDE047',
          eventFill: '#E0F2FE',
          eventBorder: '#38BDF8',
          eventText: '#0369A1',
          resultFill: '#FEF3C7',
          resultBorder: '#F59E0B',
          resultText: '#B45309',
        },
      },
    },
  },
  plugins: [],
};
