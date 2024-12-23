import { createBrowserRouter, Navigate } from 'react-router-dom'
import { Root, Error } from 'components/global'

import {
  Admin,
  Banners,
  Coupons,
  Customers,
  Orders,
  Products,
  Stores,
  Settings
} from 'pages/private'

export const privateRoutes = createBrowserRouter([
  {
    path: '/',
    element: <Root />,
    errorElement: <Error />,
    children: [
      { index: true, element: <Orders /> },
      { path: 'produtos', element: <Products /> },
      { path: 'banners', element: <Banners /> },
      { path: 'cupons', element: <Coupons /> },
      { path: 'administrator', element: <Admin /> },
      { path: 'clientes', element: <Customers /> },
      { path: 'lojas', element: <Stores /> },
      { path: 'configuracoes', element: <Settings /> }
    ]
  },
  { path: '*', element: <Navigate replace to="/" /> }
])
