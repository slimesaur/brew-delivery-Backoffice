import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'

import { Order } from 'dtos'
import { ListCancellationReasons, rejectOrder } from 'services/api'

import { Drawer, Input, Button } from 'components'
import { useNotify } from 'context/notify'

interface Props {
  order: Order
  onUpdate: (order: Order) => void
}

export function RejectButton({ order, onUpdate }: Props) {
  const { remove } = useNotify()
  const [isOpen, setIsOpen] = useState(false)
  const [loadingReasons, setLoadingReasons] = useState(false)

  const [reasons, setReasons] = useState<
    { cancelCodeId: string; description: string }[]
  >([])
  const [selectedReason, setSelectedReason] = useState<string | null>(null)
  const [manualReason, setManualReason] = useState<string>('')
  const [isManualInput, setIsManualInput] = useState(false)

  useEffect(() => {
    if (isOpen) {
      if (order.provider !== 'BACKOFFICE') {
        setLoadingReasons(true)
        const listService = new ListCancellationReasons({ order_id: order.id })

        listService.execute().then((result) => {
          setLoadingReasons(false)

          if (result.isRight()) {
            setReasons(result.value)
          } else {
            toast.error('Erro ao buscar motivos de cancelamento.')
          }
        })
      }
    }
  }, [order.provider, order.id, isOpen])

  const onSubmit = async () => {
    remove(order.id)

    if (!selectedReason && !isManualInput) {
      return toast.error('Selecione um motivo de cancelamento.')
    }

    if (isManualInput && !manualReason.trim()) {
      return toast.error('Digite um motivo de cancelamento.')
    }

    const reason = isManualInput
      ? manualReason.trim()
      : reasons.find((r) => r.cancelCodeId === selectedReason)?.description ||
        ''

    const cancellationCode = isManualInput
      ? reasons.find((r) => r.cancelCodeId === '501')?.cancelCodeId || '501'
      : selectedReason!

    const id = toast.loading('Cancelando pedido...')

    const cancelService = new rejectOrder({
      order_id: order.id,
      reason,
      cancellationCode
    })

    const cancelResult = await cancelService.execute()

    toast.dismiss(id)

    if (cancelResult.isRight()) {
      toast.success('Pedido cancelado com sucesso!')
      onUpdate({
        ...order,
        status: 'CANCELLED'
      })
      setIsOpen(false)
    } else if (cancelResult.isLeft()) {
      const [message, ...infos] = cancelResult.value.toFormattedToast()

      toast.error(message, {
        data: cancelResult.value,
        onClick: () => {
          navigator.clipboard.writeText(cancelResult.value.toFormattedJSON())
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
    <>
      <Button
        variant="bordered"
        color="danger"
        className="ml-4"
        onPress={() => setIsOpen(true)}
      >
        Rejeitar Pedido
      </Button>

      <Drawer
        title="Confirmar Cancelamento"
        isOpen={isOpen}
        onOpenChange={() => setIsOpen(false)}
        onClose={() => setIsOpen(false)}
        footer={() => (
          <div className="mt-4 flex justify-end">
            <Button
              variant="bordered"
              color="danger"
              className="mr-2"
              onPress={() => setIsOpen(false)}
            >
              Cancelar
            </Button>
            <Button variant="solid" color="danger" onPress={onSubmit}>
              Confirmar Cancelamento
            </Button>
          </div>
        )}
      >
        <>
          <p className="mb-2 flex self-start font-semibold">
            Selecione um motivo:
          </p>

          {loadingReasons ? (
            <p>Carregando motivos...</p>
          ) : (
            <>
              {reasons.length ? (
                <div className="flex flex-col gap-2">
                  {reasons.map((reason) => (
                    <Button
                      key={reason.cancelCodeId}
                      variant={
                        selectedReason === reason.cancelCodeId
                          ? 'solid'
                          : 'bordered'
                      }
                      color="primary"
                      onPress={() => {
                        setSelectedReason(reason.cancelCodeId)
                        setIsManualInput(false)
                      }}
                    >
                      {reason.description}
                    </Button>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">
                  Nenhum motivo de cancelamento disponível.
                </p>
              )}

              <Button
                variant={isManualInput ? 'solid' : 'bordered'}
                color="warning"
                className="mt-2"
                onPress={() => {
                  setIsManualInput(true)
                  setSelectedReason(null)
                }}
              >
                Outro motivo
              </Button>

              {isManualInput && (
                <Input
                  isRequired
                  name="manualReason"
                  label="Digite o motivo"
                  value={manualReason}
                  onChange={(e) => setManualReason(e.target.value)}
                  description="Informe um motivo para o cancelamento"
                  className="mt-2"
                />
              )}
            </>
          )}
        </>
      </Drawer>
    </>
  )
}
