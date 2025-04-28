import { IFoodEvents, IFoodEvent } from './ifood'

type IFoodEventKeys = `${IFoodEvents}`

type EventKeys = IFoodEventKeys

type Metadata<T extends EventKeys> = IFoodEvent<T>

export interface OrderEvent<T extends EventKeys = 'PLC'> {
  id: string
  order_id: string
  code: T
  name: string
  description: string
  processed: boolean
  external_id?: string
  metadata?: Metadata<T>
  created_at: Date
}
