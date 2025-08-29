import { createContext, useContext, ReactNode, useRef } from 'react'

import { useTheme as useThemeHero, ThemeProps, Theme } from '@heroui/use-theme'

interface ThemeContextType {
  theme: Theme
  toggle: () => void
  setTheme: (theme: Theme) => void
}

const ThemeContext = createContext<ThemeContextType>(null!)

function ThemeProvider({ children }: { children: ReactNode }) {
  const { setTheme: setThemeHero, theme } = useThemeHero()
  const currentTheme = useRef(theme)

  const toggle: ThemeContextType['toggle'] = () => {
    const newTheme =
      currentTheme.current === ThemeProps.DARK
        ? ThemeProps.LIGHT
        : ThemeProps.DARK

    currentTheme.current = newTheme
    setThemeHero(newTheme)
  }

  const setTheme: ThemeContextType['setTheme'] = (value) => {
    currentTheme.current = value
    setThemeHero(value)
  }

  const value: ThemeContextType = {
    setTheme,
    theme,
    toggle
  }

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

function useTheme(ignoreError?: boolean) {
  const context = useContext(ThemeContext)

  if (!context && !ignoreError) {
    throw new Error('useTheme must be used within an ThemeProvider')
  }

  return useContext(ThemeContext)
}

export { ThemeProvider, useTheme, ThemeProps }
