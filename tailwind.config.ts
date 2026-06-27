import type { Config } from 'tailwindcss'

export default {
  content: ['./src/**/*.{ts,tsx}'],
  prefix: 'ma-',
  theme: {
    extend: {
      colors: {
        primary: '#1a73e8',
        danger: '#d93025',
      },
    },
  },
  plugins: [],
} satisfies Config
