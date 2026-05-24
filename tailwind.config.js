/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        cyber: {
          bg: '#0B1020',
          primary: '#00D8FF',
          secondary: '#7C4DFF',
          success: '#00E676',
          warning: '#FFB300',
          danger: '#FF5252',
          card: 'rgba(11, 16, 32, 0.65)',
          cardLight: 'rgba(255, 255, 255, 0.03)',
          border: 'rgba(255, 255, 255, 0.08)',
          text: '#F8FAFC',
          textMuted: '#94A3B8',
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['Fira Code', 'JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        'neon-primary': '0 0 15px rgba(0, 216, 255, 0.45)',
        'neon-secondary': '0 0 15px rgba(124, 77, 255, 0.45)',
        'neon-success': '0 0 15px rgba(0, 230, 118, 0.45)',
        'neon-warning': '0 0 15px rgba(255, 179, 0, 0.45)',
        'neon-danger': '0 0 15px rgba(255, 82, 82, 0.45)',
      },
      animation: {
        'glow-pulse': 'glowPulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'cpu-glow': 'cpuGlow 1.5s ease-in-out infinite alternate',
      },
      keyframes: {
        glowPulse: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.6', transform: 'scale(0.98)' },
        },
        cpuGlow: {
          '0%': { boxShadow: '0 0 10px rgba(0, 216, 255, 0.3), inset 0 0 5px rgba(0, 216, 255, 0.2)' },
          '100%': { boxShadow: '0 0 25px rgba(0, 216, 255, 0.8), inset 0 0 15px rgba(0, 216, 255, 0.5)' },
        }
      }
    },
  },
  plugins: [],
}
