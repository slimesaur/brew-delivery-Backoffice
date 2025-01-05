import { ReactNode } from 'react'
import { AuthProvider } from './auth'
import { ThemeProvider } from './theme'
import { DataProvider } from './data'

interface Props {
  children: ReactNode
}

export function Provider({ children }: Props) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <DataProvider>{children}</DataProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
