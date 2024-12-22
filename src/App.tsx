import React from 'react'

import { NextUIProvider } from '@nextui-org/react'

import 'styles/index.css'

import Pages from 'components/App'

export function App() {
  return (
    <NextUIProvider>
      <Pages />
    </NextUIProvider>
  )
}
