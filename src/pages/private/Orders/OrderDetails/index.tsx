import { Key, useCallback } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow
} from '@heroui/react'
import { ChevronUpIcon, ChevronDownIcon } from '@heroicons/react/16/solid'

import { Button } from 'components'
import { Order, OrderLine } from 'dtos'

import { DateFormats, formatDate } from 'utils'

import { OrderStatusColor } from '../color'

import { OrderPDF } from 'components'

import { Actions } from './Actions'
import { Payments } from './Payments'
import { Coupons } from './Coupons'
import { Taxes } from './Taxes'

interface Item {
  id: string
  name: string
  quantity: number
}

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
  const color = OrderStatusColor[order?.status || 'DRAFT']

  const format = useCallback(
    (line: OrderLine, columnKey: Key): JSX.Element | string | number => {
      const parsed = columnKey as keyof OrderLine

      if (parsed === 'name') {
        if (line.metadata?.options && Array.isArray(line.metadata.options)) {
          const options = line.metadata.options.map((option) => {
            const customizations: Item[] = []

            if (
              option?.customizations &&
              Array.isArray(option?.customizations)
            ) {
              option.customizations.forEach((customization: any) => {
                customizations.push({
                  id: `${line.id}_${option.id}_${customization.id}`,
                  name: customization.name,
                  quantity: 1
                })
              })
            }

            return {
              id: `${line.id}_${option.id}`,
              name: option.name,
              quantity: 1,
              customizations
            }
          })

          return (
            <div className="flex flex-col gap-2">
              <span>{line.name}</span>
              <div className="ml-2 flex flex-col">
                {options.map((option) => (
                  <div key={option.id} className="mx-2 flex flex-col">
                    <span>
                      {option.quantity}x - {option.name}
                    </span>
                    <div className="ml-4 flex flex-col border-l-2 border-l-green-600">
                      {option.customizations.map((customization) => (
                        <span key={customization.id} className="mx-2">
                          {customization.quantity}x - {customization.name}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        }
      }

      const value = line[parsed]

      if (typeof value !== 'undefined') return String(value)

      return ''
    },
    []
  )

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
        <Table aria-label="Produtos" selectionMode="none" isStriped>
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
          <TableBody items={order?.lines}>
            {(item) => (
              <TableRow key={item.id}>
                {(columnKey) => (
                  <TableCell>{format(item, columnKey)}</TableCell>
                )}
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
