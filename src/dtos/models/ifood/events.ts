import {
  ChangeType,
  IFoodEvents,
  NegotiationReasons,
  OrderPatched,
  RequestDriverFailed
} from './enums'
import { IDeliveryAddress, IPayments, IItem, IOption } from './ifood'

type IEventKeys = `${IFoodEvents}`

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
  DDCR: { CODE: string }
  ADR: { workerPhone: string; workerName: string }
  DAR: { address: IDeliveryAddress }
  RDF: { rejectReaseon: RequestDriverFailed }
  OPA: {
    changes: Array<IChange>
    total: { subtotal: IChanged }
    payments: IPayments
  }
  HSD: {
    disputeId: string
    action:
      | 'CANCELLATION'
      | 'PARTIAL_CANCELLATION'
      | 'PROPOSED_AMOUNT_REFUND'
      | 'VOID'
    message: string
    parentDisputeId?: string
    alternatives: Array<
      | {
          id: string
          type: 'BENEFIT'
          metadata: {
            maxAmount: {
              value: string
              currency: string
            }
          }
        }
      | {
          id: string
          type: 'REFUND'
          maxAmount: {
            value: string
            currency: string
          }
        }
      | {
          id: string
          type: 'ADDITIONAL_TIME'
          metadata: {
            allowedsAdditionalTimeReasons: Array<
              keyof typeof NegotiationReasons
            >
            allowedsAdditionalTimeInMinutes: number[]
          }
        }
    >
    expiresAt: string
    createdAt: string
    handshakeType:
      | 'AFTER_DELIVERY'
      | 'DELAY'
      | 'PREPARATION_TIME'
      | 'AFTER_DELIVERY_PARTIALLY'
    handshakeGroup: 'CUSTOMER_ORDER_SUPPORT'
    timeoutAction: 'ACCEPT_CANCELLATION' | 'REJECT_CANCELLATION' | 'VOID'
    metadata?: {
      action?: string
      item?: {
        id: string
        uniqueId: string
        externalCode: string
        quantity: number
        index: number
        amount: number
        reason?: string
      }[]
      garnishItems?: {
        id: string
        parentUniqueId: string
        externalCode: string
        quantity: number
        index: number
        amount: number
        reason?: string
      }[]
      evidences?: {
        url: string
        contentType: string
      }[]
      acceptCancellationReasons?: Array<keyof typeof NegotiationReasons>
    }
  }
}

interface IFoodEvent<T extends IEventKeys = 'PLC'> {
  id: string
  code: IFoodEvents
  fullCode: T
  orderId: string
  merchantId: string
  createdAt: string // DATE
  metadata: IFoodMetadata[T]
}

export type { IFoodEvent, IChange, IFoodMetadata }
