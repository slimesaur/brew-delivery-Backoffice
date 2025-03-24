import { toast } from 'react-toastify'

import { Button } from 'components/Buttons'

import { Order } from 'dtos'
import { StartOrderPreparation } from 'services/api'

interface Props {
  order: Order
  onUpdate: (order: Order) => void
}

export function StartOrderPreparationButton({ order, onUpdate }: Props) {
  const onHandle = async () => {
    const id = toast.loading('Iniciando preparação...')

    const service = new StartOrderPreparation({ order_id: order.id })

    const result = await service.execute()

    toast.dismiss(id)

    if (result.isRight()) {
      toast.success('Preparação iniciada com sucesso!')
      onUpdate({
        ...order,
        metadata: {
          ...(order.metadata || {}),
          start_preparation: true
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

  if (order.status !== 'APPROVED' || order.metadata?.start_preparation)
    return null

  return (
    <Button
      variant="bordered"
      color="warning"
      className="ml-4"
      onPress={onHandle}
    >
      Iniciar Preparação
    </Button>
  )
}
