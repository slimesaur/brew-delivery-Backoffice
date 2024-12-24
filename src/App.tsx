import { NextUIProvider } from '@nextui-org/react'
import { useHref, useNavigate } from 'react-router-dom'
import { ToastContainer, Bounce } from 'react-toastify'

import { Router } from 'routes'
import { Provider } from 'context'

export function App() {
  const navigate = useNavigate()

  return (
    <NextUIProvider navigate={navigate} useHref={useHref}>
      <Provider>
        <Router />
      </Provider>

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
    </NextUIProvider>
  )
}
