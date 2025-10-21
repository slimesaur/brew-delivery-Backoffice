export type CouponType =
  | 'FIXED'
  | 'PERCENTAGE'
  | 'FREE_SHIPPING'
  | 'PERCENT_SHIPPING'
  | 'FIXED_SHIPPING'

export interface Coupon {
  id: string
  name: string
  code: string
  active: boolean
  type: CouponType
  description: string
  fixed_value: number
  percentage_value: number
  is_percentage: boolean
  is_fixed: boolean
  is_single_use: boolean
  limit_of_uses: number
  total_of_used: number
  minimum_order_value: number
  minimum_orders: number
  max_discount: number
  expires_at?: Date
  deleted_at?: Date
  created_at: Date
  updated_at: Date
  company_id?: string
  company_name?: string
  users?: { id: string; name: string }[]
  categories?: { id: string; name: string }[]
  products?: { id: string; name: string }[]
}
