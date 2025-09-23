import { IFoodEvents, IFoodEvent } from './ifood'
import { BlingEventKeys, BlingEventMetadata } from './bling'

type IFoodEventKeys = `${IFoodEvents}`

type EventKeys = IFoodEventKeys | BlingEventKeys | string

type Metadata<T extends EventKeys> = T extends IFoodEventKeys
  ? IFoodEvent<T>
  : T extends BlingEventKeys
    ? BlingEventMetadata
    : any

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
