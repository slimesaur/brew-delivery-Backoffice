import {
  IfoodPaymentMethod,
  Order,
  Payment as IPayment,
  PaymentMethodText
} from 'dtos'
import { useCallback } from 'react'
import { Amount } from 'utils'

interface Props {
  order: Order
}

export function Payments({ order }: Props) {
  const renderPayment = useCallback((payment: IPayment) => {
    const value = new Amount({ amount: payment.amount })
    const lines: string[] = []

    if (payment.method === 'IFOOD') {
      const method = (payment.metadata?.method || 'OTHER') as string

      if (payment.status === 'FINISHED') {
        lines.push('Pago via Ifood')
      } else {
        lines.push('Cobrar na entrega')
      }

      lines.push(IfoodPaymentMethod[method] || IfoodPaymentMethod.OTHER)

      if (payment.metadata?.brandCard) {
        lines.push(payment.metadata.brandCard)
      }

      if (payment.metadata?.changeFor) {
        const changeFor = new Amount({ amount: payment.metadata.changeFor })
        lines.push(`Troco para ${changeFor.formatted}`)
      }
    } else {
      lines.push(PaymentMethodText[payment.method])
    }

    return (
      <span
        className="flex flex-row justify-between uppercase"
        key={payment.id}
      >
        <div>{lines.join(' - ')}</div>
        <strong>{value.formatted}</strong>
      </span>
    )
  }, [])

  return (
    <div>
      <strong>Formas de pagamento</strong>
      <br />
      {order?.payments?.length ? (
        order.payments.map((payment) => renderPayment(payment))
      ) : (
        <p>Não há pagamentos para este pedido.</p>
      )}
    </div>
  )
}
