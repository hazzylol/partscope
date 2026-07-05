/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./pages/**/*.{js,jsx}', './components/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0E121B',
        surface: '#161B26',
        raised: '#1D2431',
        line: '#2A3140',
        txt: '#E8ECF1',
        muted: '#8B96A8',
        dim: '#5B6577',
        steal: '#5EEAD4',
        fair: '#7DA9F5',
        over: '#F5B84A',
        scam: '#F2545B',
      },
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
    },
  },
  plugins: [],
}
