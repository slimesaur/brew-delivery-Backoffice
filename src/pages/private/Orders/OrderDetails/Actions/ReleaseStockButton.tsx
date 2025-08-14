import { toast } from 'react-toastify'

import { Button } from 'components/Buttons'

import { Order } from 'dtos'
import { ReleaseStock } from 'services/api'

interface Props {
  order: Order
  onUpdate: (order: Order) => void
}

export function ReleaseStockButton({ order, onUpdate }: Props) {
  const onHandle = async () => {
    const id = toast.loading('Lançando estoque...')

    const service = new ReleaseStock({ order_id: order.id })

    const result = await service.execute()

    toast.dismiss(id)

    if (result.isRight()) {
      toast.success('Estoque lançado com sucesso!')
      onUpdate({
        ...order,
        metadata: {
          ...order.metadata,
          stock_released: true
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

  // Ocultar quando todos os lines têm blingDepositId preenchido
  const allLinesHaveBlingId = order.lines.every(
    (line) => line.metadata?.blingDepositId
  )

  if (allLinesHaveBlingId) return null

  if (order.metadata?.stock_released) return null

  return (
    <Button variant="bordered" className="ml-4" onPress={onHandle}>
      Lançar Estoque
    </Button>
  )
}
