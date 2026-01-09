import { CouponsList } from '../CouponsList'

type CouponTypeEnum =
  | 'FREE_SHIPPING'
  | 'PERCENTAGE'
  | 'FIXED_AMOUNT'
  | 'PERCENT_SHIPPING'
  | 'FIXED_SHIPPING'

interface CouponLine {
  coupon_id: string
  code: string
  name: string
  type: CouponTypeEnum
  total?: number
}

interface DiscountsStepProps {
  companyId?: string
  coupons: CouponLine[]
  onChange: (coupons: CouponLine[]) => void
}

export function DiscountsStep({
  companyId,
  coupons,
  onChange
}: DiscountsStepProps) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="mb-1 text-lg font-semibold">Cupons de Desconto</h2>
        <p className="text-sm text-default-500">
          Adicione cupons de desconto ao pedido (opcional)
        </p>
      </div>

      <CouponsList
        companyId={companyId}
        coupons={coupons}
        onChange={onChange}
      />
    </div>
  )
}
