import { toast } from 'react-toastify'

import { Button } from 'components/Buttons'

import { Order } from 'dtos'
import { CompleteOrder } from 'services/api'

interface Props {
  order: Order
  onUpdate: (order: Order) => void
}

export function CompleteOrderButton({ order, onUpdate }: Props) {
  const onHandle = async () => {
    const id = toast.loading('Finalizando pedido...')

    const service = new CompleteOrder({ order_id: order.id })

    const result = await service.execute()

    toast.dismiss(id)

    if (result.isRight()) {
      toast.success('Pedido finalizado com sucesso!')
      onUpdate({
        ...order,
        status: 'FINISHED'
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

  if (order.status !== 'DELIVERING') return null

  return (
    <Button
      variant="bordered"
      color="success"
      className="ml-4"
      onPress={onHandle}
    >
      Finalizar Pedido
    </Button>
  )
}
