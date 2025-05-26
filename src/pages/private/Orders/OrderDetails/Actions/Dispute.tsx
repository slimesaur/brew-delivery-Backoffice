import { toast } from 'react-toastify'

import { Button } from 'components/Buttons'

import { Order, OrderEvent } from 'dtos'
import { AcceptDispute, AlternativeDispute, RejectDispute } from 'services/api'
import { Checkbox, Drawer, Input } from 'components'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Amount, DateFormats, formatDate } from 'utils'
import { IFoodMetadata, NegotiationReasons } from 'dtos/models/ifood'
import { Chip } from '@heroui/react'
import { useNotify } from 'context/notify'

interface Props {
  order: Order
  onUpdate: (order: Order) => void
}

const CANCEL_ACTIONS = {
  CANCELLATION: 'CANCELAMENTO',
  PARTIAL_CANCELLATION: 'CANCELAMENTO PARCIAL',
  PROPOSED_AMOUNT_REFUND: 'VALOR DE REEMBOLSO PROPOSTO',
  VOID: 'CANCELAMENTO'
}

const ALTERNATIVES = {
  REFUND: 'REEMBOLSO',
  BENEFIT: 'BENEFÍCIO',
  ADDITIONAL_TIME: 'SOLICITAR TEMPO EXTRA'
}

const getMaxValue = (alternative: IFoodMetadata['HSD']['alternatives'][0]) => {
  if (alternative?.type === 'ADDITIONAL_TIME') return 0

  let maxAmount

  if ('metadata' in alternative) maxAmount = alternative?.metadata?.maxAmount
  else maxAmount = alternative?.maxAmount

  return Number(maxAmount?.value || 0)
}

const getCurrency = (alternative: IFoodMetadata['HSD']['alternatives'][0]) => {
  if (alternative?.type === 'ADDITIONAL_TIME') return 'BRL'

  let maxAmount

  if ('metadata' in alternative) maxAmount = alternative?.metadata?.maxAmount
  else maxAmount = alternative?.maxAmount

  return maxAmount?.currency || 'BRL'
}

