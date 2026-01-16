import { Order, OrderCoupon } from 'dtos'
import { IFoodBagMetadata, IFoodDetailMetadata } from 'dtos/models/ifood'
import { IDiscount } from 'dtos/models/opendelivery'
import { useCallback, useMemo } from 'react'
import { Amount } from 'utils'

interface Props {
  order: Order
}

const Target: Record<string, string> = {
  CART: 'Carrinho',
  DELIVERY: 'Entrega',
  DELIVERY_FEE: 'Taxa de entrega',
  DELIVERY_FEE_FREE: 'Taxa de entrega grátis',
  DELIVERY_FEE_FREE_CART: 'Taxa de entrega grátis no carrinho',
  ITEM: 'Item'
}

export function Coupons({ order }: Props) {
  const renderCoupon = useCallback(
    (
      coupon:
        | OrderCoupon
        | IFoodDetailMetadata['benefits'][0]
        | IFoodBagMetadata['benefits'][0]
        | IDiscount,
      index: number
    ) => {
      const lines: Array<{ texts: string[]; value: Amount }> = []

      if ('coupon_id' in coupon) {
        // OrderCoupon interno
        const value = new Amount({ amount: coupon.total })
        const texts = [coupon.coupon_code || 'Cupom', coupon.type]

        lines.push({
          texts,
          value
        })
      } else if (
        'amount' in coupon &&
        'target' in coupon &&
        !('sponsorships' in coupon)
      ) {
        // Open Delivery IDiscount - usa 'amount' ao invés de 'value'
        const parsed = coupon as IDiscount
        const textBase = `Desconto ${Target[parsed.target] ?? parsed.target}`

        if (parsed.sponsorshipValues && parsed.sponsorshipValues.length > 0) {
          parsed.sponsorshipValues.forEach((sponsorship) => {
            const value = new Amount({ amount: sponsorship.amount.value })

            if (!value.float) return

            const texts = [
              textBase,
              sponsorship.name,
              sponsorship.discountCode
            ].filter(Boolean) as string[]

            lines.push({
              texts,
              value
            })
          })
        } else {
          // Desconto sem sponsorship
          const value = new Amount({ amount: parsed.amount.value })

          if (value.float) {
            lines.push({
              texts: [textBase],
              value
            })
          }
        }
      } else {
        // iFood benefits
        if (
          order.metadata?.type === 'GROCERY' &&
          (coupon as any)?.sponsorships
        ) {
          const parsed = coupon as IFoodBagMetadata['benefits'][0]

          const textBase = `Cupom do tipo ${
            Target[parsed.target] ?? parsed.target
          }`

          parsed.sponsorships.forEach((sponsorship) => {
            const value = new Amount({
              amount: sponsorship.amount.value,
              isInteger: true
            })

            if (!value.float) return

            const texts = [textBase, sponsorship.liability]

            lines.push({
              texts,
              value
            })
          })
        } else {
          const parsed = coupon as IFoodDetailMetadata['benefits'][0]

          const textBase = [
            `Cupom do tipo ${Target[parsed.target] ?? parsed.target}`
          ]

          if (parsed.campaign?.name) {
            textBase.push(`${parsed.campaign.name}`)
          }

          parsed.sponsorshipValues?.forEach((sponsorship) => {
            const value = new Amount({
              amount: sponsorship.value
            })

            if (!value.float) return

            const texts = [...textBase, sponsorship.description]

            lines.push({
              texts,
              value
            })
          })
        }
      }

      if (lines.length === 0) return null

      return lines.map((line, i) => (
        <span
          id={`${order.id}-c-${index}-${i}`}
          className="flex flex-row justify-between uppercase"
          key={`${order.id}-c-${index}-${i}`}
        >
          <p>{line.texts.join(' - ')}</p>
          <strong>{line.value.formatted}</strong>
        </span>
      ))
    },
    [order.id, order.metadata?.type]
  )

  const coupons = useMemo(() => {
    // Open Delivery discounts
    if (order.provider === 'OPENDELIVERY' && order.metadata?.discounts) {
      return order.metadata.discounts as IDiscount[]
    }

    // iFood benefits
    if (order.metadata?.benefits) {
      return (order.metadata as IFoodBagMetadata | IFoodDetailMetadata).benefits
    }

    return order.coupons
  }, [order.coupons, order.metadata, order.provider])

  return (
    <div>
      <strong>Cupons usados</strong>
      <br />
      {coupons?.length ? (
        coupons.map((coupon, index) => renderCoupon(coupon, index))
      ) : (
        <></>
      )}
    </div>
  )
}
