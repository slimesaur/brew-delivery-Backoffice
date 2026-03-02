import {
  ChevronUpIcon,
  ChevronDownIcon,
  ClockIcon,
  PrinterIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/16/solid'
import { Chip, useDisclosure, Badge, Button as HeroButton } from '@heroui/react'

import { Button, Loading } from 'components'
import { Order } from 'dtos'

import { DateFormats, formatDate, formatText } from 'utils'

import { OrderStatusColor } from '../color'

import { OrderPDF } from 'components'

import { Actions } from './Actions'
import { PrintNFCeButton } from './Actions/PrintNFCeButton'
import { Payments } from './Payments'
import { Coupons } from './Coupons'
import { Taxes } from './Taxes'
import { Items } from './Items'
import { OrderEventsModal } from './OrderEventsModal'
import { BlingErrorsModal } from './BlingErrorsModal'
import { getBlingErrors } from 'utils/bling'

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
  const { isOpen, onOpen, onOpenChange } = useDisclosure()

  const {
    isOpen: isErrorModalOpen,
    onOpen: onErrorModalOpen,
    onOpenChange: onErrorModalOpenChange
  } = useDisclosure()
  const color = OrderStatusColor[order?.status || 'DRAFT']
  const localizer = String(order?.localizer || order?.metadata?.localizer || '')
  const blingErrors = order ? getBlingErrors(order) : []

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
    <div className="sticky top-4 flex flex-1 flex-col max-h-[calc(100vh-2rem)] overflow-y-auto rounded-lg bg-content1 shadow-md">
      <div
        className={`flex flex-row justify-between rounded-t-lg ${color.bg} ${color.color} p-4`}
      >
        <div className="flex flex-row items-center">
          <h2 className="mr-5 text-lg font-bold">{order.display_id}</h2>
          <p className="mr-5">
            {formatDate(order.created_at, DateFormats.FULL_DATE_TIME)}
          </p>
          {localizer && (
            <Chip
              color={color.chip}
              variant="dot"
              size="md"
              className={color.chipBorder}
            >
              {formatText(localizer, '#### ####')}
            </Chip>
          )}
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

          {blingErrors.length > 0 && (
            <div className="ml-4">
              <Badge
                content={blingErrors.length}
                color="danger"
                shape="circle"
                size="sm"
              >
                <HeroButton
                  isIconOnly
                  variant="light"
                  size="sm"
                  onPress={onErrorModalOpen}
                  className="text-danger hover:bg-danger-50"
                >
                  <ExclamationTriangleIcon className="size-5" />
                </HeroButton>
              </Badge>
            </div>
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
          <div className="flex gap-2">
            <OrderPDF order={order}>
              {(onPrint) => (
                <Button
                  variant="bordered"
                  color="default"
                  onPress={onPrint}
                  startContent={<PrinterIcon className="size-4" />}
                >
                  Imprimir
                </Button>
              )}
            </OrderPDF>
            <PrintNFCeButton order={order} />
            <Button
              variant="bordered"
              color="default"
              startContent={<ClockIcon className="size-4" />}
              onPress={onOpen}
            >
              Eventos
            </Button>
          </div>
          <Actions order={order} onUpdate={onClose} />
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
          {order.observation && (
            <p>
              <strong>Observações:</strong> {order.observation}
            </p>
          )}
        </div>
        <div className="mt-5 border-l-2 border-l-danger pl-2">
          <p>
            <strong>Endereço:</strong> {order.delivery_address},{' '}
            {order.delivery_number}, {order.delivery_neighborhood},{' '}
            {order.delivery_postal_code} - {order.delivery_city}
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

      <OrderEventsModal
        order={order}
        isOpen={isOpen}
        onOpenChange={onOpenChange}
      />

      <BlingErrorsModal
        order={order}
        isOpen={isErrorModalOpen}
        onOpenChange={onErrorModalOpenChange}
      />
    </div>
  )
}
