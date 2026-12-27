export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: 'rgb(var(--sn-navy) / <alpha-value>)',
        ink: 'rgb(var(--sn-ink) / <alpha-value>)',
        muted: 'rgb(var(--sn-muted) / <alpha-value>)',
        line: 'rgb(var(--sn-line) / <alpha-value>)',
        canvas: 'rgb(var(--sn-canvas) / <alpha-value>)',
        surface: 'rgb(var(--sn-surface) / <alpha-value>)',
        thead: 'rgb(var(--sn-thead) / <alpha-value>)',
        'btn-light': 'rgb(var(--sn-btn-light) / <alpha-value>)',
        'btn-light-text': 'rgb(var(--sn-btn-light-text) / <alpha-value>)',
        'input-border': 'rgb(var(--sn-input-border) / <alpha-value>)',
        'subtle-card': 'rgb(var(--sn-subtle-card) / <alpha-value>)',
        primary: {
          DEFAULT: 'rgb(var(--sn-primary) / <alpha-value>)',
          light: 'rgb(var(--sn-primary-light) / <alpha-value>)',
          hover: 'rgb(var(--sn-primary-hover) / <alpha-value>)',
          accent: 'rgb(var(--sn-primary-accent) / <alpha-value>)',
        },
        free: {
          bg: 'rgb(var(--sn-free-bg) / <alpha-value>)',
          pill: 'rgb(var(--sn-free-pill) / <alpha-value>)',
          text: 'rgb(var(--sn-free-text) / <alpha-value>)',
        },
        busy: {
          bg: 'rgb(var(--sn-busy-bg) / <alpha-value>)',
          accent: 'rgb(var(--sn-busy-accent) / <alpha-value>)',
        },
        export: 'rgb(var(--sn-export) / <alpha-value>)',
        success: 'rgb(var(--sn-success) / <alpha-value>)',
        warning: 'rgb(var(--sn-warning) / <alpha-value>)',
        danger: 'rgb(var(--sn-danger) / <alpha-value>)',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Arial', 'sans-serif'],
      },
      borderRadius: {
        card: '12px',
        control: '10px',
      },
      boxShadow: {
        card: '0 8px 24px rgb(15 23 42 / .06)',
        modal: '0 20px 60px rgb(15 23 42 / .22)',
      },
      transitionDuration: {
        150: '150ms',
        200: '200ms',
      },
    },
  },
  plugins: [],
}
