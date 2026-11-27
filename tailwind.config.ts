import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        card: 'var(--card)',
        border: 'var(--border)',
        muted: 'var(--muted)',
        'muted-foreground': 'var(--muted-foreground)',
        sidebar: 'var(--sidebar)',
        text: 'var(--text)',
        'text-primary': 'var(--text-primary)',
        'text-muted': 'var(--text-muted)',
        danger: 'var(--danger)',
        warning: 'var(--warning)',
        info: 'var(--info)',
        success: 'var(--success)',
        palette: {
          abyss: '#06141B',
          deep: '#11212D',
          steel: '#253745',
          slate: '#4A5C6A',
          silver: '#9BA8AB',
          platinum: '#CCD0CE',
        },
        brand: {
          forest: '#11212D',
          'forest-dark': '#06141B',
          'forest-light': '#253745',
          coral: '#4A5C6A',
          'coral-hover': '#253745',
          ivory: '#F2F4F4',
          'ivory-light': '#FFFFFF',
          cream: '#E5E9E9',
          border: '#CCD0CE',
          'border-dark': '#9BA8AB',
          ink: '#06141B',
          muted: '#4A5C6A',
          subtle: '#9BA8AB',
        },
      },
      fontFamily: {
        sans: ['var(--font-jakarta)', 'system-ui', '-apple-system', 'sans-serif'],
        inter: ['var(--font-jakarta)', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['var(--font-fraunces)', 'Georgia', 'serif'],
        mono: ['var(--font-jetbrains)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
    },
  },
  plugins: [],
};

export default config;
