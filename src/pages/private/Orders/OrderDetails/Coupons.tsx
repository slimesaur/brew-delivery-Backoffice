import { Order, OrderCoupon } from 'dtos'
import { IFoodBagMetadata, IFoodDetailMetadata } from 'dtos/models/ifood'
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
  DELIVERY_FEE_FREE_CART: 'Taxa de entrega grátis no carrinho'
}

export function Coupons({ order }: Props) {
  const renderCoupon = useCallback(
    (
      coupon:
        | OrderCoupon
        | IFoodDetailMetadata['benefits'][0]
        | IFoodBagMetadata['benefits'][0],
      index: number
    ) => {
      const lines: Array<{ texts: string[]; value: Amount }> = []

      if ('coupon_id' in coupon) {
        const value = new Amount({ amount: coupon.total })
        const texts = [coupon.coupon_code || 'Cupom', coupon.type]

        lines.push({
          texts,
          value
        })
      } else {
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
    if (order.metadata?.benefits) {
      return (order.metadata as IFoodBagMetadata | IFoodDetailMetadata).benefits
    }

    return order.coupons
  }, [order.coupons, order.metadata])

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
