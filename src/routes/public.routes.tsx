import { Route, Routes, Navigate } from 'react-router-dom'

import { Root, Error } from 'components/Layout'

import { SignInCode, SignInPassword, SignInRequestCode } from 'pages/public'

export function PublicRoutes() {
  return (
    <Routes>
      <Route errorElement={<Error />} element={<Root />}>
        <Route element={<SignInPassword />} index />
        <Route element={<SignInRequestCode />} path="solicitar-codigo" />
        <Route element={<SignInCode />} path="codigo" />
      </Route>
      <Route path="*" element={<Navigate replace to="/" />} />
    </Routes>
  )
}
