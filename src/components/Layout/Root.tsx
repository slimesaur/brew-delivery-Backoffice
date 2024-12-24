import { Outlet } from 'react-router-dom'

import { useTheme } from 'context/theme'

import { Header } from './Header'

export function Root() {
  const { theme } = useTheme()

  return (
    <div className="flex h-screen flex-col">
      <main className={`${theme} flex-1 bg-background text-foreground`}>
        <Header />
        <Outlet />
      </main>
    </div>
  )
}
