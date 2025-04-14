export interface OrderLine {
  company_id: string
  created_at: string
  discount: number
  fixed_discount: number
  id: string
  name: string
  order_id: string
  percentage_discount: number
  product_id: string
  quantity: number
  sku: string
  subtotal: number
  total: number
  unit_price: number
  metadata?: Record<string, any>
}
