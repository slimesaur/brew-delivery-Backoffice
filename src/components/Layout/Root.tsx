import { Outlet } from 'react-router-dom'

import { useTheme } from 'context/theme'
import { useAuth } from 'context/auth'

import { Header } from './Header'

export function Root() {
  const { theme } = useTheme()
  const { loggedIn } = useAuth()

  return (
    <div className="flex h-screen flex-col">
      <main className={`${theme} flex-1 bg-background text-foreground`}>
        {loggedIn && <Header />}
        <Outlet />
      </main>
    </div>
  )
}
