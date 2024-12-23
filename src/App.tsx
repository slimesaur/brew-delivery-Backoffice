import React from 'react'

import { NextUIProvider } from '@nextui-org/react'
import { ToastContainer, Bounce } from 'react-toastify'

import { Router } from 'routes'
import { AuthProvider } from 'context/auth'

export function App() {
  return (
    <NextUIProvider>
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
    </NextUIProvider>
  )
}
