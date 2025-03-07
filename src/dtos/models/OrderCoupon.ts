import { CouponType } from './Coupon'

export interface OrderCoupon {
  id: string
  coupon_id: string
  coupon_code?: string
  type: CouponType
  applied_by: string
  total: number
  created_at: Date
}
