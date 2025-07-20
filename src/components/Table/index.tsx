import { Key, ReactNode, useCallback, useMemo, useState } from 'react'

import {
  Table as TableLib,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Input,
  Chip,
  User,
  Selection,
  Select,
  ChipProps,
  SortDescriptor,
  Spinner,
  Tooltip,
  SelectItem
} from '@heroui/react'

import {
  PlusIcon,
  MagnifyingGlassIcon,
  EyeIcon,
  TrashIcon,
  PencilSquareIcon,
  ArrowPathIcon
} from '@heroicons/react/24/solid'

import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent
} from '@dnd-kit/core'
import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove
} from '@dnd-kit/sortable'

import { Button } from 'components'

import { Amount, formatDate, formatDocument } from 'utils'
import { useDebounce, useEffectIgnoreFirst } from 'hooks'
import { SortableItem } from 'components/Drag'

type Status = 'active' | 'deleted' | 'warn'

const statusColorMap: Record<
  Status,
  { color: ChipProps['color']; text: string }
> = {
  active: { color: 'success', text: 'Ativo' },
  deleted: { color: 'danger', text: 'Desativado' },
  warn: { color: 'warning', text: 'Atenção' }
}

export interface Column<T> {
  uid: T | 'actions'
  name: string
  isNotSortable?: boolean
}

type Row = Record<string, any> & {
  id: string
  deleted_at?: unknown
}

export type FormatRow<Data> = {
  [KeyProp in keyof Data | 'actions']?: (
    value: KeyProp extends keyof Data ? Data[KeyProp] : never,
    model: Data
  ) => JSX.Element | string | number
}

export type TopContent<Keys extends string> = (props: {
  columns: Column<Keys>[]
  visibleColumns: Selection
  filterValue: string
  setFilterValue: (value: string) => void
  searchPlaceholder: string
  onToggleActive?: (active: boolean) => void
  hideColumns?: boolean
  onNew?: () => void
  total?: number
}) => ReactNode

interface TableProps<
  Data extends Record<string, any>,
  Keys extends string = keyof Data & 'actions'
> {
  columns: Column<Keys>[]
  initialColumns: Array<Keys>
  format?: FormatRow<Data>
  items: Data[]
  onSearchChange: (value?: string) => void
  onToggleActive?: (active: boolean) => void
  initialSort?: SortDescriptor
  onLoadMore?: () => void
  hasMore?: boolean
  total?: number
  isLoading?: boolean
  searchPlaceholder?: string
  ariaLabel?: string
  emptyContent?: string
  onNew?: () => void
  onEdit?: (item: Data) => void
  onDelete?: (item: Data) => void
  onView?: (item: Data) => void
  onSortChange?: (data: SortDescriptor) => void
  onReorder?: (orderedItems: Data[]) => void
  hideHeader?: boolean
  hideColumns?: boolean
  topContent?: TopContent<Keys>
  topContentChildren?: ReactNode
  selectionMode?: 'none' | 'single' | 'multiple'
  onSelectionChange?: (data: Selection) => void
  selectedKeys?: Selection
  rowClassName?: string
}

export function Table<
  Data extends Row,
  Keys extends string = keyof Data & 'actions'
