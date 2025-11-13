import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  useDisclosure,
  Selection,
  Accordion,
  AccordionItem,
  Input,
  Select,
  SelectItem,
  DatePicker,
  DateValue,
  Button as HeroButton
} from '@heroui/react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { getLocalTimeZone } from '@internationalized/date'

import {
  ClockIcon,
  ShieldExclamationIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  PrinterIcon
} from '@heroicons/react/24/solid'

import { Order, OrderStatusText } from 'dtos'

import { Table, Column, FormatRow, TopContent } from 'components/Table'

import { useData } from 'context/data'

import { DateFormats, formatDate } from 'utils'
import { GetOrders } from 'services/api'

import { OrderDetails } from './OrderDetails'
import { OrderStatusColor } from './color'
import { Button } from 'components'

const columns: Column<keyof Order>[] = [
  { name: 'UID empresa', uid: 'company_id' },
  { name: 'ID', uid: 'display_id' },
  { name: 'Origem', uid: 'provider' },
  { name: 'Sttaus', uid: 'status' }
]

const invoiceStatusOptions = [
  { key: 'WITH', label: 'com nota' },
  { key: 'WITHOUT', label: 'sem nota' },
  { key: 'PENDING', label: 'pendente' },
  { key: 'PROCESSING', label: 'processando' },
  { key: 'ISSUED', label: 'emitida' },
  { key: 'CANCELLED', label: 'cancelada' },
  { key: 'ERROR', label: 'erro' }
]

