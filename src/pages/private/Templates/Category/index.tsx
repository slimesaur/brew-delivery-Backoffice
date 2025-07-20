import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { PlusIcon } from '@heroicons/react/24/outline'
import {
  ChevronDownIcon,
  ChevronRightIcon,
  ArrowsUpDownIcon,
  PencilIcon,
  TrashIcon
} from '@heroicons/react/16/solid'
import { Skeleton, useDisclosure } from '@heroui/react'
import { toast } from 'react-toastify'

import { Button } from 'components'

import { Category } from 'dtos'
import {
  GetCategories,
  ToggleCategory,
  UpdateManyCategories
} from 'services/api'
import { useServiceList } from 'hooks'

import { ModalDelete } from 'components/Modal'
import { Column, ID, KanbanBoard, Row } from 'components/Drag'

import { CategoryForm } from './CategoryForm'

type ICategoryColumn = Column &
  Category & {
    childrens: Category[]
  }

type ICategoryRow = Row & Category

type State = {
  columns: ICategoryColumn[]
  rows: ICategoryRow[]
}

type Setter<T> = T | ((state: T) => T)

interface Props {
  onSelected: (categoryId?: string) => void
}

export function Categories({ onSelected }: Props) {
  const { data, updateItem, loading } = useServiceList({
    klass: GetCategories,
    params: {
      limit: 0,
      sort: { sequence: 'asc' }
    }
  })

  const [modal, setModal] = useState<'edit' | 'delete'>('edit')
  const { isOpen, onOpen, onClose, onOpenChange } = useDisclosure()

  const [item, setItem] = useState<{
    item: Category | undefined
    previous: number
    next: number
    total: number
  }>({
    item: undefined,
    previous: 0,
    next: 0,
    total: data.length
  })

  const { hasNext, hasPrevious, onNext, onPrevious } = useMemo(() => {
    const hasNext = item.next < item.total
    const hasPrevious = item.previous >= 0

    const onNext = () => {
      setItem((prev) => ({
        ...prev,
        item: data[prev.next],
        next: prev.next + 1,
        previous: prev.previous + 1
      }))
    }

    const onPrevious = () => {
      setItem((prev) => ({
        ...prev,
        item: data[prev.previous],
        next: prev.next - 1,
        previous: prev.previous - 1
      }))
    }

    return { hasNext, hasPrevious, onNext, onPrevious }
  }, [item, data])

  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set()
  )

  const [state, setState] = useState<State>({ columns: [], rows: [] })
  const stateRef = useRef(state)
  const delayRef = useRef<NodeJS.Timeout | null>(null)

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories((prev) => {
      const next = new Set(prev)

      if (next.has(categoryId)) next.delete(categoryId)
      else next.add(categoryId)

      return next
    })
  }

  const handleNew = () => {
    setItem({ item: undefined, total: 0, next: 0, previous: 0 })
    setModal('edit')
    onOpen()
  }

  const onSubmit = useCallback(
    (category?: Category) => {
      if (category) {
        updateItem(category, item.item ? item.next - 1 : -1)
      }
      onClose()
    },
    [item.item, item.next, onClose, updateItem]
  )

  const onDelete = useCallback(async () => {
    if (!item.item) return

    const id = toast.loading('Atualizando categoria...')

    const service = new ToggleCategory({
      category_id: item.item.id
    })

    const result = await service.execute()

    toast.dismiss(id)

    if (result.isRight()) {
      updateItem(result.value, item.next - 1)
      toast.success('Categoria atualizada com sucesso!')
      onClose()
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
  }, [item.item, item.next, onClose, updateItem])

  const onHandleAction = useCallback(
    (action: 'edit' | 'view' | 'delete') => {
      return () => {
        if (!item.item) return

        setModal(action === 'delete' ? 'delete' : 'edit')
        onOpen()
      }
    },
    [item.item, onOpen]
  )

  const onHandle = useCallback(
    (id: ID) => {
      const index = data.findIndex((c) => c.id === id)

      setItem((old) => {
        const current = data[index]

        if (old.item?.id === current?.id) {
          onSelected(undefined)

          return { item: undefined, total: 0, next: 0, previous: 0 }
        }

        onSelected(current.id)

        return {
          item: current,
          previous: index - 1,
          next: index + 1,
          total: data.length
        }
      })
    },
    [data, onSelected]
  )

  const setCategory = useCallback(
    <K extends keyof State>(value: Setter<State[K]>, mode: K) => {
      const currentState = stateRef.current[mode]

      const values =
        typeof value === 'function'
          ? (value as (s: State[K]) => State[K])(currentState)
          : value

      stateRef.current[mode] = values

      if (delayRef.current) {
        clearTimeout(delayRef.current)
      }

      delayRef.current = setTimeout(async () => {
        const sequences: Record<string, number> = {}

        const parsed = values.map((item, index) => {
          if ('columnId' in item) {
            if (!sequences[item.columnId]) {
              sequences[item.columnId] = 0
            }

            sequences[item.columnId] += 1

            return {
              categoryId: item.id,
              sequence: sequences[item.columnId],
              parentId: String(item.columnId) || null
            }
          }

          return {
            categoryId: item.id,
            sequence: index + 1,
            parentId: null
          }
        })

        const service = new UpdateManyCategories({ updates: parsed })

        const result = await service.execute()

        if (result.isRight()) {
          toast.success('Categorias atualizadas com sucesso!')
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
      }, 1000)

      setState((state) => {
        const parsed = { ...state, [mode]: values }

        stateRef.current = parsed

        return parsed
      })
    },
    []
  )

  useEffect(() => {
    const sort = <T extends { sequence?: number }>(a: T, b: T) => {
      return (a.sequence ?? 0) - (b.sequence ?? 0)
    }

    const parsed = data
      .filter((c) => !c.parent_id)
      .map((c) => ({
        ...c,
        childrens: data.filter((cc) => cc.parent_id === c.id).sort(sort)
      }))
      .sort(sort)

    const columns = parsed.map((p) => ({
      ...p,
      title: p.name
    }))

    const rows = parsed
      .map((item) =>
        item.childrens.map((c) => ({
          ...c,
          id: c.id,
          columnId: item.id,
          name: c.name
        }))
      )
      .reduce((acc, cur) => [...acc, ...cur], [])

    stateRef.current = { columns, rows }
    setState({ columns, rows })
  }, [data])

  return (
    <>
      {isOpen && modal === 'delete' && (
        <ModalDelete
          isOpen
          onConfirm={onDelete}
          onOpenChange={onOpenChange}
          onClose={onClose}
          status={item.item?.deleted_at ? 'active' : 'inactive'}
          name={item.item?.name || ''}
        />
      )}

      {isOpen && modal === 'edit' && (
        <CategoryForm
          isOpen
          category={item.item}
          onOpenChange={onOpenChange}
          onClose={onSubmit}
          hasNext={hasNext}
          hasPrevious={hasPrevious}
          onNext={onNext}
          onPrevious={onPrevious}
        />
      )}
      <div className="sticky top-2 z-0 mr-4 flex w-80 flex-col overflow-auto rounded-large bg-content1 p-4 shadow-small">
        <div className="mb-2 flex items-center justify-between gap-4 border-b-1 bg-content1 pb-2">
          <h2 className="text-sm font-semibold text-foreground-500">
            CATEGORIAS
          </h2>
          <div className="flex gap-2">
            <Button
              isIconOnly
              variant="light"
              onPress={onHandleAction('delete')}
              disabled={!item.item}
              className="disabled:opacity-25"
            >
              <TrashIcon className="size-4" />
            </Button>
            <Button
              isIconOnly
              variant="light"
              onPress={onHandleAction('edit')}
              disabled={!item.item}
              className="disabled:opacity-25"
            >
              <PencilIcon className="size-4" />
            </Button>
            <Button
              isIconOnly
              variant="light"
              className="disabled:opacity-25"
              onPress={handleNew}
            >
              <PlusIcon className="size-4" />
            </Button>
          </div>
        </div>

        {loading ? (
          <>
            <div className="space-y-3 p-2">
              <Skeleton className="w-full rounded-lg">
                <div className="h-3 w-3/5 rounded-lg bg-default-200" />
              </Skeleton>
              <Skeleton className="w-4/5 rounded-lg">
                <div className="h-3 w-4/5 rounded-lg bg-default-200" />
              </Skeleton>
              <Skeleton className="w-2/5 rounded-lg">
                <div className="h-3 w-2/5 rounded-lg bg-default-300" />
              </Skeleton>
            </div>
            <div className="space-y-3 p-2">
              <Skeleton className="w-3/5 rounded-lg">
                <div className="h-3 w-3/5 rounded-lg bg-default-200" />
              </Skeleton>
              <Skeleton className="w-4/5 rounded-lg">
                <div className="h-3 w-4/5 rounded-lg bg-default-200" />
              </Skeleton>
              <Skeleton className="w-2/5 rounded-lg">
                <div className="h-3 w-2/5 rounded-lg bg-default-300" />
              </Skeleton>
            </div>
          </>
        ) : (
          <KanbanBoard
            onHandle={onHandle}
            columns={state.columns}
            setColumns={(value) => setCategory(value, 'columns')}
            rows={state.rows}
            setRows={(value) => setCategory(value, 'rows')}
            classNameColumn="flex flex-col gap-2"
            renderColumn={(column, attributes, listeners) => (
              <div
                key={column.id}
                className={`my-0 flex cursor-pointer items-center justify-between rounded-lg py-0 pr-2 ${
                  item?.item?.id === column.id
                    ? 'border-1 border-primary-400 text-primary-400'
                    : ''
                }`}
                {...attributes}
                {...listeners}
              >
                <div className="flex w-full items-center">
                  <Button
                    isIconOnly
                    variant="light"
                    onPress={() => toggleCategory(column.id)}
                  >
                    {expandedCategories.has(column.id) ? (
                      <ChevronDownIcon className="size-4" />
                    ) : (
                      <ChevronRightIcon className="size-4" />
                    )}
                  </Button>

                  <span className="flex w-full cursor-pointer items-center justify-between">
                    {column.name}
                    {item?.item?.id === column.id && (
                      <ArrowsUpDownIcon className="size-4" />
                    )}
                  </span>
                </div>
              </div>
            )}
            renderRow={(row, attributes, listeners) => (
              <div key={row.id}>
                {expandedCategories.has(String(row.columnId)) && (
                  <div
                    {...attributes}
                    {...listeners}
                    className={`flex cursor-pointer flex-row items-center justify-between rounded-lg px-4 py-1 ${
                      item?.item?.id === row.id
                        ? 'border-1 border-primary-400 text-primary-400'
                        : ''
                    }`}
                  >
                    <span>{row.name}</span>
                    {item?.item?.id === row.id && (
                      <ArrowsUpDownIcon className="size-4" />
                    )}
                  </div>
                )}
              </div>
            )}
          />
        )}
      </div>
    </>
  )
}
