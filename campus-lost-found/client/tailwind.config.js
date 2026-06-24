/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50:  '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
          950: '#1e1b4b',
        },
        accent: {
          purple: { DEFAULT: '#7c3aed' },
          violet: { DEFAULT: '#8b5cf6' },
          pink:   { DEFAULT: '#ec4899' },
          orange: { DEFAULT: '#f97316' },
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'xs':    '0 1px 2px rgba(0,0,0,.05)',
        'card':  '0 1px 3px rgba(0,0,0,.07), 0 1px 2px rgba(0,0,0,.06)',
        'md':    '0 4px 6px rgba(0,0,0,.05), 0 10px 15px rgba(0,0,0,.07)',
        'lg':    '0 10px 15px rgba(0,0,0,.06), 0 20px 40px rgba(0,0,0,.08)',
        'glow':  '0 0 0 3px rgba(99,102,241,.2), 0 4px 20px rgba(99,102,241,.25)',
        'glow-lg':'0 0 0 4px rgba(99,102,241,.15), 0 8px 40px rgba(99,102,241,.2)',
        'inner': 'inset 0 2px 4px rgba(0,0,0,.06)',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'hero-gradient':   'linear-gradient(135deg,#4f46e5 0%,#7c3aed 50%,#a855f7 100%)',
      },
      animation: {
        'float':       'floatBob 4.5s ease-in-out infinite',
        'pulse-slow':  'pulse 4s cubic-bezier(.4,0,.6,1) infinite',
        'fade-in':     'fadeIn .4s ease both',
        'slide-up':    'slideUp .45s cubic-bezier(.16,1,.3,1) both',
        'scale-in':    'scaleIn .3s  cubic-bezier(.16,1,.3,1) both',
        'shimmer':     'shimmer 1.8s infinite',
        'spin-slow':   'spin 3s linear infinite',
        'gradient':    'gradientPan 12s ease infinite',
      },
      keyframes: {
        floatBob: {
          '0%,100%': { transform: 'translateY(0) scale(1)'    },
          '50%':     { transform: 'translateY(-14px) scale(1.03)' },
        },
        gradientPan: {
          '0%,100%': { backgroundPosition: '0% 50%'   },
          '50%':     { backgroundPosition: '100% 50%' },
        },
        fadeIn:  { from:{opacity:'0'}, to:{opacity:'1'} },
        slideUp: { from:{opacity:'0',transform:'translateY(20px)'}, to:{opacity:'1',transform:'translateY(0)'} },
        scaleIn: { from:{opacity:'0',transform:'scale(.92)'}, to:{opacity:'1',transform:'scale(1)'} },
        shimmer: { from:{backgroundPosition:'-200% 0'}, to:{backgroundPosition:'200% 0'} },
      },
      transitionTimingFunction: {
        spring: 'cubic-bezier(.16,1,.3,1)',
        out:    'cubic-bezier(.22,1,.36,1)',
      },
    },
  },
  plugins: [],
};
