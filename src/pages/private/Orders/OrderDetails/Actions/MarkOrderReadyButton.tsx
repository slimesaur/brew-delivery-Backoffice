import { toast } from 'react-toastify'

import { Button } from 'components/Buttons'

import { Order } from 'dtos'
import { MarkOrderReady } from 'services/api'

interface Props {
  order: Order
  onUpdate: (order: Order) => void
}

export function MarkOrderReadyButton({ order, onUpdate }: Props) {
  const onHandle = async () => {
    const id = toast.loading('Marcando pedido como pronto...')

    const service = new MarkOrderReady({ order_id: order.id })

    const result = await service.execute()

    toast.dismiss(id)

    if (result.isRight()) {
      toast.success('Pedido marcado como pronto!')
      onUpdate({
        ...order,
        metadata: {
          ...(order.metadata || {}),
          mark_as_ready: true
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

  if (
    order.status !== 'APPROVED' ||
    order?.metadata?.mark_as_ready ||
    !order.metadata?.start_preparation
  )
    return null

  return (
    <Button
      variant="bordered"
      color="primary"
      className="ml-4"
      onPress={onHandle}
    >
      Marcar como Pronto
    </Button>
  )
}
