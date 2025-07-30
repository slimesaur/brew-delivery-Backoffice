import { ChevronUpIcon, ChevronDownIcon } from '@heroicons/react/16/solid'

import { Button, Loading } from 'components'
import { Order } from 'dtos'

import { DateFormats, formatDate } from 'utils'

import { OrderStatusColor } from '../color'

import { OrderPDF } from 'components'

import { Actions } from './Actions'
import { Payments } from './Payments'
import { Coupons } from './Coupons'
import { Taxes } from './Taxes'
import { Items } from './Items'

interface Props {
  order?: Order
  onClose: (order?: Order) => void
  hasNext?: boolean
  hasPrevious?: boolean
  onNext?: () => void
  onPrevious?: () => void
  loading?: boolean
}

export function OrderDetails({
  order,
  onClose,
  hasNext,
  hasPrevious,
  onNext,
  onPrevious,
  loading
}: Props) {
  const color = OrderStatusColor[order?.status || 'DRAFT']

  if (loading) {
    return (
      <div className="sticky top-4 flex h-full flex-1 items-center justify-center rounded-lg bg-content1 shadow-md">
        <Loading size="flex" text="carregando..." disableImage />
      </div>
    )
  }

  if (!order) {
    return (
      <div className="sticky top-4 flex h-full flex-1 items-center justify-center rounded-lg bg-content1 shadow-md">
        <p className="p-5 text-gray-500">
          Selecione um pedido para ver os detalhes.
        </p>
      </div>
    )
  }

  return (
    <div className="top-4 flex h-full flex-1 flex-col rounded-lg bg-content1 shadow-md">
      <div
        className={`flex flex-row justify-between rounded-t-lg ${color.bg} ${color.color} p-4`}
      >
        <div className="flex flex-row items-center">
          <h2 className="mr-5 text-lg font-bold">{order.display_id}</h2>
          <p className="mr-5">
            {formatDate(order.created_at, DateFormats.FULL_DATE_TIME)}
          </p>
          {order.metadata?.isScheduled && (
            <>
              <h2 className="mr-5 text-lg font-bold">AGENDADO</h2>
              <h2>
                INICIAR EM{' '}
                {formatDate(
                  order.metadata.startDate,
                  DateFormats.FULL_DATE_TIME
                )}
              </h2>
            </>
          )}
        </div>
        <div className="flex flex-row items-center gap-1">
          <Button
            isIconOnly
            variant="flat"
            size="sm"
            disabled={!hasPrevious}
            onPress={onPrevious}
          >
            <ChevronUpIcon className="size-4" />
          </Button>
          <Button
            isIconOnly
            variant="flat"
            size="sm"
            disabled={!hasNext}
            onPress={onNext}
          >
            <ChevronDownIcon className="size-4" />
          </Button>
        </div>
      </div>
      <div className="p-4">
        <div className="flex justify-between">
          <div className="">
            <OrderPDF order={order}>
              {(onPrint) => (
                <Button variant="bordered" color="default" onPress={onPrint}>
                  Imprimir
                </Button>
              )}
            </OrderPDF>
          </div>
          <div>
            <Actions order={order} onUpdate={onClose} />
          </div>
        </div>
        <div className="mt-5 border-l-2 border-l-danger pl-2">
          <p>
            <strong>Cliente:</strong> {order.client_name}
          </p>
          <p>
            <strong>CPF:</strong> {order.recipient_document}
          </p>
          <p>
            <strong>Telefone:</strong> {order.contact_phone}
          </p>
          {order.metadata?.localizer && (
            <p>
              <strong>Localizador:</strong> {order.metadata?.localizer}
            </p>
          )}
          {order.observation && (
            <p>
              <strong>Observações:</strong> {order.observation}
            </p>
          )}
        </div>
        <div className="mt-5 border-l-2 border-l-danger pl-2">
          <p>
            <strong>Endereço:</strong> {order.delivery_address},{' '}
            {order.delivery_neighborhood}, {order.delivery_city}
            {order.delivery_complement && (
              <>
                <br />
                <strong>Complemento:</strong> {order.delivery_complement}
              </>
            )}
            {order.delivery_instructions && (
              <>
                <br />
                <strong>Instruções de entrega:</strong>{' '}
                {order.delivery_instructions}
              </>
            )}
          </p>
        </div>
        <div className="mt-5 border-l-2 border-l-danger pl-2">
          <Payments order={order} />
        </div>
        <div className="mt-5 border-l-2 border-l-danger pl-2">
          <Coupons order={order} />
        </div>
        <div className="mt-8 border-l-2 border-l-content1-foreground pl-2">
          <Taxes order={order} />
        </div>
        <div className="mt-8 border-l-2 border-l-content1-foreground pl-2">
          <span className="flex flex-row justify-between uppercase">
            <p>Subtotal</p>
            <strong>R$ {order.subtotal.toFixed(2)}</strong>
          </span>
          <span className="flex flex-row justify-between uppercase">
            <p>Frete</p>
            <strong>R$ {order.delivery_fee.toFixed(2)}</strong>
          </span>

          <span className="flex flex-row justify-between uppercase">
            <p>Desconto</p>
            <strong>R$ {order.discount.toFixed(2)}</strong>
          </span>
        </div>
        <div className="mt-8 border-l-2 border-l-content1-foreground pl-2">
          <span className="flex flex-row justify-between uppercase">
            <p>Total</p>
            <strong>R$ {order.total.toFixed(2)}</strong>
          </span>
        </div>
      </div>
      <div className="flex flex-row bg-black p-4 text-white">
        <h3 className="font-bold">Produtos</h3>
      </div>
      <div className="">
        <Items order={order} onUpdate={onClose} />
      </div>
    </div>
  )
}
