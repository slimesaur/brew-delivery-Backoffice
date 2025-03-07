import {
  createContext,
  useContext,
  useState,
  ReactNode,
  useCallback,
  useEffect
} from 'react'
import { Company, Order, OrderEvent } from 'dtos'
import { useAuth } from './auth'
import { GetCompanies, WebSocketService } from 'services/api'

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
  const { user, loggedIn, loading } = useAuth()
  const [company, setCompany] = useState<CompanyOrNull>(null)
  const [events, setEvents] = useState<OrderEvent[]>([])

  const addOrUpdate = useCallback((newEvents: OrderEvent[]) => {
    setEvents((prevEvents) =>
      [...newEvents, ...prevEvents].filter(
        (event, index, self) =>
          index === self.findIndex((e) => e.id === event.id)
      )
    )
  }, [])

  const remove = useCallback((removeEvents: OrderEvent[]) => {
    setEvents((prevEvents) =>
      prevEvents.filter((event) => !removeEvents.some((e) => e.id === event.id))
    )
  }, [])

  useEffect(() => {
    const fetchCompany = async () => {
      if (!user?.company_id) return setCompany(null)

      const service = new GetCompanies({ filter: { id: user.company_id } })
      const result = await service.execute()

      if (result.isRight()) {
        setCompany(result.value.data.shift() || null)
      }
    }

    if (!loading) {
      void fetchCompany()
    }
  }, [loading, user?.company_id])

  useEffect(() => {
    if (loggedIn) WebSocketService.start()
    else WebSocketService.stop()
  }, [loggedIn])

  useEffect(() => {
    WebSocketService.start()

    WebSocketService.addListener('order', (data: Array<Order | OrderEvent>) => {
      console.log('📩 Evento recebido via WebSocket:', data)
      // addOrUpdate(data)
    })

    return () => {
      WebSocketService.removeListener('order')
      WebSocketService.stop()
    }
  }, [addOrUpdate])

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
