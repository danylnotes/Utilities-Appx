/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        'ems-bg':      '#0a0f1e',
        'ems-card':    '#111827',
        'ems-border':  '#1f2937',
        'ems-muted':   '#374151',
        'ems-accent':  '#3b82f6',
        'hps':         '#ef4444',
        'mps':         '#f97316',
        'lps':         '#22c55e',
        't56':         '#a3e635',
        'power':       '#3b82f6',
        'alarm-crit':  '#dc2626',
        'alarm-high':  '#ea580c',
        'alarm-med':   '#ca8a04',
        'alarm-low':   '#16a34a',
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
    },
  },
  plugins: [],
}
