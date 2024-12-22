import type { Config } from 'tailwindcss'
import defaultTheme from 'tailwindcss/defaultTheme'

export default {
  content: [
    './index.html',
    './src/components/**/*.{mjs,js,ts,jsx,tsx}',
    './src/pages/**/*.{mjs,js,ts,jsx,tsx}'
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter var', ...defaultTheme.fontFamily.sans]
      },
      colors: {
        gray: {
          brew: '#434343'
        },
        yellow: {
          brew: '#FDF0CA'
        }
      },
      backgroundImage: {
        signin: "url('/src/assets/signin.png')"
      },
      borderWidth: {
        1: '1px'
      }
    }
  },
  plugins: []
} satisfies Config
