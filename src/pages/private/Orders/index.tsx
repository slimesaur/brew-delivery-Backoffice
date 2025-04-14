import { useCallback, useEffect, useMemo, useState } from 'react'
import { useDisclosure, Selection } from '@heroui/react'
import { useSearchParams } from 'react-router-dom'

import { Order, OrderStatusText } from 'dtos'

import { Table, Column, FormatRow } from 'components/Table'

import { useData } from 'context/data'

import { DateFormats, formatDate } from 'utils'

import { OrderDetails } from './OrderDetails'
import { OrderStatusColor } from './color'

const columns: Column<keyof Order>[] = [
  { name: 'UID empresa', uid: 'company_id' },
  { name: 'ID', uid: 'display_id' },
  { name: 'Origem', uid: 'provider' },
  { name: 'Sttaus', uid: 'status' }
]

export function Orders() {
  const {
    orders: {
      data,
      updateItem,
      hasMore,
      total,
      loading,
      onLoadMore,
      updateParams
    }
  } = useData()
  const [searchParams] = useSearchParams()

  const { onOpen, onClose } = useDisclosure()

  const [selectedKeys, setSelectedKeys] = useState<Selection>(new Set([]))

  const [item, setItem] = useState<{
    item: Order | undefined
    previous: number
    next: number
    total: number
  }>({
    item: undefined,
    previous: 0,
    next: 0,
    total: data.length
  })

  const onSearchChange = useCallback(
    (text?: string) => {
      updateParams((prev) => ({
        ...prev,
        filter: { display_id: text, client_name: text }
      }))
    },
    [updateParams]
  )

  const handleNew = () => {
    setItem({ item: undefined, total: 0, next: 0, previous: 0 })
    onOpen()
  }

  const onSubmit = useCallback(
    (order?: Order) => {
      if (order) {
        updateItem(order, item.item ? item.next - 1 : -1)
      }
      onClose()
    },
    [item.item, item.next, onClose, updateItem]
  )

  const onHandle = useCallback(
    (keys: Selection) => {
      const parsed = [...keys]

      if (!parsed.length)
        setItem({ item: undefined, total: 0, next: 0, previous: 0 })
      else {
        const index = data.findIndex((d) => d.id === parsed[0])
        setItem({
          item: data[index],
          total: data.length,
          next: index + 1,
          previous: index - 1
        })
      }
    },
    [data]
  )

  const { hasNext, hasPrevious, onNext, onPrevious } = useMemo(() => {
    const hasNext = item.next < item.total
    const hasPrevious = item.previous >= 0

    const onNext = () => {
      setItem((prev) => ({
        ...prev,
        item: data[prev.next],
        next: prev.next + 1,
        previous: prev.next - 1
      }))
    }

    const onPrevious = () => {
      setItem((prev) => ({
        ...prev,
        item: data[prev.previous],
        next: prev.previous + 1,
        previous: prev.previous - 1
      }))
    }

    return { hasNext, hasPrevious, onNext, onPrevious }
  }, [item, data])

  useEffect(() => {
    if (item.item) {
      setSelectedKeys(new Set([item.item.id]))
    } else {
      setSelectedKeys(new Set())
    }
  }, [item])

  useEffect(() => {
    const orderId = searchParams.get('order')

    if (orderId) {
      const index = data.findIndex((d) => d.id === orderId)

      setItem({
        item: data[index],
        total: data.length,
        next: index + 1,
        previous: index - 1
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams])

  useEffect(() => {
    setItem((prev) => {
      if (prev.item?.id) {
        const index = data.findIndex((d) => d.id === prev.item?.id)

        return {
          item: data[index],
          total: data.length,
          next: index + 1,
          previous: index - 1
        }
      }

      return {
        ...prev,
        total: data.length
      }
    })
  }, [data])

  const format = useMemo<FormatRow<Order>>(() => {
    return {
      display_id: (_, model) => {
        const color = OrderStatusColor[model.status]

        return (
          <div
            className={`my-3 flex justify-between border-l-3 pl-2 ${color.border} `}
          >
            <div className="flex flex-col justify-between">
              <span className="text-lg font-semibold">{model.client_name}</span>
              <span className="text-small opacity-70">{model.display_id}</span>
            </div>
            <div className="flex flex-col items-end justify-between">
              <span className={`text-base font-semibold ${color.color}`}>
                {OrderStatusText[model.status]}
              </span>
              <span className="text-small opacity-70">
                {formatDate(model.created_at, DateFormats.TODAY_OR_DATE)}
              </span>
            </div>
          </div>
        )
      }
    }
  }, [])

  return (
    <div className="flex h-full flex-row justify-between gap-4">
      <div className="w-1/3">
        <Table
          hideHeader
          hideColumns
          selectionMode="single"
          onSelectionChange={onHandle}
          selectedKeys={selectedKeys}
          items={data}
          columns={columns}
          initialColumns={['display_id']}
          format={format}
          onLoadMore={onLoadMore}
          hasMore={hasMore}
          total={total}
          onSearchChange={onSearchChange}
          searchPlaceholder="Pesquise pelo id ou nome do cliente"
          ariaLabel="Listagem de pedidos"
          emptyContent="Pedido não localziado pelo id ou nome do cliente"
          isLoading={loading}
          onNew={handleNew}
          rowClassName="border-b-1 border-content1-foreground"
        />
      </div>
      <OrderDetails
        order={item.item}
        onClose={onSubmit}
        hasNext={hasNext}
        hasPrevious={hasPrevious}
        onNext={onNext}
        onPrevious={onPrevious}
      />
    </div>
  )
}
