import { createBrowserRouter, Navigate } from 'react-router-dom'

import { Root, Error } from 'components/global'

import { Stores } from 'pages/public'

export const publicRoutes = createBrowserRouter([
  {
    path: '/',
    element: <Root />,
    errorElement: <Error />,
    children: [
      { index: true, element: <Stores /> },
      { path: 'solicitar-codigo', element: <Stores /> },
      { path: 'codigo', element: <Stores /> }
    ]
  },
  { path: '*', element: <Navigate replace to="/" /> }
])
