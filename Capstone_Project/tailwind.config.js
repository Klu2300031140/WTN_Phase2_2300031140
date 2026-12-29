/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eefaf6',
          100: '#d7f2ea',
          200: '#b2e5d7',
          300: '#7fd0bd',
          400: '#48b39e',
          500: '#279785',
          600: '#1c7a6c',
          700: '#186257',
          800: '#164f47',
          900: '#14423c',
        },
        cream: '#faf8f4',
        ink: '#22302d',
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['"Nunito Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 2px 12px rgba(34,48,45,0.07)',
        lift: '0 12px 32px rgba(34,48,45,0.14)',
      },
    },
  },
  plugins: [],
};
