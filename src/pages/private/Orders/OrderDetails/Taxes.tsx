import { Order } from 'dtos'
import { IFoodBagMetadata, IFoodDetailMetadata } from 'dtos/models/ifood'
import { IOtherFee } from 'dtos/models/opendelivery'
import { useMemo } from 'react'
import { Amount } from 'utils'

const OtherFeeTypeText: Record<IOtherFee['type'], string> = {
  DELIVERY_FEE: 'Taxa de entrega',
  SERVICE_FEE: 'Taxa de serviço',
  TIP: 'Gorjeta',
  OTHER: 'Outra taxa'
}

type Tax = {
  text: string
  value: string
}

interface Props {
  order: Order
}

export function Taxes({ order }: Props) {
  const taxes = useMemo<Tax[]>(() => {
    const taxes: Tax[] = []

    if (order.provider == 'IFOOD') {
      if (order.metadata?.type === 'GROCERY') {
        const metadata = order.metadata as IFoodBagMetadata

        metadata.fees.forEach((fee) => {
          fee.values?.forEach((value) => {
            taxes.push({
              text: value.type || '',
              value: new Amount({ amount: value.amount?.value || 0 }).formatted
            })
          })
        })

        taxes.push({
          text: 'Total de taxas',
          value: new Amount({ amount: metadata.additionalFees }).formatted
        })
      } else {
        const metadata = order.metadata as IFoodDetailMetadata

        metadata.fees.forEach((fee) => {
          taxes.push({
            text: fee.description,
            value: new Amount({ amount: fee.value }).formatted
          })
        })

        taxes.push({
          text: 'Total de taxas',
          value: new Amount({ amount: metadata.additionalFees }).formatted
        })
      }
    } else if (order.provider === 'OPENDELIVERY') {
      const fees = (order.metadata?.fees as IOtherFee[]) || []
      let totalFees = 0

      fees.forEach((fee) => {
        taxes.push({
          text: fee.name || OtherFeeTypeText[fee.type] || fee.type,
          value: new Amount({ amount: fee.price.value }).formatted
        })
        totalFees += fee.price.value
      })

      if (totalFees > 0) {
        taxes.push({
          text: 'Total de taxas',
          value: new Amount({ amount: totalFees }).formatted
        })
      }
    }

    return taxes
  }, [order])

  return taxes.map((tax, index) => (
    <span
      key={`${order.id}-${index}`}
      className="flex flex-row justify-between uppercase"
    >
      <p>{tax.text}</p>
      <strong>{tax.value}</strong>
    </span>
  ))
}
