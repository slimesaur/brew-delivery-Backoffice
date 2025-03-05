import { useEffect, useState } from 'react'
import { ChevronDownIcon, ChevronRightIcon } from '@heroicons/react/16/solid'
import { Skeleton } from '@heroui/react'

import { Button } from 'components'

import { Category } from 'dtos'
import { GetCategories } from 'services/api'
import { useServiceList } from 'hooks'

interface ICategory extends Category {
  childrens: Category[]
}

interface Props {
  onSelected: (categoryId?: string) => void
}

export function Categories({ onSelected }: Props) {
  const { data, loading } = useServiceList({
    klass: GetCategories,
    params: {
      limit: 0,
      sort: { sequence: 'asc' }
    }
  })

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

  if (forceLoading) return <div>oi</div>

  return (
    <div className="relative z-0 mr-4 flex w-80 flex-col overflow-auto rounded-large bg-content1 p-4 shadow-small">
      <div className="mb-2 flex items-center justify-between gap-4 border-b-1 pb-2">
        <h2 className="text-sm font-semibold text-foreground-500">
          CATEGORIAS
        </h2>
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
        <div className="w-full rounded-md py-2">
          {state.map((category) => (
            <div key={category.id}>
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
                  </span>
                </div>
              </div>
              {expandedCategories.has(category.id) && (
                <div className="w-full rounded-md p-2">
                  {category.childrens.map((children) => (
                    <div
                      key={children.id}
                      onClick={() => handleSetActive(children.id)}
                      className={`flex cursor-pointer flex-row items-center justify-between rounded-lg px-4 py-1 ${
                        item?.item?.id === children.id
                          ? 'border-1 border-primary-400 text-primary-400'
                          : ''
                      }`}
                    >
                      <span
                        className={`${
                          category.deleted_at ? 'line-through' : ''
                        }`}
                      >
                        {children.name}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
