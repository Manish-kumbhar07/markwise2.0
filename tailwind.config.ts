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
        card: {
          DEFAULT: 'var(--card)',
          foreground: 'var(--card-foreground)',
        },
        popover: {
          DEFAULT: 'var(--popover)',
          foreground: 'var(--popover-foreground)',
        },
        primary: {
          DEFAULT: 'var(--primary)',
          foreground: 'var(--primary-foreground)',
        },
        secondary: {
          DEFAULT: 'var(--secondary)',
          foreground: 'var(--secondary-foreground)',
        },
        destructive: {
          DEFAULT: 'var(--destructive)',
          foreground: 'var(--destructive-foreground)',
        },
        accent: {
          DEFAULT: 'var(--accent)',
          foreground: 'var(--accent-foreground)',
        },
        border: 'var(--border)',
        input: 'var(--input)',
        ring: 'var(--ring)',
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
          abyss: '#07130E',
          deep: '#0E1F18',
          steel: '#1E382D',
          slate: '#52665D',
          silver: '#94ABA0',
          platinum: '#CFE4D8',
        },
        brand: {
          forest: '#2E7D5B',
          'forest-dark': '#256B4C',
          'forest-light': '#3B916B',
          coral: '#2E7D5B',
          'coral-hover': '#256B4C',
          ivory: '#F5F9F4',
          'ivory-light': '#FFFFFF',
          cream: '#E6F1EB',
          border: '#CFE4D8',
          'border-dark': '#A9CDB9',
          ink: '#1F2D27',
          muted: '#52665D',
          subtle: '#6B7D74',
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
