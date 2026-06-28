/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        surface: {
          DEFAULT: 'var(--sf-bg-surface)',
          secondary: 'var(--sf-bg-surface-2)',
          section: 'var(--sf-bg-surface-3)',
        },
        border: {
          DEFAULT: 'var(--sf-border)',
          subtle: 'var(--sf-border-subtle)',
        },
        content: {
          primary: 'var(--sf-text-primary)',
          secondary: 'var(--sf-text-secondary)',
          muted: 'var(--sf-text-muted)',
        },
        accent: {
          DEFAULT: 'var(--sf-accent)',
          hover: '#3D9B65',
        },
        success: '#276B40',
        warning: '#7A5A10',
        danger: '#991B1B',
      },
      borderRadius: {
        card: '16px',
        xl: '14px',
        '2xl': '18px',
      },
      boxShadow: {
        card: '0 1px 4px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.05)',
        'card-hover': '0 4px 12px rgba(0,0,0,0.08), 0 12px 32px rgba(0,0,0,0.07)',
        'btn-primary': '0 2px 6px rgba(45,122,79,0.30)',
        'btn-primary-hover': '0 4px 14px rgba(45,122,79,0.38)',
        elevated: '0 4px 20px rgba(0,0,0,0.10), 0 1px 4px rgba(0,0,0,0.05)',
      },
      backgroundImage: {
        /* Brand — Soft Forest Green system */
        'gradient-accent':          'linear-gradient(135deg, #2D7A4F 0%, #2A8A80 100%)',
        'gradient-accent-btn':      'linear-gradient(135deg, #3D9B65 0%, #2D7A4F 100%)',
        'gradient-accent-btn-hover':'linear-gradient(135deg, #4CAF75 0%, #3D9B65 100%)',

        /* Feature gradients - softer */
        'gradient-cyan':    'linear-gradient(135deg, #2A8A80 0%, #3DADA6 100%)',
        'gradient-success': 'linear-gradient(135deg, #2D7A4F 0%, #3D9B65 100%)',

        /* Icon gradients — soft muted system */
        'gradient-icon-blue':   'linear-gradient(135deg, #4A7FAD, #6BAED6)',
        'gradient-icon-green':  'linear-gradient(135deg, #2D7A4F, #3D9B65)',
        'gradient-icon-amber':  'linear-gradient(135deg, #8A6A1A, #B8900A)',
        'gradient-icon-purple': 'linear-gradient(135deg, #6B4DA0, #8E72C8)',
        'gradient-icon-teal':   'linear-gradient(135deg, #2A7A75, #3DADA6)',
        'gradient-icon-rose':   'linear-gradient(135deg, #A0334A, #C85870)',

        'gradient-header-glow': 'radial-gradient(ellipse 80% 60% at 0% 0%, rgba(45,122,79,0.08) 0%, transparent 70%)',
      },
      transitionDuration: { DEFAULT: '200ms' },
      spacing: { sidebar: '240px' },
    },
  },
  plugins: [],
};
