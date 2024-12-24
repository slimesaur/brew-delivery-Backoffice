import { Route, Routes, Navigate } from 'react-router-dom'
import { Root, Error } from 'components/Layout'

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

export function PrivateRoutes() {
  return (
    <Routes>
      <Route errorElement={<Error />} element={<Root />}>
        <Route element={<Orders />} index />
        <Route element={<Products />} path="produtos" />
        <Route element={<Banners />} path="banners" />
        <Route element={<Coupons />} path="cupons" />
        <Route element={<Admin />} path="administrator" />
        <Route element={<Customers />} path="clientes" />
        <Route element={<Stores />} path="lojas" />
        <Route element={<Settings />} path="configuracoes" />
      </Route>
      <Route path="*" element={<Navigate replace to="/" />} />
    </Routes>
  )
}
