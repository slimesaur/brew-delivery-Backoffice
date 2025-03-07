import type { Config } from 'tailwindcss'
import defaultTheme from 'tailwindcss/defaultTheme'
import { heroui } from '@heroui/react'

const theme: Config = {
  content: [
    './index.html',
    './src/components/**/*.{mjs,js,ts,jsx,tsx}',
    './src/pages/**/*.{mjs,js,ts,jsx,tsx}',
    './node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}'
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Montserrat', 'Inter var', ...defaultTheme.fontFamily.sans],
        mono: ['Courier Prime', ...defaultTheme.fontFamily.mono]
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
      },
      borderRadius: {
        none: '0px',
        sm: '0px',
        DEFAULT: '0px',
        md: '0px',
        lg: '0px'
      }
    }
  },
  darkMode: 'class',
  plugins: [
    heroui({
      themes: {
        dark: {
          layout: {
            radius: {
              large: '0px',
              medium: '0px',
              small: '0px'
            }
          }
        },
        light: {
          layout: {
            radius: {
              large: '0px',
              medium: '0px',
              small: '0px'
            }
          }
        }
      }
    })
  ]
}

export default theme