const orderStatusOptions = [
  { key: 'DRAFT', label: 'rascunho' },
  { key: 'PENDING_PAYMENT', label: 'aguardando pagamento' },
  { key: 'PROCESSING_PAYMENT', label: 'processando pagamento' },
  { key: 'PENDING', label: 'pendente' },
  { key: 'APPROVED', label: 'aprovado' },
  { key: 'DELIVERING', label: 'entregando' },
  { key: 'FINISHED', label: 'finalizado' },
  { key: 'REJECTED', label: 'rejeitado' },
  { key: 'CANCELLED', label: 'cancelado' }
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
    },
    ordersMap: { scheduled, event }
  } = useData()
  const [reload, setReload] = useState(false)
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const { onOpen, onClose } = useDisclosure()

  const [selectedKeys, setSelectedKeys] = useState<Selection>(new Set([]))

  // Estados dos filtros avançados
  const [invoiceFilters, setInvoiceFilters] = useState<Selection>(new Set([]))
  const [statusFilters, setStatusFilters] = useState<Selection>(new Set([]))
  const [startDate, setStartDate] = useState<DateValue | null>(null)
  const [endDate, setEndDate] = useState<DateValue | null>(null)
  const [couponFilter, setCouponFilter] = useState<string>('')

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

  const applyAdvancedFilters = useCallback(() => {
    const invoiceArray = Array.from(invoiceFilters).filter(Boolean)
    const statusArray = Array.from(statusFilters).filter(Boolean)
    let startDateString = ''
    let endDateString = ''

    if (startDate) {
      startDateString = startDate.toDate(getLocalTimeZone()).toISOString()
    }

    if (endDate) {
      endDateString = endDate.toDate(getLocalTimeZone()).toISOString()
    }

    updateParams((prev) => ({
      ...prev,
      filter: {
        ...prev.filter,
        coupon: couponFilter || undefined,
        invoice: invoiceArray.length > 0 ? invoiceArray.join(',') : undefined,
        status: statusArray.length > 0 ? statusArray.join(',') : undefined,
        start_date: startDateString || undefined,
        end_date: endDateString || undefined
      }
    }))
  }, [
    invoiceFilters,
    statusFilters,
    startDate,
    endDate,
    couponFilter,
    updateParams
  ])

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

      if (parsed.length) navigate(`/?order=${parsed[0].toString()}`)
      else navigate(`?`)
    },
    [navigate]
  )

  const handlePrintNFCe = useCallback(
    (order: Order, event: React.MouseEvent) => {
      event.stopPropagation()

      const invoicePdfUrl = order.metadata?.invoice_pdf

      if (!invoicePdfUrl) {
        return
      }

      try {
        const printWindow = window.open(
          invoicePdfUrl,
          '_blank',
          'width=800,height=600'
        )

        if (printWindow) {
          printWindow.onload = () => {
            printWindow.print()
          }

          printWindow.onafterprint = () => {
            printWindow.close()
          }

          setTimeout(() => {
            if (!printWindow.closed) {
              printWindow.close()
            }
          }, 60000)
        }
      } catch (error) {
        console.error('Erro ao abrir PDF da NFCe:', error)
      }
    },
    []
  )

  const { hasNext, hasPrevious, onNext, onPrevious } = useMemo(() => {
    const hasNext = Boolean(data[item.next])
    const hasPrevious = Boolean(data[item.previous])

    const onNext = () => {
      const id = data[item.next]?.id

      if (!id) return

      navigate(`/?order=${id}`)
    }

    const onPrevious = () => {
      const id = data[item.previous]?.id

      if (!id) return

      navigate(`/?order=${id}`)
    }

    return { hasNext, hasPrevious, onNext, onPrevious }
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
  }, [searchParams, data])

  useEffect(() => {
    const get = async () => {
      const orderId = searchParams.get('order')
      const reload = searchParams.get('reload')

      if (reload && orderId) {
        setReload(true)

        try {
          const service = new GetOrders({
            filter: { id: orderId }
          })

          const result = await service.execute()

          if (result.isRight() && result.value.data.length) {
            updateItem(result.value.data[0])
          }
        } finally {
          setReload(false)
        }
      }
    }

    get()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams])

  useEffect(() => {
    applyAdvancedFilters()
  }, [applyAdvancedFilters])

  // Contador de filtros ativos
  const activeFiltersCount = useMemo(() => {
    let count = 0

    if (couponFilter) count++

    if (invoiceFilters !== 'all' && Array.from(invoiceFilters).length > 0)
      count++

    if (statusFilters !== 'all' && Array.from(statusFilters).length > 0) count++

    if (startDate) count++

    if (endDate) count++

    return count
  }, [couponFilter, invoiceFilters, statusFilters, startDate, endDate])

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
            className={`my-3 flex justify-between border-l-3 pl-2 ${color.border}`}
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

  const topContent = useCallback<TopContent<keyof Order>>(
    ({ searchPlaceholder, filterValue, setFilterValue }) => {
      return (
        <div className="flex flex-col gap-2">
          <div className="flex flex-col items-end justify-between gap-3 bg-content1">
            <Input
              isClearable
              className="w-full"
              placeholder={searchPlaceholder}
              startContent={<MagnifyingGlassIcon className="size-4" />}
              value={filterValue}
              onClear={() => setFilterValue('')}
              onValueChange={setFilterValue}
            />
            <Accordion isCompact>
              <AccordionItem
                aria-label="Filtros Avançados"
                startContent={<FunnelIcon className="size-4" />}
                classNames={{ title: 'text-small' }}
                title={
                  <p className="flex items-center gap-1">
                    filtros Avançados
                    <span className="ml-1 text-small text-default-400">
                      ({activeFiltersCount})
                    </span>
                  </p>
                }
              >
                <div>
                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      label="cupom"
                      placeholder="digite o código do cupom"
                      value={couponFilter}
                      onValueChange={setCouponFilter}
                      size="sm"
                      isClearable
                    />

                    <Select
                      label="nota"
                      placeholder="selecione o status"
                      selectionMode="multiple"
                      selectedKeys={invoiceFilters}
                      onSelectionChange={setInvoiceFilters}
                      size="sm"
                    >
                      {invoiceStatusOptions.map((option) => (
                        <SelectItem key={option.key} value={option.key}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </Select>

                    <Select
                      label="status"
                      placeholder="selecione o status"
                      selectionMode="multiple"
                      selectedKeys={statusFilters}
                      onSelectionChange={setStatusFilters}
                      size="sm"
                    >
                      {orderStatusOptions.map((option) => (
                        <SelectItem key={option.key} value={option.key}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </Select>

                    <DatePicker
                      hideTimeZone
                      showMonthAndYearPickers
                      label="data inicial"
                      // description="selecione a data inicial"
                      value={startDate}
                      onChange={setStartDate}
                      size="sm"
                    />

                    <DatePicker
                      hideTimeZone
                      showMonthAndYearPickers
                      label="data final"
                      // description="selecione a data final"
                      value={endDate}
                      onChange={setEndDate}
                      size="sm"
                    />
                  </div>
                  <div className="flex justify-end">
                    <Button
                      size="sm"
                      color="danger"
                      variant="flat"
                      onPress={() => {
                        setCouponFilter('')
                        setInvoiceFilters(new Set([]))
                        setStatusFilters(new Set([]))
                        setStartDate(null)
                        setEndDate(null)
                      }}
                    >
                      Limpar filtros
                    </Button>
                  </div>
                </div>
              </AccordionItem>
            </Accordion>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-small text-default-400">
              Total: {total || 0} itens
            </span>
          </div>
          <Accordion className="bg-content1" isCompact>
            <AccordionItem
              aria-label="pedidos pendentes"
              classNames={{
                subtitle: 'text-warning text-small',
                title: 'text-small'
              }}
              startContent={
                <ShieldExclamationIcon className="size-6 text-warning" />
              }
              subtitle={`Há ${event.length} pedido(s) aguardando ação`}
              title={
                <p className="flex items-center gap-1">
                  pedidos pendentes
                  <span className="ml-1 text-small text-default-400">
                    ({event.length})
                  </span>
                </p>
              }
            >
              {event.map((order) => {
                const color = OrderStatusColor[order.status]

                const selected =
                  typeof selectedKeys !== 'string' && selectedKeys.has(order.id)

                return (
                  <div
                    key={`event_${order.id}`}
                    data-selected={selected ? 'true' : 'false'}
                    className={`${color} relative my-3 flex justify-between whitespace-normal text-nowrap border-l-3 py-2 pl-2 text-start align-middle text-small font-normal outline-none before:absolute before:inset-0 before:z-0 before:bg-default/60 before:opacity-0 before:content-[''] first:before:rounded-s-lg last:before:rounded-e-lg data-[focus-visible=true]:z-10 data-[selected=true]:text-default-foreground data-[focus-visible=true]:outline-2 data-[focus-visible=true]:outline-offset-2 data-[focus-visible=true]:outline-focus data-[selected=true]:before:opacity-100 group-data-[disabled=true]/tr:cursor-not-allowed group-aria-[selected=false]/tr:group-data-[hover=true]/tr:before:bg-default-100 group-aria-[selected=false]/tr:group-data-[hover=true]/tr:before:opacity-70 [&>*]:relative`}
                    onClick={() => onHandle(new Set([order.id]))}
                  >
                    <div className="flex flex-col justify-between">
                      <span className="text-lg font-semibold">
                        {order.client_name}
                      </span>
                      <span className="text-small opacity-70">
                        {order.display_id}
                      </span>
                    </div>
                    <div className="flex flex-col items-end justify-between gap-1">
                      <div className="flex items-center gap-2">
                        {order.metadata?.invoice_pdf && (
                          <HeroButton
                            isIconOnly
                            size="sm"
                            variant="light"
                            color="secondary"
                            onPress={(e) => handlePrintNFCe(order, e as any)}
                            title="Imprimir NFCe"
                          >
                            <PrinterIcon className="size-4" />
                          </HeroButton>
                        )}
                        <span
                          className={`text-base font-semibold ${color.color}`}
                        >
                          {OrderStatusText[order.status]}
                        </span>
                      </div>
                      <span className="text-small opacity-70">
                        {formatDate(
                          order.created_at,
                          DateFormats.TODAY_OR_DATE
                        )}
                      </span>
                    </div>
                  </div>
                )
              })}
            </AccordionItem>

            <AccordionItem
              aria-label="pedidos agendados"
              classNames={{ subtitle: 'text-danger text-small' }}
              startContent={<ClockIcon className="size-6 text-danger" />}
              subtitle={`Há ${scheduled.length} pedido(s) agendado(s)`}
              title={
                <p className="flex items-center gap-1">
                  pedidos agendados
                  <span className="ml-1 text-small text-default-400">
                    ({scheduled.length})
                  </span>
                </p>
              }
            >
              {scheduled.map((order) => {
                const color = OrderStatusColor[order.status]

                const selected =
                  typeof selectedKeys !== 'string' && selectedKeys.has(order.id)

                return (
                  <div
                    key={`scheduled_${order.id}`}
                    data-selected={selected ? 'true' : 'false'}
                    className={`${color} relative my-3 flex justify-between whitespace-normal text-nowrap border-l-3 py-2 pl-2 text-start align-middle text-small font-normal outline-none before:absolute before:inset-0 before:z-0 before:bg-default/60 before:opacity-0 before:content-[''] first:before:rounded-s-lg last:before:rounded-e-lg data-[focus-visible=true]:z-10 data-[selected=true]:text-default-foreground data-[focus-visible=true]:outline-2 data-[focus-visible=true]:outline-offset-2 data-[focus-visible=true]:outline-focus data-[selected=true]:before:opacity-100 group-data-[disabled=true]/tr:cursor-not-allowed group-aria-[selected=false]/tr:group-data-[hover=true]/tr:before:bg-default-100 group-aria-[selected=false]/tr:group-data-[hover=true]/tr:before:opacity-70 [&>*]:relative`}
                    onClick={() => onHandle(new Set([order.id]))}
                  >
                    <div className="flex flex-col justify-between">
                      <span className="text-lg font-semibold">
                        {order.client_name}
                      </span>
                      <span className="text-small opacity-70">
                        {order.display_id}
                      </span>
                    </div>
                    <div className="flex flex-col items-end justify-between gap-1">
                      <div className="flex items-center gap-2">
                        {order.metadata?.invoice_pdf && (
                          <HeroButton
                            isIconOnly
                            size="sm"
                            variant="light"
                            color="secondary"
                            onPress={(e) => handlePrintNFCe(order, e as any)}
                            title="Imprimir NFCe"
                          >
                            <PrinterIcon className="size-4" />
                          </HeroButton>
                        )}
                        <span
                          className={`text-base font-semibold ${color.color}`}
                        >
                          {OrderStatusText[order.status]}
                        </span>
                      </div>
                      <span className="text-small opacity-70">
                        iniciar em{' '}
                        {formatDate(
                          order.metadata.startDate,
                          DateFormats.TODAY_OR_DATE
                        )}
                      </span>
                    </div>
                  </div>
                )
              })}
            </AccordionItem>
          </Accordion>
        </div>
      )
    },
    [
      onHandle,
      handlePrintNFCe,
      scheduled,
      event,
      selectedKeys,
      activeFiltersCount,
      total,
      couponFilter,
      endDate,
      invoiceFilters,
      startDate,
      statusFilters
    ]
  )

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
          emptyContent="Pedido não localizado pelo id ou nome do cliente"
          isLoading={loading}
          onNew={handleNew}
          rowClassName="border-b-1 border-content1-foreground"
          topContent={topContent}
        />
      </div>
      <OrderDetails
        order={item.item}
        onClose={onSubmit}
        hasNext={hasNext}
        hasPrevious={hasPrevious}
        onNext={onNext}
        onPrevious={onPrevious}
        loading={reload}
      />
    </div>
  )
}
