import {
  ChevronUpIcon,
  ChevronDownIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  ClockIcon,
  PrinterIcon
} from '@heroicons/react/16/solid'
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
  Chip,
  useDisclosure
} from '@heroui/react'

import { Button, Loading } from 'components'
import { Order } from 'dtos'

import { DateFormats, formatDate, formatText } from 'utils'

import { OrderStatusColor } from '../color'

import { OrderPDF } from 'components'

import { Actions } from './Actions'
import { Payments } from './Payments'
import { Coupons } from './Coupons'
import { Taxes } from './Taxes'
import { Items } from './Items'
import { OrderEventsModal } from './OrderEventsModal'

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
  const color = OrderStatusColor[order?.status || 'DRAFT']
  const localizer = String(order?.localizer || order?.metadata?.localizer || '')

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

          {order.invoice_status === 'ERROR' &&
            order.metadata?.invoice_error && (
              <Popover placement="bottom">
                <PopoverTrigger>
                  <button className="ml-4">
                    <ExclamationTriangleIcon className="size-5 text-red-500 hover:text-red-600" />
                  </button>
                </PopoverTrigger>
                <PopoverContent>
                  <div className="px-1 py-2">
                    <div className="text-small font-bold text-red-500">
                      NF com Erro
                    </div>
                    <div className="text-tiny">
                      {order.metadata.invoice_error}
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            )}

          {order.invoice_status === 'PROCESSING' && (
            <Popover placement="bottom">
              <PopoverTrigger>
                <button className="ml-4">
                  <InformationCircleIcon className="size-5 text-yellow-500 hover:text-yellow-600" />
                </button>
              </PopoverTrigger>
              <PopoverContent>
                <div className="px-1 py-2">
                  <div className="text-small font-bold text-yellow-500">
                    NF em Processamento
                  </div>
                  <div className="text-tiny">
                    Pedido criado, mas ainda falta lançar a conta
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          )}

          {order.lines.some(
            (line) =>
              !line.metadata?.blingDepositId && line.metadata?.blingError
          ) && (
            <Popover placement="bottom">
              <PopoverTrigger>
                <button className="ml-4">
                  <ExclamationTriangleIcon className="size-5 text-orange-500 hover:text-orange-600" />
                </button>
              </PopoverTrigger>
              <PopoverContent>
                <div className="px-1 py-2">
                  <div className="text-small font-bold text-orange-500">
                    Estoque com Erro
                  </div>
                  <div className="text-tiny">
                    Alguns produtos não foram lançados no estoque
                  </div>
                </div>
              </PopoverContent>
            </Popover>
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
    </div>
  )
}
