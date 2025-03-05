import { useCallback, useEffect, useMemo, useState } from 'react'
import { PlusIcon } from '@heroicons/react/24/outline'
import {
  ChevronDownIcon,
  ChevronRightIcon,
  ArrowsUpDownIcon,
  PencilIcon,
  TrashIcon
} from '@heroicons/react/16/solid'
import { Skeleton, useDisclosure } from '@heroui/react'
import {
  DragDropContext,
  Droppable,
  Draggable,
  OnDragEndResponder
} from '@hello-pangea/dnd'
import { toast } from 'react-toastify'

import { Button } from 'components'

import { Category } from 'dtos'
import { GetCategories, ToggleCategory } from 'services/api'
import { useServiceList } from 'hooks'

import { CategoryForm } from './CategoryForm'
import { ModalDelete } from 'components/Modal'

interface ICategory extends Category {
  childrens: Category[]
}

const reorder = <T,>(list: T[], startIndex: number, endIndex: number): T[] => {
  const result = Array.from(list)
  const [removed] = result.splice(startIndex, 1)
  result.splice(endIndex, 0, removed)

  return result
}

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
  const [forceLoading, setForceLoading] = useState(true)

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

  const [state, setState] = useState<ICategory[]>([])

  useEffect(() => {
    setForceLoading(true)

    const sort = <T extends { sequence?: number }>(a: T, b: T) => {
      if (typeof a.sequence === 'undefined') return -1

      if (typeof b.sequence === 'undefined') return 1

      return a.sequence - b.sequence
    }

    const parsed = data
      .filter((c) => !c.parent_id)
      .map((c) => ({
        ...c,
        childrens: data.filter((cc) => cc.parent_id === c.id).sort(sort)
      }))
      .sort(sort)

    setState(parsed)

    setForceLoading(false)
  }, [data])

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories((prev) => {
      const newExpanded = new Set(prev)

      if (newExpanded.has(categoryId)) {
        newExpanded.delete(categoryId)
      } else {
        newExpanded.add(categoryId)
      }

      return newExpanded
    })
  }

  const handleSetActive = (categoryId: string) => {
    const index = data.findIndex((c) => c.id === categoryId)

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

  const onHandle = useCallback(
    (action: 'edit' | 'view' | 'delete') => {
      return () => {
        if (!item.item) return

        setModal(action === 'delete' ? 'delete' : 'edit')
        onOpen()
      }
    },
    [item.item, onOpen]
  )

  const onDragEnd = useCallback<OnDragEndResponder>((result) => {
    const { source, destination } = result

    if (!destination) {
      return
    }

    const sInd = source.droppableId
    const dInd = destination.droppableId

    if (sInd === 'categories' && dInd === 'categories') {
      setState((old) => reorder(old, source.index, destination.index))

      return
    }

    if (sInd === 'categories' && dInd !== 'categories') {
      setState((old) => {
        const newState = [...old]
        const movedCategory = newState.splice(source.index, 1)[0]
        const targetCategory = newState.find((cat) => cat.id === dInd)

        if (targetCategory) {
          targetCategory.childrens.push({ ...movedCategory })
          targetCategory.childrens.push(...movedCategory.childrens)
        } else {
          return old
        }

        return newState
      })

      return
    }

    if (sInd !== 'categories' && dInd === 'categories') {
      setState((old) => {
        const newState = [...old]
        const parentCategory = newState.find((cat) => cat.id === sInd)

        if (!parentCategory) return newState

        const [movedItem] = parentCategory.childrens.splice(source.index, 1)

        newState.splice(destination.index, 0, { ...movedItem, childrens: [] })

        return newState
      })

      return
    }

    if (sInd === dInd) {
      setState((old) => {
        const newState = [...old]
        const categoryIndex = newState.findIndex((cat) => cat.id === sInd)

        if (categoryIndex !== -1) {
          const items = reorder(
            [...newState[categoryIndex].childrens],
            source.index,
            destination.index
          )
          newState[categoryIndex].childrens = items
        }

        return newState
      })

      return
    }

    setState((old) => {
      const newState = [...old]
      const sourceCategory = newState.find((cat) => cat.id === sInd)
      const destinationCategory = newState.find((cat) => cat.id === dInd)

      if (!sourceCategory || !destinationCategory) return newState

      const [movedItem] = sourceCategory.childrens.splice(source.index, 1)
      destinationCategory.childrens.splice(destination.index, 0, movedItem)

      return newState
    })
  }, [])

  if (forceLoading) return <div>oi</div>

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
      <div className="relative z-0 mr-4 flex w-80 flex-col overflow-auto rounded-large bg-content1 p-4 shadow-small">
        <div className="mb-2 flex items-center justify-between gap-4 border-b-1 pb-2">
          <h2 className="text-sm font-semibold text-foreground-500">
            CATEGORIAS
          </h2>
          <div className="flex gap-2">
            <Button
              isIconOnly
              variant="light"
              onPress={onHandle('delete')}
              disabled={!item.item}
              className="disabled:opacity-25"
            >
              <TrashIcon className="size-4" />
            </Button>
            <Button
              isIconOnly
              variant="light"
              onPress={onHandle('edit')}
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
          <DragDropContext onDragEnd={onDragEnd}>
            <Droppable droppableId="categories" direction="vertical">
              {(providedCateg, snapshotCateg) => (
                <div
                  className={`w-full rounded-md py-2 ${
                    snapshotCateg.isDraggingOver
                      ? 'bg-content1-foreground !bg-opacity-5'
                      : ''
                  }`}
                  ref={providedCateg.innerRef}
                  {...providedCateg.droppableProps}
                >
                  {state.map((category, index) => (
                    <div key={category.id}>
                      <Draggable draggableId={category.id} index={index}>
                        {(providedDrag) => (
                          <div
                            ref={providedDrag.innerRef}
                            {...providedDrag.draggableProps}
                            {...providedDrag.dragHandleProps}
                          >
                            <div
                              className={`flex cursor-pointer items-center justify-between rounded-lg py-2 pr-2 ${
                                item?.item?.id === category.id
                                  ? 'border-1 border-primary-400 text-primary-400'
                                  : ''
                              }`}
                            >
                              <div className="flex w-full items-center">
                                <Button
                                  isIconOnly
                                  variant="light"
                                  onPress={() => toggleCategory(category.id)}
                                >
                                  {expandedCategories.has(category.id) ? (
                                    <ChevronDownIcon className="size-4" />
                                  ) : (
                                    <ChevronRightIcon className="size-4" />
                                  )}
                                </Button>

                                <span
                                  onClick={() => handleSetActive(category.id)}
                                  className={`flex w-full cursor-pointer items-center justify-between ${
                                    category.deleted_at ? 'line-through' : ''
                                  }`}
                                >
                                  {category.name}
                                  {item?.item?.id === category.id && (
                                    <ArrowsUpDownIcon className="size-4" />
                                  )}
                                </span>
                              </div>
                            </div>
                          </div>
                        )}
                      </Draggable>
                      {expandedCategories.has(category.id) && (
                        <Droppable
                          droppableId={category.id}
                          direction="vertical"
                        >
                          {(providedSub, snapshotDropSub) => (
                            <div
                              className={`w-full rounded-md p-2 ${
                                snapshotDropSub.isDraggingOver
                                  ? 'bg-content1-foreground !bg-opacity-5'
                                  : ''
                              }`}
                              ref={providedSub.innerRef}
                              {...providedSub.droppableProps}
                            >
                              {category.childrens.map((children, subIndex) => (
                                <Draggable
                                  key={children.id}
                                  draggableId={children.id}
                                  index={subIndex}
                                >
                                  {(provided) => (
                                    <div
                                      onClick={() =>
                                        handleSetActive(children.id)
                                      }
                                      ref={provided.innerRef}
                                      className={`flex cursor-pointer flex-row items-center justify-between rounded-lg px-4 py-1 ${
                                        item?.item?.id === children.id
                                          ? 'border-1 border-primary-400 text-primary-400'
                                          : ''
                                      }`}
                                      {...provided.draggableProps}
                                      {...provided.dragHandleProps}
                                    >
                                      <span
                                        className={`${
                                          category.deleted_at
                                            ? 'line-through'
                                            : ''
                                        }`}
                                      >
                                        {children.name}
                                      </span>
                                      {item?.item?.id === children.id && (
                                        <ArrowsUpDownIcon className="size-4" />
                                      )}
                                    </div>
                                  )}
                                </Draggable>
                              ))}
                              {providedSub.placeholder}
                              {!category.childrens?.length && (
                                <div className="text-xs text-gray-400">
                                  Arraste um item aqui
                                </div>
                              )}
                            </div>
                          )}
                        </Droppable>
                      )}
                    </div>
                  ))}
                  {providedCateg.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>
        )}
      </div>
    </>
  )
}
