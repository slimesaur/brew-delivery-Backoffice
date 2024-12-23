import React from 'react'

import { NextUIProvider } from '@nextui-org/react'

import 'styles/index.css'

import { Router } from 'routes'
import { AuthProvider } from 'context/auth'

export function App() {
  return (
    <NextUIProvider>
      <AuthProvider>
        <Router />
      </AuthProvider>
    </NextUIProvider>
  )
}
