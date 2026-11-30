/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        surface:  '#f5f3ee',
        card:     '#ffffff',
        sidebar:  '#1a1a1a',
        'sidebar-hover': '#2c2c2c',
        border:   '#e8e6e1',
        'border-strong': '#d1cfc9',
        txt:      '#111111',
        'txt-2':  '#6b6b6b',
        'txt-3':  '#9b9b9b',
        accent:   '#16a34a',
        'accent-light': '#f0fdf4',
        'accent-hover': '#15803d',
        hps:      '#dc2626',
        mps:      '#ea580c',
        lps:      '#16a34a',
        t56:      '#7c3aed',
        warn:     '#f59e0b',
        danger:   '#dc2626',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        card:   '0 1px 3px 0 rgba(0,0,0,0.06), 0 1px 2px -1px rgba(0,0,0,0.04)',
        'card-hover': '0 4px 12px 0 rgba(0,0,0,0.08)',
        dropdown: '0 8px 24px rgba(0,0,0,0.12)',
      },
      borderRadius: {
        card: '14px',
      },
    },
  },
  plugins: [],
}
