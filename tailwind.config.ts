import type { Config } from 'tailwindcss'
import defaultTheme from 'tailwindcss/defaultTheme'
import { heroui } from '@heroui/react'

export default {
  content: [
    './index.html',
    './src/components/**/*.{mjs,js,ts,jsx,tsx}',
    './src/pages/**/*.{mjs,js,ts,jsx,tsx}',
    './node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}'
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
  darkMode: 'class',
  plugins: [heroui()]
} satisfies Config
