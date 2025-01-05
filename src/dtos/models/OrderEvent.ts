import { IFoodEvents, IFoodEvent } from './ifood'

type IFoodEventKeys = keyof typeof IFoodEvents

type EventKeys = IFoodEventKeys

type Metadata<T extends EventKeys> = IFoodEvent<T>

export interface OrderEvent<T extends EventKeys = 'PLACED'> {
  id: string
  order_id: string
  code: T
  name: string
  description: string
  processed: boolean
  externalId?: string
  metadata?: Metadata<T>
  createdAt: Date
}
