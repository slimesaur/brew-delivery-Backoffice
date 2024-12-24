import { ReactNode } from 'react'
import { AuthProvider } from './auth'
import { ThemeProvider } from './theme'

interface Props {
  children: ReactNode
}

export function Provider({ children }: Props) {
  return (
    <ThemeProvider>
      <AuthProvider>{children}</AuthProvider>
    </ThemeProvider>
  )
}
