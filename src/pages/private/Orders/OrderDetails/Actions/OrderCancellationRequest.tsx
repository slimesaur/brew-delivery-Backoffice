import { toast } from 'react-toastify'

import { Button } from 'components/Buttons'

import { Order, OrderEvent } from 'dtos'
import { AcceptDispute, RejectDispute } from 'services/api'
import { Checkbox, Drawer, Input } from 'components'
import { useCallback, useEffect, useState } from 'react'
import { useNotify } from 'context/notify'
import { CancellationReasonCode } from 'dtos/models/opendelivery'

interface Props {
  order: Order
  onUpdate: (order: Order) => void
}

const CANCELLATION_REASON_LABELS: Record<CancellationReasonCode, string> = {
  SYSTEMIC_ISSUES: 'Problemas sistêmicos',
  DUPLICATE_APPLICATION: 'Pedido duplicado',
  UNAVAILABLE_ITEM: 'Item indisponível',
  RESTAURANT_WITHOUT_DELIVERY_PERSON: 'Restaurante sem entregador',
  OUTDATED_MENU: 'Cardápio desatualizado',
  ORDER_OUTSIDE_THE_DELIVERY_AREA: 'Pedido fora da área de entrega',
  BLOCKED_CUSTOMER: 'Cliente bloqueado',
  OUTSIDE_DELIVERY_HOURS: 'Fora do horário de entrega',
  INTERNAL_DIFFICULTIES_OF_THE_RESTAURANT:
    'Dificuldades internas do restaurante',
  RISK_AREA: 'Área de risco',
  DELIVERY_PROBLEM: 'Problema na entrega',
  CONSUMER_CANCELLATION_REQUESTED: 'Cancelamento solicitado pelo consumidor',
  OTHER_CANCELLATION_REASON: 'Outro motivo de cancelamento',
  INSUFFICIENT_DISHES: 'Pratos insuficientes',
  SUSPENSION_OF_BUSINESS: 'Suspensão do negócio',
  INSUFFICIENT_MANPOWER: 'Mão de obra insuficiente',
  OTHERS: 'Outros'
}

interface CancellationMetadata {
  code?: CancellationReasonCode
  reason?: string
  cancelledBy?: string
}

type OpenDeliveryOrderEvent = Omit<OrderEvent, 'metadata'> & {
  metadata?: CancellationMetadata
}

export function OrderCancellationRequest({ order, onUpdate }: Props) {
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
      (e) => !e.processed && String(e.code) === 'OCR'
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
  const reasonCode = metadata?.code

  const reasonLabel = reasonCode
    ? CANCELLATION_REASON_LABELS[reasonCode] || reasonCode
    : 'Não informado'

  return (
    <Drawer
      title={`Solicitação de cancelamento - Pedido ${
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
          Foi solicitado o cancelamento do pedido{' '}
          <strong>{order.display_id || order.client_name}</strong>
        </p>

        <br />

        <p>
          <strong>Motivo:</strong> {reasonLabel}
        </p>

        {metadata?.reason && (
          <p>
            <strong>Descrição:</strong> {metadata.reason}
          </p>
        )}

        {metadata?.cancelledBy && (
          <p>
            <strong>Solicitado por:</strong> {metadata.cancelledBy}
          </p>
        )}

        <br />

        <p className="mb-3">Escolha uma das opções abaixo para responder:</p>

        <div className="mb-3 flex flex-col border-1 p-3">
          <Checkbox
            checked={mode === 'accept'}
            onValueChange={(state) => setMode(state ? 'accept' : null)}
          >
            Aceitar cancelamento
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
            Recusar cancelamento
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
