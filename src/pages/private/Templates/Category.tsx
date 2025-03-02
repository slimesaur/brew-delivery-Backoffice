import { useCallback, useState } from 'react'
import { PlusIcon } from '@heroicons/react/24/outline'
import {
  ChevronDownIcon,
  ChevronRightIcon,
  ArrowsUpDownIcon,
  PencilIcon,
  TrashIcon
} from '@heroicons/react/16/solid'
import {
  DragDropContext,
  Droppable,
  Draggable,
  OnDragEndResponder
} from '@hello-pangea/dnd'

import { Button } from 'components'

interface ICategory {
  name: string
  id: string
}

interface Category extends ICategory {
  childrens: ICategory[]
}

function generateCategories(n: number, m: number): Category[] {
  const categories: Category[] = []

  for (let i = 0; i < n; i++) {
    const category: Category = {
      id: `${i}`,
      name: `Categoria ${i}`,
      childrens: []
    }

    for (let j = 0; j < m; j++) {
      category.childrens.push({
        id: `${i}_${j}`,
        name: `${i} - Sub ${j}`
      })
    }

    categories.push(category)
  }

  categories[0].childrens = []

  return categories
}

const categories = generateCategories(5, 3)

const reorder = <T,>(list: T[], startIndex: number, endIndex: number): T[] => {
  const result = Array.from(list)
  const [removed] = result.splice(startIndex, 1)
  result.splice(endIndex, 0, removed)

  return result
}

export function CategoryList() {
  const [state, setState] = useState(categories)

  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set()
  )
  const [activeCategory, setActiveCategory] = useState<string | null>(null)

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
    setActiveCategory((old) => (old === categoryId ? null : categoryId))
  }

  const handleEdit = () => {
    if (!activeCategory) return

    console.log('handleEdit', activeCategory)
  }

  const handleDelete = () => {
    if (!activeCategory) return

    console.log('handleDelete', activeCategory)
  }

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
          targetCategory.childrens.push({
            id: movedCategory.id,
            name: movedCategory.name
          })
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

  return (
    <div className="relative z-0 mr-4 flex w-80 flex-col overflow-auto rounded-large bg-content1 p-4 shadow-small">
      <div className="mb-2 flex items-center justify-between gap-4 border-b-1 pb-2">
        <h2 className="font-semibold text-foreground-500">CATEGORIAS</h2>
        <div className="flex gap-2">
          <Button
            isIconOnly
            variant="light"
            onPress={handleDelete}
            disabled={!activeCategory}
            className="disabled:opacity-25"
          >
            <TrashIcon className="size-4" />
          </Button>
          <Button
            isIconOnly
            variant="light"
            onPress={handleEdit}
            disabled={!activeCategory}
            className="disabled:opacity-25"
          >
            <PencilIcon className="size-4" />
          </Button>
          <Button isIconOnly variant="light" className="disabled:opacity-25">
            <PlusIcon className="size-4" />
          </Button>
        </div>
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <Droppable droppableId="categories" direction="vertical">
          {(providedCateg, snapshotCateg) => (
            <div
              className={`w-full rounded-md p-2 ${
                snapshotCateg.isDraggingOver
                  ? 'bg-content1-foreground !bg-opacity-5'
                  : ''
              }`}
              ref={providedCateg.innerRef}
              {...providedCateg.droppableProps}
            >
              {state.map((category, index) => (
                <Draggable
                  key={category.id}
                  draggableId={category.id}
                  index={index}
                  isDragDisabled={activeCategory !== category.id}
                >
                  {(providedDrag) => (
                    <div
                      ref={providedDrag.innerRef}
                      {...providedDrag.draggableProps}
                      {...providedDrag.dragHandleProps}
                    >
                      <div
                        className={`flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 ${
                          activeCategory === category.id
                            ? 'border-1 border-primary-400 text-primary-400'
                            : ''
                        }`}
                      >
                        <div className="flex w-full items-center">
                          <button
                            onClick={() => toggleCategory(category.id)}
                            className="mr-2"
                          >
                            {expandedCategories.has(category.id) ? (
                              <ChevronDownIcon className="size-4" />
                            ) : (
                              <ChevronRightIcon className="size-4" />
                            )}
                          </button>
                          <span
                            onClick={() => handleSetActive(category.id)}
                            className="flex w-full cursor-pointer items-center justify-between"
                          >
                            {category.name}
                            {activeCategory === category.id && (
                              <ArrowsUpDownIcon className="size-4" />
                            )}
                          </span>
                        </div>
                      </div>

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
                              {category.childrens.map((item, subIndex) => (
                                <Draggable
                                  key={item.id}
                                  draggableId={item.id}
                                  index={subIndex}
                                  isDragDisabled={activeCategory !== item.id}
                                >
                                  {(provided) => (
                                    <div
                                      onClick={() => handleSetActive(item.id)}
                                      ref={provided.innerRef}
                                      className={`flex cursor-pointer flex-row items-center justify-between rounded-lg px-4 py-1 ${
                                        activeCategory === item.id
                                          ? 'border-1 border-primary-400 text-primary-400'
                                          : ''
                                      }`}
                                      {...provided.draggableProps}
                                      {...provided.dragHandleProps}
                                    >
                                      <span>{item.name}</span>
                                      {activeCategory === item.id && (
                                        <ArrowsUpDownIcon className="size-4" />
                                      )}
                                    </div>
                                  )}
                                </Draggable>
                              ))}
                              {providedSub.placeholder}
                              {!category.childrens?.length && (
                                <div className="p-2 text-sm text-gray-400">
                                  Arraste um item aqui
                                </div>
                              )}
                            </div>
                          )}
                        </Droppable>
                      )}
                    </div>
                  )}
                </Draggable>
              ))}
              {providedCateg.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>
    </div>
  )
}
