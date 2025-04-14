import { toast } from 'react-toastify'

import { Button } from 'components/Buttons'

import { Order } from 'dtos'
import { AcceptOrder } from 'services/api'
import { useNotify } from 'context/notify'

interface Props {
  order: Order
  onUpdate: (order: Order) => void
}

export function AcceptButton({ order, onUpdate }: Props) {
  const { remove } = useNotify()

  const onHandle = async () => {
    const id = toast.loading('Atualizando pedido...')
    remove(order.id)

    const service = new AcceptOrder({
      order_id: order.id
    })

    const result = await service.execute()

    toast.dismiss(id)

    if (result.isRight()) {
      toast.success('pedido atualizada com sucesso!')
      onUpdate({
        ...order,
        status: 'APPROVED'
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
    !['DRAFT', 'PENDING_PAYMENT', 'PROCESSING_PAYMENT', 'PENDING'].includes(
      order.status
    )
  )
    return null

  return (
    <Button
      variant="bordered"
      color="success"
      className="ml-4"
      onPress={onHandle}
    >
      Aceitar pedido
    </Button>
  )
}
