/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        vermilion: {
          50: '#fef2f2',
          100: '#fee2e2',
          200: '#fecaca',
          300: '#fca5a5',
          400: '#f87171',
          500: '#C41E3A',
          600: '#A91A31',
          700: '#8E1528',
          800: '#6F101F',
          900: '#4D0B15',
        },
        gold: {
          50: '#fefce8',
          100: '#fef9c3',
          200: '#fef08a',
          300: '#fde047',
          400: '#E6C200',
          500: '#D4AF37',
          600: '#B8962F',
          700: '#9A7D27',
          800: '#7C641F',
          900: '#5E4B17',
        },
        paper: {
          50: '#FFFDF8',
          100: '#FDF5E6',
          200: '#FAEBD7',
          300: '#F5DEB3',
          400: '#DEB887',
          500: '#D2B48C',
          600: '#2a2218',
          700: '#231c14',
          800: '#1a1410',
          900: '#14100c',
        },
        ink: {
          50: '#f7f7f7',
          100: '#e5e5e5',
          200: '#d4d4d4',
          300: '#a3a3a3',
          400: '#737373',
          500: '#525252',
          600: '#404040',
          700: '#2d2d2d',
          800: '#1A1A1A',
          900: '#0a0a0a',
          950: '#e8dcc8',
        },
      },
      fontFamily: {
        serif: ['"Noto Serif SC"', 'Georgia', 'serif'],
        display: ['"Ma Shan Zheng"', '"Noto Serif SC"', 'serif'],
      },
      animation: {
        'shake': 'shake 0.5s ease-in-out',
        'unfurl': 'unfurl 1s ease-out forwards',
        'float': 'float 3s ease-in-out infinite',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'fade-in': 'fadeIn 0.6s ease-out forwards',
        'slide-up': 'slideUp 0.5s ease-out forwards',
        'lantern-float': 'lanternFloat linear forwards',
        'twinkle': 'twinkle 2s ease-in-out infinite',
        'sway': 'sway 3s ease-in-out infinite',
      },
      keyframes: {
        shake: {
          '0%, 100%': { transform: 'rotate(0deg)' },
          '10%, 30%, 50%, 70%, 90%': { transform: 'rotate(-3deg)' },
          '20%, 40%, 60%, 80%': { transform: 'rotate(3deg)' },
        },
        unfurl: {
          '0%': { transform: 'scaleY(0)', opacity: '0' },
          '100%': { transform: 'scaleY(1)', opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        lanternFloat: {
          '0%': { transform: 'translateY(100vh) translateX(0)', opacity: '0' },
          '10%': { opacity: '0.9' },
          '50%': { transform: 'translateY(50vh) translateX(20px)', opacity: '0.8' },
          '90%': { opacity: '0.6' },
          '100%': { transform: 'translateY(-20vh) translateX(-20px)', opacity: '0' },
        },
        twinkle: {
          '0%, 100%': { opacity: '0.3', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.2)' },
        },
        sway: {
          '0%, 100%': { transform: 'rotate(-2deg)' },
          '50%': { transform: 'rotate(2deg)' },
        },
      },
      boxShadow: {
        'gold': '0 4px 20px rgba(212, 175, 55, 0.3)',
        'paper': '0 4px 20px rgba(0, 0, 0, 0.1)',
      },
    },
  },
  plugins: [],
};
