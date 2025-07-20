import { Loading } from 'components'
import { User } from 'dtos'
import { AppError } from 'errors'
import {
  useEffect,
  createContext,
  useContext,
  ReactNode,
  useState
} from 'react'

import {
  SignInCode,
  SignInPassword,
  SignInCodeSchema,
  SignInPasswordSchema,
  UpdateAccount,
  UpdateAccountSchema,
  RefreshToken,
  SignOut
} from 'services/api'

import { Either, left, right } from 'utils/either'

interface AuthContextType {
  loading: boolean
  user: User | null
  loggedIn: boolean
  signIn: (
    data: SignInCodeSchema | SignInPasswordSchema
  ) => Promise<Either<AppError, null>>
  signOut: () => Promise<void>
  update: (data: UpdateAccountSchema) => Promise<Either<AppError, null>>
}

const AuthContext = createContext<AuthContextType>(null!)

function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadToken() {
      const service = new RefreshToken()

      const response = await service.execute()

      if (response.isRight()) {
        setUser(response.value.user)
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

    const response = await service.execute()

    if (response.isLeft()) return left(response.value)

    setUser(response.value.user)

    return right(null)
  }

  const signOut: AuthContextType['signOut'] = async () => {
    setUser(null)
    const service = new SignOut()

    await service.execute()
  }

  const update: AuthContextType['update'] = async (data) => {
    const service = new UpdateAccount(data)

    const user = await service.execute()

    if (user.isLeft()) return left(user.value)

    if (!user) return right(null)

    const refresh = new RefreshToken()

    const newToken = await refresh.execute()

    if (newToken.isLeft()) return left(newToken.value)

    setUser(newToken.value.user)

    return right(null)
  }

  const value: AuthContextType = {
    loading,
    user: user,
    loggedIn: Boolean(user),
    signIn,
    signOut,
    update
  }

  return (
    <AuthContext.Provider value={value}>
      {loading ? <Loading /> : children}
    </AuthContext.Provider>
  )
}

function useAuth(ignoreError?: boolean) {
  const context = useContext(AuthContext)

  if (!context && !ignoreError) {
    throw new Error('useAuth must be used within an AuthProvider')
  }

  return useContext(AuthContext)
}

export { AuthProvider, useAuth }
