import { ReactNode } from 'react'
import { AuthProvider } from './auth'
import { ThemeProvider } from './theme'
import { DataProvider } from './data'
import { NotifyProvider } from './notify'

interface Props {
  children: ReactNode
}

export function Provider({ children }: Props) {
  return (
    <ThemeProvider>
      <NotifyProvider>
        <AuthProvider>
          <DataProvider>{children}</DataProvider>
        </AuthProvider>
      </NotifyProvider>
    </ThemeProvider>
  )
}
