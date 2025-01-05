import {
  ChangeType,
  IFoodEvents,
  OrderPatched,
  RequestDriverFailed
} from './enums'
import { IDeliveryAddress, IPayments, IItem, IOption } from './ifood'

type IEventKeys = keyof typeof IFoodEvents

interface IChanged<T extends number | string = number> {
  from: T
  to: T
}

interface IItemChanged extends Record<OrderPatched, unknown> {
  [OrderPatched.DELETE_ITEMS]: Pick<IItem, 'id' | 'externalCode'> & {
    uniqueId: string
  }
  [OrderPatched.ADD_ITEMS]: Pick<
    IItem,
    'id' | 'externalCode' | 'unitPrice' | 'optionsPrice' | 'totalPrice'
  > & {
    uniqueId: string
    options: Pick<IOption, 'id' | 'externalCode' | 'quantity' | 'unitPrice'>
  }
  [OrderPatched.EDIT_ITEMS]: Pick<
    IItem,
    'id' | 'externalCode' | 'unitPrice'
  > & {
    changes: {
      optionsChanges: Array<{
        changeType: ChangeType
        options: Array<{
          id: string
          externalCode: string
          quantity: number | IChanged
          unitPrice: number
        }>
      }>
      quantity: IChanged
      unit: IChanged<string>
    }
    optionsPrice: IChanged
    totalPrice: IChanged
  }
}

interface IChange<T extends OrderPatched = OrderPatched.EDIT_ITEMS> {
  changeType: T
  items: IItemChanged[T]
}

interface IFoodMetadata extends Record<IEventKeys, unknown> {
  DELIVERY_DROP_CODE_REQUESTED: { CODE: string }
  ASSIGN_DRIVER: { workerPhone: string; workerName: string }
  DELIVERY_ADDRESS_CHANGE_REQUESTED: { address: IDeliveryAddress }
  REQUEST_DRIVER_FAILED: { rejectReaseon: RequestDriverFailed }
  ORDER_PATCHED: {
    changes: Array<IChange>
    total: { subtotal: IChanged }
    payments: IPayments
  }
}

interface IFoodEvent<T extends IEventKeys = 'PLACED'> {
  id: string
  code: IFoodEvents
  fullCode: T
  orderId: string
  merchantId: string
  createdAt: string // DATE
  metadata: IFoodMetadata[T]
}

export type { IFoodEvent, IChange, IFoodMetadata }