>({
  columns,
  items,
  hasMore,
  isLoading,
  onLoadMore,
  total,
  onSearchChange,
  onToggleActive,
  initialColumns,
  initialSort,
  format = {},
  searchPlaceholder = 'Pesquise pelo nome',
  ariaLabel = 'Listagem de dados',
  emptyContent = 'Dado não encontrado',
  onNew,
  onDelete,
  onEdit,
  onView,
  onSortChange,
  onReorder,
  hideHeader,
  hideColumns,
  topContent: topContentByProps,
  topContentChildren,
  onSelectionChange,
  selectedKeys,
  selectionMode = 'none',
  rowClassName
}: TableProps<Data, Keys>) {
  const [visibleColumns, setVisibleColumns] = useState<Selection>(
    new Set(initialColumns)
  )
  const [filterValue, setFilterValue] = useState('')
  const textDebounce = useDebounce(filterValue, 1000)

  const [sortDescriptor, setSortDescriptor] = useState<SortDescriptor>({
    column: initialSort?.column || 'id',
    direction: initialSort?.direction || 'descending'
  })

  const sensors = useSensors(useSensor(PointerSensor))

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event

      if (!over || active.id === over.id) return

      if (!onReorder) return

      const overId = String(over.id)
      const activeId = String(active.id)

      const oldIndex = items.findIndex((cat) => cat.id === activeId)
      const newIndex = items.findIndex((cat) => cat.id === overId)

      const sorted = arrayMove(items, oldIndex, newIndex)

      onReorder(sorted)
    },
    [items, onReorder]
  )

  const onSort = useCallback(
    (description: SortDescriptor) => {
      setSortDescriptor(description)

      if (onSortChange) onSortChange(description)
    },
    [onSortChange]
  )

  const headerColumns = useMemo(() => {
    if (visibleColumns === 'all') return columns

    return columns.filter((column) =>
      Array.from(visibleColumns).includes(column.uid)
    )
  }, [columns, visibleColumns])

  useEffectIgnoreFirst(() => {
    onSearchChange(textDebounce)
  }, [textDebounce, onSearchChange])

  const renderCell = useCallback(
    (data: Data, columnKey: Key) => {
      const cellValue = data[columnKey as keyof Data]

      const customFormat = format[columnKey as keyof Data]

      if (customFormat) return customFormat(cellValue, data)

      if (columnKey === 'user')
        return (
          <User
            avatarProps={{ radius: 'lg' }}
            description={String(data.email)}
            name={String(data.name)}
          >
            {String(data.email)}
          </User>
        )

      if (columnKey === 'status') {
        const status =
          statusColorMap[(cellValue || 'active') as Status] ||
          statusColorMap.active

        return (
          <Chip
            className="capitalize"
            color={status.color}
            size="sm"
            variant="flat"
          >
            {status.text}
          </Chip>
        )
      }

      if (columnKey === 'actions')
        return (
          <div className="relative flex items-center justify-center gap-2">
            {onView && (
              <button onClick={() => onView(data)}>
                <Tooltip content="Detalhes" color="primary">
                  <span className="size-4 cursor-pointer text-lg text-primary-400 active:opacity-50">
                    <EyeIcon className="size-4" />
                  </span>
                </Tooltip>
              </button>
            )}
            {onEdit && (
              <button onClick={() => onEdit(data)}>
                <Tooltip content="Editar" color="warning">
                  <span className="size-4 cursor-pointer text-lg text-warning-400 active:opacity-50">
                    <PencilSquareIcon className="size-4" />
                  </span>
                </Tooltip>
              </button>
            )}
            {onDelete && (
              <button onClick={() => onDelete(data)}>
                {data.deleted_at ? (
                  <Tooltip content="Ativar" color="warning">
                    <span className="size-4 cursor-pointer text-lg text-warning active:opacity-50">
                      <ArrowPathIcon className="size-4" />
                    </span>
                  </Tooltip>
                ) : (
                  <Tooltip content="Deletar" color="danger">
                    <span className="size-4 cursor-pointer text-lg text-danger active:opacity-50">
                      <TrashIcon className="size-4" />
                    </span>
                  </Tooltip>
                )}
              </button>
            )}
          </div>
        )

      if (typeof cellValue === 'undefined' || cellValue === null) {
        return null
      }

      if (cellValue && typeof cellValue === 'object') {
        if ((cellValue as Date) instanceof Date) {
          return formatDate(cellValue)
        }

        if ((cellValue as Amount) instanceof Amount) {
          return cellValue.formatted
        }

        return String(cellValue)
      }

      if (String(columnKey).endsWith('_at') && cellValue) {
        return formatDate(cellValue)
      }

      if (
        ['cnpj', 'cpf', 'document'].includes(String(columnKey)) &&
        cellValue
      ) {
        return formatDocument(cellValue)
      }

      if (typeof cellValue === 'number') return cellValue

      return String(cellValue)
    },
    [format, onDelete, onEdit, onView]
  )

  const topContent = useMemo(() => {
    if (topContentByProps)
      return topContentByProps({
        searchPlaceholder,
        filterValue,
        setFilterValue,
        onToggleActive,
        hideColumns,
        columns,
        visibleColumns,
        onNew,
        total
      })

    return (
      <div className="flex flex-col gap-4">
        <div className="flex items-end justify-between gap-3">
          <Input
            isClearable
            className="w-full"
            placeholder={searchPlaceholder}
            startContent={<MagnifyingGlassIcon className="size-4" />}
            value={filterValue}
            onClear={() => setFilterValue('')}
            onValueChange={setFilterValue}
          />
          <div className="flex gap-4">
            {onToggleActive && (
              <Select
                size="sm"
                variant="bordered"
                label="Estado"
                selectionMode="single"
                placeholder=""
                items={[
                  { uid: 'active', name: 'Ativo' },
                  { uid: 'inactive', name: 'Inativo' }
                ]}
                defaultSelectedKeys={['active']}
                className="w-60"
                onSelectionChange={(keys) => {
                  onToggleActive(keys.anchorKey === 'active')
                }}
              >
                {(item) => <SelectItem key={item.uid}>{item.name}</SelectItem>}
              </Select>
            )}
            {!hideColumns && (
              <Select
                size="sm"
                variant="bordered"
                label="Colunas"
                selectionMode="multiple"
                placeholder=""
                items={columns}
                onSelectionChange={setVisibleColumns}
                selectedKeys={visibleColumns}
                className="w-60"
              >
                {(item) => <SelectItem key={item.uid}>{item.name}</SelectItem>}
              </Select>
            )}
            {onNew && (
              <Button
                size="lg"
                variant="ghost"
                color="primary"
                endContent={<PlusIcon className="size-4" />}
                onPress={onNew}
              >
                Novo
              </Button>
            )}
          </div>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-small text-default-400">
            Total: {total || 0} itens
          </span>
        </div>
        {topContentChildren}
      </div>
    )
  }, [
    searchPlaceholder,
    filterValue,
    onToggleActive,
    hideColumns,
    columns,
    visibleColumns,
    onNew,
    total,
    topContentChildren,
    topContentByProps
  ])

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        disabled={!onReorder}
        items={items.map((item) => item.id)}
        strategy={verticalListSortingStrategy}
      >
        <TableLib
          isHeaderSticky
          aria-label={ariaLabel}
          bottomContentPlacement="outside"
          selectedKeys={selectedKeys}
          selectionBehavior="replace"
          selectionMode={selectionMode}
          sortDescriptor={sortDescriptor}
          onSortChange={onSort}
          topContent={topContent}
          topContentPlacement="outside"
          onSelectionChange={onSelectionChange}
          hideHeader={hideHeader}
          bottomContent={
            hasMore ? (
              <div className="flex w-full justify-center">
                <Button
                  size="lg"
                  variant="ghost"
                  endContent={<PlusIcon className="size-4" />}
                  onPress={onLoadMore}
                  isLoading={isLoading}
                >
                  Carregar mais
                </Button>
              </div>
            ) : null
          }
        >
          <TableHeader columns={headerColumns}>
            {(column) => (
              <TableColumn
                key={column.uid}
                align={column.uid === 'actions' ? 'center' : 'start'}
                allowsSorting={!column.isNotSortable}
                className="uppercase"
              >
                {String(column.name)}
              </TableColumn>
            )}
          </TableHeader>

          <TableBody
            emptyContent={emptyContent}
            items={items}
            isLoading={isLoading}
            loadingContent={<Spinner color="white" />}
          >
            {(item) => (
              <TableRow key={item.id} className={rowClassName}>
                {(columnKey) => (
                  <TableCell className="text-nowrap rounded-md px-0">
                    <SortableItem id={item.id} key={item.id}>
                      {renderCell(item, columnKey)}
                    </SortableItem>
                  </TableCell>
                )}
              </TableRow>
            )}
          </TableBody>
        </TableLib>
      </SortableContext>
    </DndContext>
  )
}
