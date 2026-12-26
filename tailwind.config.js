export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: '#17213b',
        ink: '#253047',
        muted: '#7c8799',
        line: '#e5eaf1',
        canvas: '#f7f9fc',
        primary: {
          DEFAULT: '#5137c9',
          light: '#f1efff',
          hover: '#432ab2',
          accent: '#6b55df',
        },
        free: {
          bg: '#e9fbf2',
          pill: '#d7f7e7',
          text: '#14935f',
        },
        busy: {
          bg: '#fff0f2',
          accent: '#bd3150',
        },
        export: '#159b70',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Arial', 'sans-serif'],
      },
      boxShadow: {
        card: '0 8px 24px rgba(34,48,75,.06)',
        modal: '0 20px 60px rgba(20,29,49,.2)',
      },
    },
  },
  plugins: [],
}
