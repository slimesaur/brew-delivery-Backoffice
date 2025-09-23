import { useState } from 'react'
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Code,
  Card,
  CardBody,
  ModalProps
} from '@heroui/react'
import {
  ChevronDownIcon,
  ChevronUpIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/solid'

import { Order, OrderEvent } from 'dtos'
import { DateFormats, formatDate } from 'utils'
import { getBlingErrors, formatBlingError } from 'utils/bling'

interface Props extends Omit<ModalProps, 'children'> {
  order: Order
}

interface ErrorItemProps {
  event: OrderEvent
}

function ErrorItem({ event }: ErrorItemProps) {
  const [expanded, setExpanded] = useState(false)

  return (
    <Card className="w-full">
      <CardBody>
        <div className="flex items-start gap-3">
          <ExclamationTriangleIcon className="mt-1 size-5 text-danger" />
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <Code size="sm" color="danger">
                {event.code}
              </Code>
            </div>
            <div className="mt-1 font-medium">{event.name}</div>
            <div className="text-small text-default-400">
              {event.description}
            </div>
            <div className="mt-1 text-tiny text-default-400">
              {formatDate(event.created_at, DateFormats.FULL_DATE_TIME)}
            </div>

            {event.metadata && (
              <>
                <Button
                  size="sm"
                  variant="light"
                  className="mt-2 h-auto p-0"
                  onPress={() => setExpanded(!expanded)}
                  endContent={
                    expanded ? (
                      <ChevronUpIcon className="size-3" />
                    ) : (
                      <ChevronDownIcon className="size-3" />
                    )
                  }
                >
                  {expanded ? 'Ocultar' : 'Ver'} detalhes técnicos
                </Button>

                {expanded && (
                  <div className="mt-2 space-y-2 rounded-lg bg-default-100 p-3">
                    {(event.metadata as any).status && (
                      <div>
                        <strong>Status HTTP:</strong>{' '}
                        {(event.metadata as any).status}
                      </div>
                    )}
                    {(event.metadata as any).url && (
                      <div>
                        <strong>Endpoint:</strong> {(event.metadata as any).url}
                      </div>
                    )}
                    {(event.metadata as any).error && (
                      <div>
                        <strong>Mensagem:</strong>{' '}
                        {formatBlingError((event.metadata as any).error)}
                      </div>
                    )}
                    {(event.metadata as any).data && (
                      <details>
                        <summary className="cursor-pointer font-medium">
                          Resposta Completa
                        </summary>
                        <Code className="mt-2 block w-full overflow-auto">
                          {JSON.stringify(
                            (event.metadata as any).data,
                            null,
                            2
                          )}
                        </Code>
                      </details>
                    )}
                    {(event.metadata as any).payload && (
                      <details>
                        <summary className="cursor-pointer font-medium">
                          Dados Enviados
                        </summary>
                        <Code className="mt-2 block w-full overflow-auto">
                          {JSON.stringify(
                            (event.metadata as any).payload,
                            null,
                            2
                          )}
                        </Code>
                      </details>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </CardBody>
    </Card>
  )
}

export function BlingErrorsModal({ order, ...props }: Props) {
  const blingErrors = getBlingErrors(order)

  return (
    <Modal size="2xl" scrollBehavior="inside" {...props}>
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <ExclamationTriangleIcon className="size-5 text-danger" />
                Erros de Integração Bling ({blingErrors.length})
              </div>
              <p className="text-small font-normal text-default-400">
                Pedido #{order.display_id}
              </p>
            </ModalHeader>

            <ModalBody>
              {blingErrors.length === 0 ? (
                <div className="py-8 text-center text-gray-500">
                  Nenhum erro encontrado.
                </div>
              ) : (
                <div className="space-y-3">
                  {blingErrors
                    .sort(
                      (a, b) =>
                        new Date(b.created_at).getTime() -
                        new Date(a.created_at).getTime()
                    )
                    .map((event) => (
                      <ErrorItem key={event.id} event={event} />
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
