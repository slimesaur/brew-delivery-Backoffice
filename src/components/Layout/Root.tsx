import { Outlet } from 'react-router-dom'
import { Divider } from '@heroui/react'

import { IFoodWidget } from 'components'

import { useTheme, ThemeProps } from 'context/theme'
import { useAuth } from 'context/auth'

import { Header } from './Header'
import { Navbar } from './Navbar'

export function Root() {
  const { theme } = useTheme()
  const { loggedIn } = useAuth()

  return (
    <div className="flex h-screen flex-col">
      <main className={`${theme} size-full bg-background text-foreground`}>
        {loggedIn ? (
          <>
            <Header />
            <Divider />
            <Navbar />
            {theme === ThemeProps.DARK && <Divider />}
            <div className="mt-4 px-4">
              <Outlet />
            </div>
            <IFoodWidget />
          </>
        ) : (
          <Outlet />
        )}
      </main>
    </div>
  )
}
