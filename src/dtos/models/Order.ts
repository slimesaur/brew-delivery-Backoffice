import { OrderCoupon } from './OrderCoupon'
import { OrderEvent } from './OrderEvent'
import { OrderLine } from './OrderLine'
import { Payment } from './Payment'

export type OrderStatus =
  | 'DRAFT' // that is being created but not yet submitted.
  | 'PENDING_PAYMENT' // that is waiting for payment.
  | 'PROCESSING_PAYMENT' // that is being processed by the payment gateway.
  | 'PENDING' // that is waiting for approval.
  | 'APPROVED' // that has been approved.
  | 'REJECTED' // that has been rejected.
  | 'CANCELLED' // that has been cancelled.
  | 'DELIVERING' // that is being delivered.
  | 'FINISHED' // that has been delivered and finished.

export type OrderDeliveryStatus =
  | 'CREATED' // that has been created.
  | 'PENDING' // that is waiting for delivery.
  | 'ON_GOING' // that is being delivered.
  | 'DELIVERED' // that has been delivered.
  | 'CANCELLED' // that has been cancelled.
  | 'REJECTED' // that has been rejected.

export type OrderInvoiceStatus =
  | 'PENDING' // that is waiting for invoice.
  | 'PROCESSING' // that is being processed for invoice.
  | 'ISSUED' // that has been issued.
  | 'CANCELLED' // that has been cancelled.
  | 'ERROR' // that has an error in the invoice.

export type DeliveryType = 'DELIVERY' | 'INDOOR' | 'TAKEOUT' | 'DINE_IN'

export interface Order {
  id: string
  display_id?: string
  external_id?: string
  provider: string
  delivery_type?: DeliveryType
  status: OrderStatus
  delivery_status?: OrderDeliveryStatus
  created_at: string
  updated_at: string
  approved_at: string
  rejected_at: string
  cancelled_at: string
  delivered_at: string
  finished_at: string
  rejected_reason: string
  cancelled_reason: string
  company_id: string
  client_id: string
  created_by: string
  approved_by: string
  rejected_by: string
  cancelled_by: string
  latitude: string
  longitude: string
  delivery_address: string
  delivery_number: string
  delivery_postal_code: string
  delivery_complement: string
  delivery_instructions: string
  delivery_neighborhood: string
  delivery_city: string
  delivery_state: string
  delivery_country: string
  delivery_id: string
  invoice_status?: OrderInvoiceStatus
  invoice_id?: string
  invoice_issued_at?: string
  invoice_cancelled_at?: string
  localizer?: string

  client_name: string
  contact_phone: string
  recipient_name: string
  recipient_phone: string
  recipient_document: string
  observation: string
  app_version: string
  delivery_fee: number
  discount: number
  subtotal: number
  total: number
  metadata: Record<any, any>
  events: OrderEvent[]
  lines: OrderLine[]
  coupons: OrderCoupon[]
  payments: Payment[]
}
