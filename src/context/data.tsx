import {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect
} from 'react'
import { useNavigate } from 'react-router-dom'

import { Company, Order } from 'dtos'
import { useAuth } from './auth'
import {
  GetCompanies,
  GetOrders,
  GetOrdersSchema,
  WebSocketService
} from 'services/api'
import { useServiceList, UseServiceList } from 'hooks'
import { useNotify } from './notify'

type CompanyOrNull = Company | null

type DataContextType = {
  company: CompanyOrNull
  setCompany: (
    company: CompanyOrNull | ((prevCompany: CompanyOrNull) => CompanyOrNull)
  ) => void
  orders: UseServiceList<
    Order,
    GetOrdersSchema['filter'],
    GetOrdersSchema['sort']
  >
}

const DataContext = createContext<DataContextType | undefined>(undefined)

export const DataProvider = ({ children }: { children: ReactNode }) => {
  const { user, loggedIn, loading } = useAuth()
  const [company, setCompany] = useState<CompanyOrNull>(null)
  const { add } = useNotify()
  const navigate = useNavigate()

  const { updateItem, data, ...orders } = useServiceList({
    klass: GetOrders,
    sort: (a, b) => {
      const dateA = new Date(a.created_at)
      const dateB = new Date(b.created_at)

      return dateB.getTime() - dateA.getTime()
    }
  })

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
    if (loading) return

    if (!loggedIn) return

    WebSocketService.start()
    console.log('🔌 WebSocketService.start()')

    const buffer = new Map<string, Order>()
    let debounceTimer: NodeJS.Timeout | null = null
    const DEBOUNCE_INTERVAL = 5 * 1000

    WebSocketService.addListener('order', (data: Array<Order>) => {
      const parsed = Array.isArray(data) ? data : [data]

      parsed.forEach((order) => {
        buffer.set(order.id.toString(), order)
      })

      if (!debounceTimer) {
        debounceTimer = setTimeout(() => {
          const batchedOrders = Array.from(buffer.values())

          batchedOrders.forEach((order) => {
            updateItem(order)
          })

          buffer.clear()
          debounceTimer = null
        }, DEBOUNCE_INTERVAL)
      }
    })

    return () => {
      WebSocketService.removeListener('order')
      WebSocketService.stop()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, loggedIn])

  useEffect(() => {
    const needActions = data.filter((order) => order.status === 'PENDING')

    needActions.map((order) => {
      add({
        id: order.id,
        message: `Pedido ${
          order.display_id || order.client_name
        } está pendente`,
        options: {
          type: 'info',
          onClick: () => {
            navigate(`/?order=${order.id}`)
          }
        },
        sound: true
      })
    })
  }, [add, data, navigate])

  return (
    <DataContext.Provider
      value={{
        company,
        setCompany,
        orders: {
          ...orders,
          data,
          updateItem
        }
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
