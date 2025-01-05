import {
  createContext,
  useContext,
  useState,
  ReactNode,
  useCallback,
  useEffect
} from 'react'
import { Company, OrderEvent } from 'dtos'
import { useAuth } from './auth'
import { GetCompanies } from 'services/api'

type CompanyOrNull = Company | null

type DataContextType = {
  company: CompanyOrNull
  events: OrderEvent[]
  setCompany: (
    company: CompanyOrNull | ((prevCompany: CompanyOrNull) => CompanyOrNull)
  ) => void
  addOrUpdate: (events: OrderEvent[]) => void
  remove: (events: OrderEvent[]) => void
}

const DataContext = createContext<DataContextType | undefined>(undefined)

export const DataProvider = ({ children }: { children: ReactNode }) => {
  const { user, loading } = useAuth()
  const [company, setCompany] = useState<CompanyOrNull>(null)
  const [events, setEvents] = useState<OrderEvent[]>([])

  const addOrUpdate = useCallback((events: OrderEvent[]) => {
    setEvents((state) =>
      [...events, ...state].filter(
        (cur, index, self) => index === self.findIndex((c) => c.id === cur.id)
      )
    )
  }, [])

  const remove = useCallback((events: OrderEvent[]) => {
    setEvents((state) =>
      state.filter((cur) => !events.some((e) => e.id === cur.id))
    )
  }, [])

  useEffect(() => {
    const get = async () => {
      if (!user?.company_id) return setCompany(null)

      const service = new GetCompanies({
        filter: { id: user.company_id }
      })

      const result = await service.execute()

      if (result.isRight()) {
        setCompany(result.value.data.shift() || null)
      }
    }

    if (loading) return

    void get()
  }, [loading, user?.company_id])

  return (
    <DataContext.Provider
      value={{
        company,
        events,
        setCompany,
        addOrUpdate,
        remove
      }}
    >
      {children}
    </DataContext.Provider>
  )
}

export const useData = (): DataContextType => {
  const context = useContext(DataContext)

  if (!context) {
    throw new Error('useData must be used within a DataProvider')
  }

  return context
}
