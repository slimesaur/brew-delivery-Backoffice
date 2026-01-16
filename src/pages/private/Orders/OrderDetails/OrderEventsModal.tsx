import { useEffect, useState } from 'react'
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Code,
  Chip,
  Card,
  CardBody,
  CardHeader,
  Accordion,
  AccordionItem,
  ModalProps,
  Tabs,
  Tab
} from '@heroui/react'
import { ClipboardDocumentIcon, CheckIcon } from '@heroicons/react/24/solid'
import { toast } from 'react-toastify'

import { Order, OrderEvent } from 'dtos'
import { EventMapping } from 'dtos/models/opendelivery'
import { GetOrderEvents } from 'services/api'
import { Loading } from 'components'
import { DateFormats, formatDate } from 'utils'

const openDeliveryEventCodes = Object.values(EventMapping)

interface Props extends Omit<ModalProps, 'children'> {
  order: Order
}

export function OrderEventsModal({ order, ...props }: Props) {
  const [copiedEventId, setCopiedEventId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [events, setEvents] = useState<OrderEvent[]>()
  const [selectedTab, setSelectedTab] = useState('all')

  const handleCopyJSON = async (event: OrderEvent) => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(event, null, 2))
      setCopiedEventId(event.id)
      toast.success('Evento copiado para a área de transferência!')

      setTimeout(() => setCopiedEventId(null), 2000)
    } catch (error) {
      toast.error('Erro ao copiar evento')
    }
  }

  const getProcessedChip = (processed: boolean) => (
    <Chip size="sm" variant="flat" color={processed ? 'success' : 'warning'}>
      {processed ? 'Processado' : 'Não processado'}
    </Chip>
  )

  const getEventColor = (event: OrderEvent) => {
    if (event.code.startsWith('BLING_')) {
      return event.code.includes('ERROR') ? 'danger' : 'secondary'
    }

    if (openDeliveryEventCodes.includes(event.code)) {
      return 'success'
    }

    return 'primary'
  }

  const isOpenDeliveryEvent = (code: string) =>
    openDeliveryEventCodes.includes(code)

  const isBlingEvent = (code: string) => code.startsWith('BLING_')

  const isIfoodEvent = (code: string) =>
    !isBlingEvent(code) && !isOpenDeliveryEvent(code)

  const filteredEvents = events?.filter((event) => {
    if (selectedTab === 'all') return true

    if (selectedTab === 'bling') return isBlingEvent(event.code)

    if (selectedTab === 'ifood') return isIfoodEvent(event.code)

    if (selectedTab === 'opendelivery') return isOpenDeliveryEvent(event.code)

    return true
  })

  const blingEventsCount =
    events?.filter((e) => isBlingEvent(e.code)).length || 0

  const ifoodEventsCount =
    events?.filter((e) => isIfoodEvent(e.code)).length || 0

  const openDeliveryEventsCount =
    events?.filter((e) => isOpenDeliveryEvent(e.code)).length || 0

  useEffect(() => {
    const get = async () => {
      try {
        setLoading(true)

        const service = new GetOrderEvents({
          filter: { order_id: order.id },
          sort: { created_at: 'desc' },
          limit: 100
        })

        const result = await service.execute()

        if (result.isLeft()) {
          toast.error('Não foi possível recuperar os eventos')

          return
        }

        setEvents(result.value.data)
      } catch {
        toast.error('Não foi possível recuperar os eventos')
      } finally {
        setLoading(false)
      }
    }

    void get()
  }, [order.id, props.isOpen])

  return (
    <Modal size="3xl" scrollBehavior="inside" {...props}>
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex flex-col gap-1">
              Histórico de Eventos - Pedido #{order.display_id}
            </ModalHeader>

            <ModalBody>
              {loading && (
                <div className="flex justify-center py-8">
                  <Loading
                    size="flex"
                    text="Carregando eventos..."
                    disableImage
                  />
                </div>
              )}

              {!loading && (!events || events.length === 0) && (
                <div className="py-8 text-center text-gray-500">
                  Nenhum evento encontrado para este pedido.
                </div>
              )}

              {!loading && events && events.length > 0 && (
                <div className="space-y-4">
                  <Tabs
                    selectedKey={selectedTab}
                    onSelectionChange={(key) => setSelectedTab(key as string)}
                    aria-label="Filtro de eventos"
                    className="mb-4"
                  >
                    <Tab key="all" title={`Todos (${events.length})`} />
                    {blingEventsCount > 0 && (
                      <Tab key="bling" title={`Bling (${blingEventsCount})`} />
                    )}
                    {ifoodEventsCount > 0 && (
                      <Tab key="ifood" title={`iFood (${ifoodEventsCount})`} />
                    )}
                    {openDeliveryEventsCount > 0 && (
                      <Tab
                        key="opendelivery"
                        title={`Open Delivery (${openDeliveryEventsCount})`}
                      />
                    )}
                  </Tabs>

                  {filteredEvents?.map((event) => (
                    <Card key={event.id} className="w-full">
                      <CardHeader className="flex items-start justify-between">
                        <div className="flex flex-col gap-2">
                          <div className="flex items-center gap-2">
                            <Code
                              size="sm"
                              className="font-semibold"
                              color={getEventColor(event)}
                            >
                              {event.code}
                            </Code>
                            {getProcessedChip(event.processed)}
                            {isBlingEvent(event.code) && (
                              <Chip
                                size="sm"
                                variant="flat"
                                color={
                                  event.code.includes('ERROR')
                                    ? 'danger'
                                    : 'secondary'
                                }
                              >
                                Bling
                              </Chip>
                            )}
                            {isOpenDeliveryEvent(event.code) && (
                              <Chip size="sm" variant="flat" color="success">
                                Open Delivery
                              </Chip>
                            )}
                          </div>
                          <h4 className="text-large font-bold">{event.name}</h4>
                          <p className="text-default-500">
                            {event.description}
                          </p>
                          <div className="flex flex-col gap-1 text-sm text-default-400">
                            <span>
                              <strong>Data:</strong>{' '}
                              {formatDate(
                                event.created_at,
                                DateFormats.FULL_DATE_TIME
                              )}
                            </span>
                            {event.external_id && (
                              <span>
                                <strong>ID Externo:</strong> {event.external_id}
                              </span>
                            )}
                          </div>
                        </div>
                        <Button
                          isIconOnly
                          variant="flat"
                          size="sm"
                          color="primary"
                          onPress={() => handleCopyJSON(event)}
                        >
                          {copiedEventId === event.id ? (
                            <CheckIcon className="size-4" />
                          ) : (
                            <ClipboardDocumentIcon className="size-4" />
                          )}
                        </Button>
                      </CardHeader>

                      {event.metadata && (
                        <CardBody className="pt-0">
                          <Accordion variant="splitted">
                            <AccordionItem
                              key="metadata"
                              aria-label="Metadata do evento"
                              title="Metadata (JSON)"
                            >
                              <Code
                                size="sm"
                                className="block max-h-60 w-full overflow-auto whitespace-pre-wrap"
                              >
                                {JSON.stringify(event.metadata, null, 2)}
                              </Code>
                            </AccordionItem>
                          </Accordion>
                        </CardBody>
                      )}
                    </Card>
                  ))}
                </div>
              )}
            </ModalBody>

            <ModalFooter>
              <Button color="primary" variant="light" onPress={onClose}>
                Fechar
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  )
}
