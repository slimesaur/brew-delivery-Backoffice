import { RouterProvider } from 'react-router-dom'

import { useAuth } from 'context/auth'

import { Loading } from 'components/global'

import { privateRoutes } from './private.routes'
import { publicRoutes } from './public.routes'

export function Router() {
  const { loggedIn, loading } = useAuth()

  if (loading) return <Loading />

  return <RouterProvider router={loggedIn ? privateRoutes : publicRoutes} />
}
