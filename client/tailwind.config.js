/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ss: {
          primary: '#e91e63',
          secondary: '#6a1b9a',
          accent: '#ff4081',
          bg: '#f8f9fa',
          ink: '#222235',
          muted: '#6b7280',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['Poppins', 'Inter', 'sans-serif'],
      },
      borderRadius: {
        card: '18px',
      },
      boxShadow: {
        card: '0 16px 42px rgba(31, 41, 55, 0.08)',
        glass: '0 24px 70px rgba(38, 22, 47, 0.16)',
        glow: '0 12px 28px rgba(233, 30, 99, 0.28)',
      },
    },
  },
  plugins: [],
};
