import { Order, OrderCoupon } from 'dtos'
import { IFoodBagMetadata, IFoodDetailMetadata } from 'dtos/models/ifood'
import { useCallback, useMemo } from 'react'
import { Amount } from 'utils'

interface Props {
  order: Order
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
      const value = new Amount({ amount: 0 })
      const lines: string[] = []

      if ('coupon_id' in coupon) {
        value.set({ amount: coupon.total })
        lines.push(coupon.coupon_code || 'Cupom')
        lines.push(coupon.type)
      } else if (order.metadata?.type === 'GROCERY') {
        const parsed = coupon as IFoodBagMetadata['benefits'][0]
        lines.push(`Cupom do tipo ${parsed.target}`)

        parsed.sponsorships.forEach((sponsorship) => {
          lines.push('\n')

          const amount = new Amount({
            amount: sponsorship.amount.value
          })

          value.add(amount)

          lines.push(sponsorship.liability)
          lines.push(amount.formatted)
        })
      } else {
        const parsed = coupon as IFoodDetailMetadata['benefits'][0]
        lines.push(`Cupom do tipo ${parsed.target}`)

        if (parsed.campaign?.name) {
          lines.push(`${parsed.campaign.name}`)
        }

        value.set({ amount: parsed.value })

        parsed.sponsorshipValues?.forEach((sponsorship) => {
          lines.push('\n')

          const amount = new Amount({
            amount: sponsorship.value
          })

          lines.push(sponsorship.name)
          lines.push(sponsorship.description)
          lines.push(amount.formatted)
        })
      }

      return (
        <span
          className="flex flex-row justify-between uppercase"
          key={`${order.id}-c-${index}`}
        >
          <div>{lines.join(' - ')}</div>
          <strong>{value.formatted}</strong>
        </span>
      )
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
        <p>Não há pagamentos para este pedido.</p>
      )}
    </div>
  )
}
