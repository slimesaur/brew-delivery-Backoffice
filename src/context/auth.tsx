import { AppError } from 'errors'
import React, { useEffect } from 'react'

import {
  SignInCode,
  SignInPassword,
  SignInCodeSchema,
  SignInPasswordSchema,
  RefreshToken
} from 'services/api'

import { Cache } from 'services/cache'
import { Either, left, right } from 'utils/either'

interface Token {
  access_token: string
  refresh_token: string
}

interface AuthContextType {
  loading: boolean
  token: Token | null
  loggedIn: boolean
  signIn: (
    data: SignInCodeSchema | SignInPasswordSchema
  ) => Promise<Either<AppError, null>>
  signOut: () => Promise<void>
}

const AuthContext = React.createContext<AuthContextType>(null!)
const AuthKey = '__auth__'

function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = React.useState<any>(null)
  const [loading, setLoading] = React.useState(true)

  useEffect(() => {
    async function loadToken() {
      const cache = new Cache()

      const token = await cache.get<Token>(AuthKey)

      if (!token) return

      const service = new RefreshToken(token)

      const response = await service.execute()

      if (response.isLeft()) {
        await cache.delete(AuthKey)
      } else {
        setToken(response.value)
      }
    }

    loadToken().then(() => setLoading(false))
  }, [])

  const signIn: AuthContextType['signIn'] = async (data) => {
    let service: SignInCode | SignInPassword

    if ('code' in data) {
      service = new SignInCode(data)
    } else {
      service = new SignInPassword(data)
    }

    const user = await service.execute()

    if (user.isLeft()) return left(user.value)

    const cache = new Cache()

    setToken(user.value)
    await cache.set(AuthKey, user.value)

    return right(null)
  }

  const signOut: AuthContextType['signOut'] = () => {
    setToken(null)

    const cache = new Cache()

    return cache.delete(AuthKey)
  }

  const value: AuthContextType = {
    loading,
    token,
    loggedIn: Boolean(token),
    signIn,
    signOut
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

function useAuth(ignoreError?: boolean) {
  const context = React.useContext(AuthContext)

  if (!context && !ignoreError) {
    throw new Error('useAuth must be used within an AuthProvider')
  }

  return React.useContext(AuthContext)
}

export { AuthProvider, useAuth }
