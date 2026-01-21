import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        ink: '#0a0b14',
        glow: '#5cc8ff',
        haze: '#9fe8ff'
      },
      boxShadow: {
        glass: '0 8px 32px rgba(15, 23, 42, 0.35)'
      }
    }
  },
  plugins: []
};

export default config;
