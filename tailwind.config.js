/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      // Taken from the cafe: pink cloud sign, butter wall, wisteria, bulbs, chocolate.
      colors: {
        cream: '#FFE4E9', paper: '#FFFBF7', red: { DEFAULT: '#B3264F', deep: '#7E1838', soft: '#F9CBD6' },
        char: '#2F1613', brown: '#6E433B', amber: '#FFC766', line: '#F0C3CD', focus: '#1F5FA8', leaf: '#35702F',
        night: '#2B1018', rose: '#EBA6B8', butter: '#F9E0B0', sky: '#BFDDF2',
      },
      fontFamily: {
        display: ['"Grandstander Variable"', 'Hind', 'cursive'],
        num: ['"Grandstander Variable"', 'Hind', 'sans-serif'],
        sans: ['Hind', 'system-ui', 'sans-serif'],
      },
      boxShadow: { card: '0 2px 0 rgba(47,22,19,.05), 0 10px 24px -14px rgba(126,24,56,.35)', lift: '0 14px 28px -16px rgba(126,24,56,.6)' },
    },
  },
  plugins: [],
};
