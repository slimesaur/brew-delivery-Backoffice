import { useEffect } from 'react'
import {
  getKeyValue,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow
} from '@heroui/react'
import { toast } from 'react-toastify'
import { ChevronUpIcon, ChevronDownIcon } from '@heroicons/react/16/solid'

import { Button } from 'components'
import { CouponTypeText, Order, PaymentMethodText } from 'dtos'
import { useForm } from 'hooks'

import { CreateOrder, CreateOrderSchema, createOrderSchema } from 'services/api'
import { Amount, DateFormats, formatDate } from 'utils'

import { OrderStatusColor } from '../color'

import { OrderPDF } from 'components'

import { Actions } from './Actions'

interface Props {
  order?: Order
  onClose: (order?: Order) => void
  hasNext?: boolean
  hasPrevious?: boolean
  onNext?: () => void
  onPrevious?: () => void
}

export function OrderDetails({
  order,
  onClose,
  hasNext,
  hasPrevious,
  onNext,
  onPrevious
}: Props) {
  const { handleSubmit, reset } = useForm({
    schema: createOrderSchema,
    initialValues: {
      ...(order || {})
    }
  })

  useEffect(() => {
    reset(order)
  }, [reset, order])

  const onSubmit = async (data: CreateOrderSchema) => {
    const id = toast.loading('Atualizando pedido...')

    const service = new CreateOrder(data)

    const result = await service.execute()

    toast.dismiss(id)

    if (result.isRight()) {
      toast.success('pedido atualizada com sucesso!')
      onClose(result.value)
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

  const color = OrderStatusColor[order?.status || 'APPROVED']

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
    <div className="sticky top-4 flex h-full flex-1 flex-col rounded-lg bg-content1 shadow-md">
      <div
        className={`flex flex-row justify-between rounded-t-lg ${color.bg} ${color.color} p-4`}
      >
        <div className="flex flex-row items-center">
          <h2 className="mr-5 text-lg font-bold">#{order.display_id}</h2>
          <p>{formatDate(order.created_at, DateFormats.FULL_DATE_TIME)}</p>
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
        <div className="mt-4 border-l-2 border-l-danger pl-2">
          <p>
            <strong>Cliente:</strong> {order.client_name}
          </p>
          <p>
            <strong>CPF:</strong> {order.recipient_document}
          </p>
          <br />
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
          <br />
          {order.payments.length ? (
            <p>
              <strong>Forma de pagamento:</strong>
              <br />
              {order.payments.map((payment) => (
                <span className="uppercase" key={payment.id}>
                  {PaymentMethodText[payment.method]} -{' '}
                  {new Amount({ amount: payment.amount }).formatted}
                </span>
              ))}
            </p>
          ) : null}
          {order.coupons.length ? (
            <p>
              <strong>Cupons usados:</strong>
              {order.coupons.map((coupon) => (
                <span className="uppercase" key={coupon.id}>
                  {coupon.coupon_code}, {CouponTypeText[coupon.type]} -{' '}
                  {coupon.total}
                </span>
              ))}
            </p>
          ) : null}
        </div>
        <div className="mt-8 border-l-2 border-l-content1-foreground pl-2">
          <p>
            <strong>Subtotal:</strong> R$ {order.subtotal.toFixed(2)}
          </p>
          <p>
            <strong>Frete:</strong> R$ {order.delivery_fee.toFixed(2)}
          </p>
          <p>
            <strong>Desconto:</strong> R$ {order.discount.toFixed(2)}
          </p>
          <p>
            <strong>Total:</strong> R$ {order.total.toFixed(2)}
          </p>
        </div>
      </div>
      <div className="flex flex-row bg-black p-4 text-white">
        <h3 className="font-bold">Produtos</h3>
      </div>
      <div className="">
        <Table aria-label="Produtos" selectionMode="none">
          <TableHeader
            columns={[
              { key: 'quantity', label: 'quantidade' },
              { key: 'name', label: 'nome' },
              { key: 'sku', label: 'sku' },
              { key: 'ean', label: 'ean' }
            ]}
          >
            {(column) => (
              <TableColumn key={column.key}>{column.label}</TableColumn>
            )}
          </TableHeader>
          <TableBody items={order.lines}>
            {(item) => (
              <TableRow key={item.id}>
                {(columnKey) => (
                  <TableCell>{getKeyValue(item, columnKey)}</TableCell>
                )}
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
