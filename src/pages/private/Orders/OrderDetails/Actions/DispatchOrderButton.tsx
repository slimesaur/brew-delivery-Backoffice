import { toast } from 'react-toastify'

import { Button } from 'components/Buttons'

import { Order } from 'dtos'
import { DispatchOrder } from 'services/api'

interface Props {
  order: Order
  onUpdate: (order: Order) => void
}

export function DispatchOrderButton({ order, onUpdate }: Props) {
  const onHandle = async () => {
    const id = toast.loading('Despachando pedido...')

    const service = new DispatchOrder({ order_id: order.id })

    const result = await service.execute()

    toast.dismiss(id)

    if (result.isRight()) {
      toast.success('Pedido despachado com sucesso!')
      onUpdate({
        ...order,
        status: 'DELIVERING'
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

  if (order.status !== 'APPROVED' || !order.metadata?.mark_as_ready) return null

  return (
    <Button
      variant="bordered"
      color="success"
      className="ml-4"
      onPress={onHandle}
    >
      Despachar Pedido
    </Button>
  )
}
