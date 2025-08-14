import { toast } from 'react-toastify'

import { Button } from 'components/Buttons'

import { Order } from 'dtos'
import { IssueInvoice } from 'services/api'

interface Props {
  order: Order
  onUpdate: (order: Order) => void
}

export function IssueInvoiceButton({ order, onUpdate }: Props) {
  const onHandle = async () => {
    const id = toast.loading('Lançando NF...')

    const service = new IssueInvoice({ order_id: order.id })

    const result = await service.execute()

    toast.dismiss(id)

    if (result.isRight()) {
      toast.success('NF lançada com sucesso!')
      onUpdate({
        ...order,
        metadata: {
          ...order.metadata,
          invoice_issued: true
        }
      })
    } else if (result.isLeft()) {
      const [message, ...infos] = result.value.toFormattedToast()

      toast.error(message, {
        data: result.value,
        onClick: () => {
          navigator.clipboard.writeText(result.value.toFormattedJSON())
          toast.info('Erro copiado para a área de transferência')
        }
      })

      infos.forEach((info) => {
        toast.error(info)
      })
    }
  }

  // Ocultar em status específicos
  if (
    [
      'DRAFT',
      'PENDING_PAYMENT',
      'PROCESSING_PAYMENT',
      'PENDING',
      'CANCELLED'
    ].includes(order.status)
  ) {
    return null
  }

  // Ocultar se invoice_status for CANCELLED ou ISSUED
  if (
    order.invoice_status === 'CANCELLED' ||
    order.invoice_status === 'ISSUED'
  ) {
    return null
  }

  return (
    <Button variant="bordered" className="ml-4" onPress={onHandle}>
      Lançar NF
    </Button>
  )
}
