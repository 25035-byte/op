// Toutes les couleurs pointent vers les design tokens de src/index.css,
// ce qui permet aux modes clair et sombre de partager les mêmes classes.
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`
const tone = (name) => ({
  DEFAULT: token(name),
  soft: token(`${name}-soft`),
  ink: token(`${name}-ink`),
  line: token(`${name}-line`),
})

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        canvas: token('canvas'),
        surface: token('surface'),
        subtle: token('subtle'),
        ink: token('ink'),
        muted: token('muted'),
        line: { DEFAULT: token('line'), strong: token('line-strong') },
        primary: { ...tone('primary'), hover: token('primary-hover') },
        success: tone('success'),
        warning: tone('warning'),
        danger: { ...tone('danger'), hover: token('danger-hover') },
        info: tone('info'),
      },
      borderRadius: { md: '8px', lg: '10px', xl: '12px', '2xl': '14px' },
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Arial', 'sans-serif'],
      },
      boxShadow: {
        pop: '0 4px 16px rgb(15 23 42 / .10), 0 1px 3px rgb(15 23 42 / .08)',
        dialog: '0 16px 48px rgb(15 23 42 / .20)',
      },
      spacing: { nav: 'var(--nav-h)', safe: 'env(safe-area-inset-bottom, 0px)' },
      transitionDuration: { DEFAULT: '180ms' },
    },
  },
  plugins: [],
}
