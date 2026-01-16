export type PaymentStatus = 'PENDING' | 'FINISHED' | 'CANCELLED' | 'FAILED'
export type PaymentMethod =
  | 'CREDIT_CARD'
  | 'PIX'
  | 'ON_DELIVERY'
  | 'IFOOD'
  | 'OPENDELIVERY'

export interface Payment {
  id: string
  order_id: string
  company_id: string
  status: PaymentStatus
  method: PaymentMethod
  payment_id?: string
  card_id?: string | null
  amount: number
  updated_at: string
  created_at: string
  metadata: Record<string, any>
}
