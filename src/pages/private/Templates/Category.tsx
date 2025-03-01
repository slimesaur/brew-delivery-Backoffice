import { useCallback, useState } from 'react'
import { PlusIcon } from '@heroicons/react/24/outline'
import { ArrowsUpDownIcon } from '@heroicons/react/16/solid'
import {
  DragDropContext,
  Droppable,
  Draggable,
  OnDragEndResponder,
  DraggableLocation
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

  return categories
}

const categories = generateCategories(10, 3)

const reorder = (list: ICategory[], startIndex: number, endIndex: number) => {
  const result = Array.from(list)
  const [removed] = result.splice(startIndex, 1)
  result.splice(endIndex, 0, removed)

  return result
}

/**
 * Moves an item from one list to another list.
 */
const move = (
  source: ICategory[],
  destination: ICategory[],
  droppableSource: DraggableLocation<string>,
  droppableDestination: DraggableLocation<string>
) => {
  const sourceClone = Array.from(source)
  const destClone = Array.from(destination)

  const [removed] = sourceClone.splice(droppableSource.index, 1)

  destClone.splice(droppableDestination.index, 0, removed)

  const result: Record<string, ICategory[]> = {}

  result[droppableSource.droppableId] = sourceClone
  result[droppableDestination.droppableId] = destClone

  return result
}

export function CategoryList() {
  const [state, setState] = useState(categories)
  const [activeCategory, setActiveCategory] = useState<string | null>(null)

  const onDragEnd = useCallback<OnDragEndResponder>((result) => {
    const { source, destination } = result

    if (!destination) {
      return
    }

    const sInd = +source.droppableId
    const dInd = +destination.droppableId

    if (sInd === dInd) {
      setState((old) => {
        const newState = [...old]

        const items = reorder(
          [...newState[sInd].childrens],
          source.index,
          destination.index
        )
        newState[sInd].childrens = items

        return newState
      })
    } else {
      setState((old) => {
        const newState = [...old]

        const result = move(
          [...old[sInd].childrens],
          [...old[dInd].childrens],
          source,
          destination
        )

        newState[sInd].childrens = result[sInd]
        newState[dInd].childrens = result[dInd]

        setState(newState)

        return newState
      })
    }
  }, [])

  return (
    <div className="relative z-0 mr-4 flex w-80 flex-col gap-4 overflow-auto rounded-large bg-content1 p-4 shadow-small">
      <div className="mb-2 flex items-center justify-between border-b-1 pb-2">
        <h2 className="font-semibold text-foreground-500">CATEGORIAS</h2>
        <Button isIconOnly variant="light">
          <PlusIcon className="size-4" />
        </Button>
      </div>

      <ul className="max-h-96">
        <DragDropContext onDragEnd={onDragEnd}>
          {state.map((category, index) => (
            <Droppable
              key={index}
              droppableId={`${index}`}
              direction="vertical"
            >
              {(provided, snapshot) => (
                <li
                  className={`flex cursor-pointer flex-col items-center justify-between rounded-lg px-3 py-2 ${
                    snapshot.isDraggingOver ? 'bg-red-50' : ''
                  }`}
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                >
                  <div className="flex w-full flex-row justify-between">
                    <span
                      className={`flex w-full flex-row justify-between ${
                        activeCategory === category.id ? 'text-orange-600' : ''
                      }`}
                      onClick={() => setActiveCategory(category.id)}
                    >
                      {category.name}
                      {activeCategory === category.id && (
                        <ArrowsUpDownIcon className="size-4" />
                      )}
                    </span>
                  </div>
                  <div className="w-full">
                    {category.childrens.map((item, subIndex) => (
                      <Draggable
                        key={item.id}
                        draggableId={item.id}
                        index={subIndex}
                      >
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            className={`flex cursor-pointer rounded-md px-4 py-1 ${
                              snapshot.isDragging ? 'bg-orange-400' : ''
                            } ${
                              activeCategory === item.id
                                ? 'text-orange-600'
                                : ''
                            }`}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                          >
                            <span
                              className="flex w-full flex-row justify-between"
                              onClick={() => setActiveCategory(item.id)}
                            >
                              {item.name}
                              {activeCategory === item.id && (
                                <ArrowsUpDownIcon className="size-4" />
                              )}
                            </span>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                </li>
              )}
            </Droppable>
          ))}
        </DragDropContext>
      </ul>
    </div>
  )
}
