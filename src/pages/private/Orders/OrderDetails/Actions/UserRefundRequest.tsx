import { toast } from 'react-toastify'

import { Button } from 'components/Buttons'

import { Order, OrderEvent } from 'dtos'
import { AcceptDispute, RejectDispute } from 'services/api'
import { Checkbox, Drawer, Input } from 'components'
import { useCallback, useEffect, useState } from 'react'
import { useNotify } from 'context/notify'
import { Amount } from 'utils'
import { IRefundProduct } from 'dtos/models/opendelivery'

interface Props {
  order: Order
  onUpdate: (order: Order) => void
}

interface RefundMetadata {
  money?: number
  currency?: string
  partRefund?: number
  refundProducts?: IRefundProduct[]
  afterSaleOrderId?: number
}

type OpenDeliveryOrderEvent = Omit<OrderEvent, 'metadata'> & {
  metadata?: RefundMetadata
}

export function UserRefundRequest({ order, onUpdate }: Props) {
  const { remove } = useNotify()
  const [event, setEvent] = useState<OpenDeliveryOrderEvent | null>(null)
  const [mode, setMode] = useState<'accept' | 'reject' | null>(null)
  const [rejectReason, setRejectReason] = useState('')

  const onHandle = useCallback(async () => {
    if (!event || !event.external_id) return

    if (!mode) {
      toast.error('Selecione uma ação!')

      return
    }

    if (mode === 'reject' && !rejectReason.trim()) {
      toast.error('Necessário informar o motivo da recusa')

      return
    }

    let service

    if (mode === 'accept') {
      service = new AcceptDispute({
        dispute_id: event.external_id,
        order_id: order.id
      })
    } else {
      service = new RejectDispute({
        dispute_id: event.external_id,
        order_id: order.id,
        reason: rejectReason.trim()
      })
    }

    const toastId = toast.loading('Enviando dados...')

    const result = await service.execute()

    toast.dismiss(toastId)

    if (result.isRight()) {
      toast.success('Solicitação enviada com sucesso!')
      onUpdate({
        ...order,
        events: order.events.map((e) =>
          e.id === event.id ? { ...e, processed: true } : e
        )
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
  }, [event, mode, rejectReason, onUpdate, order])

  useEffect(() => {
    const evt = order.events.find(
      (e) => !e.processed && String(e.code) === 'URR'
    )

    if (evt) {
      setEvent(evt as OpenDeliveryOrderEvent)
      remove(evt.id)
    } else {
      setEvent(null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order])

  if (!event) return null

  const metadata = event.metadata

  const refundAmount = metadata?.money
    ? new Amount({ amount: metadata.money, isInteger: true })
    : null

  const partialRefundAmount = metadata?.partRefund
    ? new Amount({ amount: metadata.partRefund, isInteger: true })
    : null

  return (
    <Drawer
      title={`Solicitação de reembolso - Pedido ${
        order.display_id || order.client_name
      }`}
      isOpen
      onOpenChange={() => {}}
      onClose={() => {}}
      onSubmit={onHandle}
      footer={(onSubmit) => (
        <Button variant="bordered" onPress={onSubmit}>
          Enviar!
        </Button>
      )}
    >
      <div>
        <p className="text-center">
          Foi solicitado um reembolso para o pedido{' '}
          <strong>{order.display_id || order.client_name}</strong>
        </p>

        <br />

        {refundAmount && (
          <p>
            <strong>Valor solicitado:</strong> {refundAmount.formatted}
          </p>
        )}

        {partialRefundAmount && (
          <p>
            <strong>Reembolso parcial:</strong> {partialRefundAmount.formatted}
          </p>
        )}

        {metadata?.refundProducts && metadata.refundProducts.length > 0 && (
          <>
            <br />
            <p className="mb-2">
              <strong>Produtos para reembolso:</strong>
            </p>
            <div className="rounded border-1 p-3">
              {metadata.refundProducts.map((product, index) => {
                const productRefundAmount = new Amount({
                  amount: product.refundPrice,
                  isInteger: true
                })

                return (
                  <div
                    key={`${product.id}-${index}`}
                    className="mb-2 flex justify-between border-b pb-2 last:mb-0 last:border-b-0 last:pb-0"
                  >
                    <div>
                      <p className="font-medium">{product.name}</p>
                      <p className="text-sm text-gray-500">
                        Qtd: {product.refundCount} de {product.count}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">
                        {productRefundAmount.formatted}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}

        <br />

        <p className="mb-3">Escolha uma das opções abaixo para responder:</p>

        <div className="mb-3 flex flex-col border-1 p-3">
          <Checkbox
            checked={mode === 'accept'}
            onValueChange={(state) => setMode(state ? 'accept' : null)}
          >
            Aceitar reembolso
          </Checkbox>
        </div>

        <div className="mb-3 flex flex-col border-1 p-3">
          <Checkbox
            checked={mode === 'reject'}
            onValueChange={(state) => {
              setMode(state ? 'reject' : null)

              if (!state) setRejectReason('')
            }}
          >
            Recusar reembolso
          </Checkbox>

          <Input
            className="my-0 mt-2 w-auto"
            disabled={mode !== 'reject'}
            placeholder="Descreva o motivo da recusa"
            value={rejectReason}
            onValueChange={setRejectReason}
          />
        </div>
      </div>
    </Drawer>
  )
}
