import { useAuth } from 'context/auth'

import { Loading } from 'components/Layout'

import { PrivateRoutes } from './private.routes'
import { PublicRoutes } from './public.routes'

export function Router() {
  const { loggedIn, loading } = useAuth()

  if (loading) return <Loading />

  return loggedIn ? <PrivateRoutes /> : <PublicRoutes />
}