export function Dispute({ order, onUpdate }: Props) {
  const { remove } = useNotify()
  const [event, setEvent] = useState<OrderEvent<'HSD'> | null>(null)

  const [values, setValues] = useState<
    Record<string, { active: boolean; value: any }>
  >({})

  const onHandle = useCallback(async () => {
    if (!event) return

    const activesKeys = Object.keys(values).filter((key) => values[key]?.active)

    if (!activesKeys.length || activesKeys.length > 1) {
      toast.error('Selecione apenas uma ação!')

      return
    }

    const [mode, id] = activesKeys[0].split('_')
    const value = values[activesKeys[0]]?.value

    let service

    if (mode === 'reject') {
      if (!value) {
        toast.error('Necessário informar o motivo da recusa')

        return
      }
      service = new RejectDispute({
        dispute_id: event.metadata!.metadata.disputeId,
        order_id: order.id,
        reason: value
      })
    } else if (mode === 'accept') {
      service = new AcceptDispute({
        dispute_id: event.metadata!.metadata.disputeId,
        order_id: order.id,
        data: value
          ? {
              reason: value,
              detailReason:
                NegotiationReasons[value as keyof typeof NegotiationReasons] ||
                NegotiationReasons.OTHER_REASONS
            }
          : undefined
      })
      // call service to accept
    } else if (mode === 'alternative') {
      const alternative = event.metadata?.metadata?.alternatives.find(
        (alternative) => alternative.id === id
      )

      if (!alternative) {
        toast.error('Alternativa inválida!')

        return
      }

      let data

      if (alternative.type === 'ADDITIONAL_TIME') {
        if (!value.time) {
          toast.error('Selecione um tempo extra!')

          return
        }

        if (!value.reason) {
          toast.error('Selecione um motivo!')

          return
        }

        data = {
          additionalTimeInMinutes: value.time,
          additionalTimeReason: value.reason
        }
      } else {
        const amount = new Amount({ amount: value })

        if (amount.float < 0) {
          toast.error('Informe um valor válido para o reembolso!')

          return
        }

        const max = new Amount({
          amount: getMaxValue(alternative),
          isInteger: true
        })

        if (amount.float > max.float) {
          toast.error(`O valor máximo para o reembolso é de ${max.formatted}!`)

          return
        }

        data = {
          amount: {
            value: String(amount.integer),
            currency: getCurrency(alternative)
          }
        }
      }

      service = new AlternativeDispute({
        order_id: order.id,
        dispute_id: event.metadata!.metadata.disputeId,
        alternative_id: id,
        data
      })
    } else {
      toast.error('Ação inválida!')

      return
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
  }, [event, values, onUpdate, order])

  const renderAlternative = useCallback(
    (alternative: IFoodMetadata['HSD']['alternatives'][0]) => {
      const key = `${event?.id}_${alternative.id}`
      const value = `alternative_${alternative.id}`

      if (alternative.type === 'ADDITIONAL_TIME') {
        return (
          <div key={key} className="mb-3 flex flex-col border-1 p-3">
            <Checkbox
              checked={values[value]?.active}
              onValueChange={(state) =>
                setValues((prev) => ({
                  ...prev,
                  [value]: { active: state, value: {} }
                }))
              }
              className="mb-1"
            >
              {ALTERNATIVES[alternative.type]} de{' '}
            </Checkbox>

            <p className="my-0 text-sm">
              Selecione o tempo:{' '}
              {alternative.metadata.allowedsAdditionalTimeInMinutes.map(
                (time) => (
                  <Chip
                    className="m-2"
                    key={`${key}-${time}`}
                    color={
                      values[value]?.value?.time === time
                        ? 'primary'
                        : 'default'
                    }
                    isDisabled={!values[value]?.active}
                    onClick={() =>
                      setValues((prev) => ({
                        ...prev,
                        [value]: {
                          active: prev[value]?.active,
                          value: {
                            time:
                              prev[value]?.value?.time === time
                                ? undefined
                                : time,
                            reason: prev[value]?.value?.reason
                          }
                        }
                      }))
                    }
                  >
                    {time}
                  </Chip>
                )
              )}
            </p>

            <p className="my-0 text-sm">
              Selecione o motivo:{' '}
              {alternative.metadata.allowedsAdditionalTimeReasons.map(
                (reason) => (
                  <Chip
                    className="mx-2 my-1"
                    key={`${key}-${reason}`}
                    color={
                      values[value]?.value?.reason === reason
                        ? 'primary'
                        : 'default'
                    }
                    isDisabled={!values[value]?.active}
                    onClick={() =>
                      setValues((prev) => ({
                        ...prev,
                        [value]: {
                          active: prev[value]?.active,
                          value: {
                            reason:
                              prev[value]?.value?.reason === reason
                                ? undefined
                                : reason,
                            time: prev[value]?.value?.time
                          }
                        }
                      }))
                    }
                  >
                    {NegotiationReasons[reason]}
                  </Chip>
                )
              )}{' '}
            </p>
          </div>
        )
      }

      const amount = new Amount({
        amount: getMaxValue(alternative),
        isInteger: true
      })

      return (
        <div key={key} className="mb-3 flex flex-col border-1 p-3">
          <Checkbox
            className="mb-1"
            checked={values[value]?.active}
            onValueChange={(state) =>
              setValues((prev) => ({
                ...prev,
                [value]: {
                  active: state,
                  value: prev[value]?.value || amount.float
                }
              }))
            }
          >
            {' '}
            Enviar proposta de {ALTERNATIVES[alternative.type]}
          </Checkbox>

          <div className="flex flex-row items-center justify-between">
            <p className="my-0 text-sm">
              Você pode ofecer um valor menor ou até {amount.formatted}
            </p>
            <Input
              className="my-0 w-auto"
              disabled={!values[value]?.active}
              type="number"
              onValueChange={(value) =>
                setValues((prev) => ({
                  ...prev,
                  [value]: {
                    active: prev[value]?.active,
                    value: value
                  }
                }))
              }
              min={0.01}
              max={amount.float}
              step={0.01}
              defaultValue={amount.float.toString()}
            />
          </div>
        </div>
      )
    },
    [event?.id, values]
  )

  useEffect(() => {
    const event = order.events.find(
      (event) => !event.processed && String(event.code) === 'HSD' // HSD = IFoodEvents.HANDSHAKE_DISPUTE
    )

    if (event) {
      setEvent(event as unknown as OrderEvent<'HSD'>)
      remove(event.id)
    } else {
      setEvent(null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order])

  const time = useMemo(() => {
    if (!event) return ''

    const metadata = event.metadata?.metadata

    if (!metadata) return ''

    const date = new Date(metadata.expiresAt)

    return formatDate(date, DateFormats.FULL_DATE_TIME)
  }, [event])

  if (!event) return null

  return (
    <Drawer
      title={`Problemas com o pedido ${order.display_id || order.client_name}`}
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
          Cliente está solicitando o cancelemaneto do pedido{' '}
          <strong>{order.display_id || order.client_name}</strong>
        </p>

        <br />

        <p>
          Você precisa responder esse solicitação de cancelamento até{' '}
          <strong>{time}</strong>. Caso não realize, o cliente pode recorrer ao
          iFood.
        </p>

        <br />

        <p>
          Cliente solicitou{' '}
          <strong>
            {CANCEL_ACTIONS[event?.metadata?.metadata?.action || 'VOID']}
          </strong>
        </p>

        {event?.metadata?.metadata?.message && (
          <p>
            <strong>Mensagem do cliente: </strong>
            {event?.metadata?.metadata?.message}
          </p>
        )}

        <br />

        <p className="mb-3">Escolha uma das opções abaixo para responder:</p>

        {event?.metadata?.metadata?.metadata?.acceptCancellationReasons
          ?.length ? (
          event?.metadata?.metadata?.metadata?.acceptCancellationReasons.map(
            (alternative, index) => (
              <div
                key={`${event.id}-${index}`}
                className="mb-3 flex flex-col border-1 p-3"
              >
                <Checkbox
                  value={alternative}
                  checked={values?.accept?.active}
                  onValueChange={(state) =>
                    setValues((prev) => ({
                      ...prev,
                      [`accept_${index}`]: {
                        active: state,
                        value: alternative
                      }
                    }))
                  }
                >
                  Aceitar{' '}
                  {CANCEL_ACTIONS[event?.metadata?.metadata?.action || 'VOID']}{' '}
                  por{' '}
                  {NegotiationReasons[alternative] ||
                    NegotiationReasons.OTHER_REASONS}
                </Checkbox>
              </div>
            )
          )
        ) : (
          <div className="mb-3 flex flex-col border-1 p-3">
            <Checkbox
              checked={values?.accept?.active}
              onValueChange={(state) =>
                setValues((prev) => ({
                  ...prev,
                  accept: {
                    active: state,
                    value: null
                  }
                }))
              }
            >
              Aceitar{' '}
              {CANCEL_ACTIONS[event?.metadata?.metadata?.action || 'VOID']}
            </Checkbox>
          </div>
        )}

        {event?.metadata?.metadata.alternatives?.map((alternative) =>
          renderAlternative(alternative)
        )}

        <div className="mb-3 flex flex-col border-1 p-3">
          <Checkbox
            checked={values?.reject?.active}
            onValueChange={(state) =>
              setValues((prev) => ({
                ...prev,
                reject: {
                  active: state,
                  value: prev?.reject?.value || ''
                }
              }))
            }
          >
            Recusar{' '}
            {CANCEL_ACTIONS[event?.metadata?.metadata?.action || 'VOID']}
          </Checkbox>

          <Input
            className="my-0 w-auto"
            disabled={!values.reject?.active}
            placeholder="Descreva o motivo"
            onValueChange={(value) =>
              setValues((prev) => ({
                ...prev,
                reject: {
                  active: prev.reject?.active,
                  value: value
                }
              }))
            }
          />
        </div>
      </div>
    </Drawer>
  )
}
