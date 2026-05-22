/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'primary': '#fb9523',
        'on-primary': '#ffffff',
        'primary-container': '#ffdbbe',
        'on-primary-container': '#2e1f00',
        'primary-fixed': '#ffdbbe',
        'primary-fixed-dim': '#ffb477',
        'on-primary-fixed': '#1f1400',
        'on-primary-fixed-variant': '#4d3300',
        
        'secondary': '#755b40',
        'on-secondary': '#ffffff',
        'secondary-container': '#ffd796',
        'on-secondary-container': '#2e1f00',
        'secondary-fixed': '#ffd796',
        'secondary-fixed-dim': '#e8c27a',
        
        'tertiary': '#5d5e32',
        'on-tertiary': '#ffffff',
        'tertiary-container': '#e8e8a8',
        'on-tertiary-container': '#1a1b00',
        
        'error': '#ba1a1a',
        'on-error': '#ffffff',
        'error-container': '#ffdad6',
        'on-error-container': '#410002',
        
        'background': '#f8f6f6',
        'on-background': '#2e2f2f',
        
        'surface': '#ffffff',
        'on-surface': '#2e2f2f',
        'surface-container': '#f3f3f3',
        'surface-container-low': '#faf9f9',
        'surface-container-lowest': '#ffffff',
        'surface-container-high': '#e8e8e8',
        'surface-container-highest': '#dcdcdc',
        
        'on-surface-variant': '#6e6e6e',
        
        'outline': '#989898',
        'outline-variant': '#c7c7c7',
      },
      fontFamily: {
        'headline': ['"Plus Jakarta Sans"', 'sans-serif'],
        'body': ['"Be Vietnam Pro"', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
