import { NextUIProvider } from '@nextui-org/react'
import { useHref, useNavigate } from 'react-router-dom'
import { ToastContainer, Bounce } from 'react-toastify'
import { useTheme, ThemeProps } from '@nextui-org/use-theme'

import { Router } from 'routes'
import { AuthProvider } from 'context/auth'

export function App() {
  const navigate = useNavigate()
  const { theme } = useTheme(ThemeProps.LIGHT)

  return (
    <NextUIProvider navigate={navigate} useHref={useHref}>
      <main className={`${theme} bg-background text-foreground`}>
        <AuthProvider>
          <Router />
        </AuthProvider>

        <ToastContainer
          position="bottom-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="dark"
          transition={Bounce}
        />
      </main>
    </NextUIProvider>
  )
}
