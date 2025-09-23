import {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
  useMemo,
  useCallback
} from 'react'
import { useNavigate } from 'react-router-dom'

import { Company, Order, OrderEvent } from 'dtos'
import { useAuth } from './auth'
import {
  GetCompanies,
  GetOrderEvents,
  GetOrderEventsSchema,
  GetOrders,
  GetOrdersSchema,
  WebSocketService
} from 'services/api'
import { useServiceList, UseServiceList } from 'hooks'
import { useNotify } from './notify'
import { usePolling } from 'hooks/usePolling'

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
  events: UseServiceList<
    OrderEvent,
    GetOrderEventsSchema['filter'],
    GetOrderEventsSchema['sort']
  >
  ordersMap: {
    scheduled: Order[]
    immediate: Order[]
    event: Order[]
  }
}

const DataContext = createContext<DataContextType | undefined>(undefined)

export const DataProvider = ({ children }: { children: ReactNode }) => {
  const { user, loggedIn, loading } = useAuth()
  const [company, setCompany] = useState<CompanyOrNull>(null)
  const { add } = useNotify()
  const navigate = useNavigate()

  const {
    updateItem: updateOrder,
    data: ordersData,
    ...orders
  } = useServiceList({
    klass: GetOrders,
    sort: (a, b) => {
      let dateA = new Date(a.created_at)
      let dateB = new Date(b.created_at)

      if (a.metadata?.isScheduled) {
        dateA = new Date(a.metadata.startDate)
      }

      if (b.metadata?.isScheduled) {
        dateB = new Date(b.metadata.startDate)
      }

      return dateB.getTime() - dateA.getTime()
    }
  })

  const {
    updateItem: updateEvent,
    data: eventsData,
    ...events
  } = useServiceList({
    klass: GetOrderEvents,
    params: {
      filter: { pending_events: true }
    },
    sort: (a, b) => {
      const dateA = new Date(a.created_at)
      const dateB = new Date(b.created_at)

      return dateB.getTime() - dateA.getTime()
    }
  })

  const ordersMap = useMemo(() => {
    const scheduled: Order[] = []
    const immediate: Order[] = []
    const event: Order[] = []

    const set = new Set(eventsData.map((e) => e.order_id))

    ordersData.forEach((order) => {
      if (
        !['CANCELLED', 'FINISHED', 'REJECTED'].includes(order.status) &&
        order.metadata?.isScheduled
      )
        scheduled.push(order)
      else immediate.push(order)

      if (set.has(order.id) || order.status === 'PENDING') {
        event.push(order)
      }
    })

    return { scheduled, immediate, event }
  }, [eventsData, ordersData])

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

    const bufferOrder = new Map<string, Order>()
    const bufferEvent = new Map<string, OrderEvent>()
    let debounceTimer: NodeJS.Timeout | null = null
    const DEBOUNCE_INTERVAL = 3 * 1000

    WebSocketService.addListener('disconnect', () => {
      add({
        id: 'websocket-disconnect',
        message: 'Conexão com o servidor perdida, clique para reiniciar',
        options: {
          type: 'warning',
          isLoading: false,
          autoClose: false,
          onClick: () => {
            WebSocketService.stop()
            WebSocketService.start()
          }
        }
      })
    })

    WebSocketService.addListener('order', (values: Array<Order>) => {
      const parsed = Array.isArray(values) ? values : [values]

      parsed.forEach((value) => {
        bufferOrder.set(value.id.toString(), value)
      })

      if (!debounceTimer) {
        debounceTimer = setTimeout(() => {
          const batchedOrders = Array.from(bufferOrder.values())

          batchedOrders.forEach((value) => {
            updateOrder(value)
          })

          bufferOrder.clear()
          debounceTimer = null
        }, DEBOUNCE_INTERVAL)
      }
    })

    WebSocketService.addListener('order:event', (values: Array<OrderEvent>) => {
      const parsed = Array.isArray(values) ? values : [values]

      parsed.forEach((value) => {
        bufferEvent.set(value.id.toString(), value)
      })

      if (!debounceTimer) {
        debounceTimer = setTimeout(() => {
          const batchedEvents = Array.from(bufferEvent.values())

          batchedEvents.forEach((value) => {
            updateEvent(value)
          })

          bufferEvent.clear()
          debounceTimer = null
        }, DEBOUNCE_INTERVAL)
      }
    })

    return () => {
      WebSocketService.removeListener('order')
      WebSocketService.removeListener('order:event')
      WebSocketService.stop()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, loggedIn])

  useEffect(() => {
    const needActions = ordersData.filter((order) => order.status === 'PENDING')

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [add, ordersData])

  useEffect(() => {
    const needActions = eventsData.filter((event) => !event.processed)

    needActions.map((event) => {
      add({
        id: event.id,
        message: 'Há um pedido que precisa de uma ação!!',
        options: {
          type: 'info',
          onClick: () => {
            navigate(`/?order=${event.order_id}&reload=1`)
          }
        },
        sound: true
      })
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [add, eventsData])

  const fetchOrderEvents = useCallback(async () => {
    if (!loggedIn || loading) return

    console.log('fetchOrderevents')

    try {
      const service = new GetOrderEvents({
        filter: { pending_events: true },
        limit: 100,
        page: 0
      })

      const result = await service.execute()

      if (result.isRight()) {
        const { data: newEvents } = result.value

        newEvents.forEach((newEvent) => {
          updateEvent(newEvent)
        })
      }
    } catch (error) {
      console.error('Erro no polling de order events:', error)
    }
  }, [loggedIn, loading, updateEvent])

  usePolling({
    callback: fetchOrderEvents,
    interval: 60 * 1000,
    enabled: loggedIn && !loading,
    immediate: false
  })

  return (
    <DataContext.Provider
      value={{
        company,
        setCompany,
        orders: {
          ...orders,
          data: ordersData,
          updateItem: updateOrder
        },
        events: {
          ...events,
          data: eventsData,
          updateItem: updateEvent
        },
        ordersMap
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
