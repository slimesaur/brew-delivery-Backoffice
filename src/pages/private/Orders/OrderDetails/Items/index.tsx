import { Key, useCallback, useMemo, useState } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
  Tooltip,
  Popover,
  PopoverTrigger,
  PopoverContent
} from '@heroui/react'
import { toast } from 'react-toastify'

import {
  PencilSquareIcon,
  TrashIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/solid'

import { ModalDelete } from 'components/Modal'

import { Order, OrderLine } from 'dtos'
import { EditItem } from 'services/api'

import { EditForm } from './EditForm'

const OPENDELIVERY_PROVIDERS = ['KEETA', '99', 'OPENDELIVERY']

interface Item {
  id: string
  name: string
  quantity: number
}

type StateType = {
  mode: string
  line: OrderLine
} | null

interface Props {
  order: Order
  onUpdate: (order: Order) => void
}

export function Items({ order, onUpdate }: Props) {
  const [currentLine, setLine] = useState<StateType>(null)

  const onSubmit = useCallback(
    (line?: OrderLine) => {
      if (!line) {
        return
      }

      setLine(null)
      onUpdate({
        ...order,
        lines: order.lines.map((l) => (l.id === line.id ? line : l))
      })
    },
    [onUpdate, order]
  )

  const onDelete = useCallback(
    async (line: OrderLine) => {
      const id = toast.loading('Atualizando linha do produto...')

      const service = new EditItem({
        line_id: line.id,
        order_id: line.order_id,
        quantity: -1
      })

      const result = await service.execute()

      toast.dismiss(id)

      if (result.isRight()) {
        toast.success('Produto atualizado com sucesso!')
        onUpdate({
          ...order,
          lines: order.lines.map((l) =>
            l.id === line.id
              ? {
                  ...line,
                  quantity: 0
                }
              : l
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
    },
    [onUpdate, order]
  )

  const format = useCallback(
    (line: OrderLine, columnKey: Key): JSX.Element | string | number => {
      const parsed = columnKey as keyof OrderLine

      if (columnKey === 'status') {
        // Verificar se tem erro de estoque
        if (!line.metadata?.blingDepositId && line.metadata?.blingError) {
          return (
            <Popover placement="left">
              <PopoverTrigger>
                <button>
                  <ExclamationTriangleIcon className="size-4 cursor-pointer text-orange-500 hover:text-orange-600" />
                </button>
              </PopoverTrigger>
              <PopoverContent>
                <div className="px-1 py-2">
                  <div className="text-small font-bold text-orange-500">
                    Erro no Estoque
                  </div>
                  <div className="text-tiny">
                    Não foi possível enviar o estoque do produto
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          )
        }

        return ''
      }

      if (columnKey === 'action') {
        const canEdit =
          (order.provider === 'IFOOD' ||
            OPENDELIVERY_PROVIDERS.includes(order.provider)) &&
          order.metadata?.allowEdit

        if (canEdit) {
          return (
            <>
              <button
                disabled={line.quantity <= 0}
                className="mx-2"
                onClick={() => setLine({ line, mode: 'edit' })}
              >
                <Tooltip content="Editar" color="warning">
                  <span className="size-4 cursor-pointer text-lg text-warning-400 active:opacity-50">
                    <PencilSquareIcon className="size-4" />
                  </span>
                </Tooltip>
              </button>
              <button
                disabled={line.quantity <= 0}
                className="mx-2"
                onClick={() => setLine({ line, mode: 'delete' })}
              >
                <Tooltip content="Deletar" color="danger">
                  <span className="size-4 cursor-pointer text-lg text-danger active:opacity-50">
                    <TrashIcon className="size-4" />
                  </span>
                </Tooltip>
              </button>
            </>
          )
        }

        return ''
      }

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
    [order.metadata?.allowEdit, order.provider]
  )

  const columns = useMemo(() => {
    const current = [
      { key: 'quantity', label: 'quantidade' },
      { key: 'name', label: 'nome' },
      { key: 'sku', label: 'sku' },
      { key: 'status', label: '#' }
    ]

    const canEdit =
      (order.provider === 'IFOOD' ||
        OPENDELIVERY_PROVIDERS.includes(order.provider)) &&
      order.metadata?.allowEdit &&
      order.status === 'APPROVED'

    if (canEdit) {
      current.push({ key: 'action', label: 'ações' })
    }

    return current
  }, [order])

  return (
    <>
      <>
        {' '}
        {currentLine ? (
          currentLine.mode === 'delete' ? (
            <ModalDelete
              isOpen
              onConfirm={() => onDelete(currentLine.line)}
              onOpenChange={() => setLine(null)}
              onClose={() => setLine(null)}
              status="inactive"
              name={currentLine.line.name}
              customMessage={`Atenção, você irá deletar o produto ${currentLine.line.name} do pedido, essa ação não poderá ser desfeita.`}
            />
          ) : (
            <EditForm
              isOpen
              line={currentLine.line}
              onOpenChange={() => setLine(null)}
              onClose={onSubmit}
            />
          )
        ) : null}
      </>

      <Table
        aria-label="Produtos"
        selectionBehavior="replace"
        selectionMode="multiple"
        isStriped
        color="danger"
        selectedKeys={order.lines
          .filter((l) => l.quantity <= 0)
          .map((l) => l.id)}
      >
        <TableHeader columns={columns}>
          {(column) => (
            <TableColumn key={column.key}>{column.label}</TableColumn>
          )}
        </TableHeader>
        <TableBody items={order?.lines}>
          {(item) => (
            <TableRow key={item.id}>
              {(columnKey) => <TableCell>{format(item, columnKey)}</TableCell>}
            </TableRow>
          )}
        </TableBody>
      </Table>
    </>
  )
}
