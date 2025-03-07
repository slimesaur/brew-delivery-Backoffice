import { CouponType } from 'dtos/models'

export const CouponTypeText: Record<CouponType, string> = {
  FIXED: 'Valor na compra',
  FREE_SHIPPING: 'Frete grátis',
  FIXED_SHIPPING: 'Valor na taxa de entrega',
  PERCENTAGE: 'Porcentagem na compra',
  PERCENT_SHIPPING: 'Porcentagem na entrega'
}
