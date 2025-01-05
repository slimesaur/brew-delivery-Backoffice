import {
  useEffect,
  useState,
  createContext,
  useContext,
  ReactNode
} from 'react'

import {
  useTheme as useThemeNext,
  ThemeProps,
  Theme
} from '@nextui-org/use-theme'

interface ThemeContextType {
  theme: Theme
  toggle: () => void
  setTheme: (theme: Theme) => void
}

const ThemeContext = createContext<ThemeContextType>(null!)

function ThemeProvider({ children }: { children: ReactNode }) {
  const { setTheme: setThemeNext, theme } = useThemeNext(ThemeProps.LIGHT)
  const [state, setState] = useState<Theme>(theme)

  const toggle: ThemeContextType['toggle'] = () => {
    setState((prev) =>
      prev === ThemeProps.DARK ? ThemeProps.LIGHT : ThemeProps.DARK
    )
  }

  const setTheme: ThemeContextType['setTheme'] = (value) => {
    setState(value)
  }

  useEffect(() => {
    setThemeNext(state)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state])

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
