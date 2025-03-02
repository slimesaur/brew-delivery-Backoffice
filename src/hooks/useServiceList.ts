import { AppError } from 'errors'
import { useCallback, useEffect, useRef, useState } from 'react'

import {
  PaginationParams,
  Pagination,
  CustomExtends
} from 'services/api/pagination'
import { isEqual } from 'utils'

export type UseServiceListProps<
  Item,
  Filter extends CustomExtends = Record<string, any>,
  Sort extends CustomExtends = Record<string, any>
> = {
  klass: new (
    data: PaginationParams<Filter, Sort>
  ) => Pagination<Item, Filter, Sort>
  initialData?: Item[]
  params?: PaginationParams<Filter, Sort>
  loadOnStart?: boolean
  mode?: 'page' | 'infinity'
  filter?: (prev: Item[], update: Item[]) => Item[]
}

const defaultPagination = { limit: 40, page: 0 }

function defaultFilter<Item>(prev: Item[], update: Item[]): Item[] {
  if (!update.length) return prev

  if (!prev.length) return update

  update.forEach((item) => {
    const index = prev.findIndex((element) => isEqual(item, element, 'id'))

    if (index >= 0) prev[index] = item
    else prev.push(item)
  })

  return prev
}

export function useServiceList<
  Item,
  Filter extends CustomExtends | undefined,
  Sort extends CustomExtends | undefined
>({
  klass: Klass,
  initialData = [],
  params,
  loadOnStart,
  mode = 'infinity',
  filter = defaultFilter
}: UseServiceListProps<Item, Filter, Sort>) {
  const [data, setData] = useState(initialData)
  const [error, setError] = useState<AppError | null>(null)
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const isFirst = useRef(true)

  const [pagination, setPagination] = useState({
    ...defaultPagination,
    ...(params || {})
  })

  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false

      if (!loadOnStart) return
    }

    const apiInstance = new Klass(pagination)

    const fetchData = async () => {
      setLoading(true)
      setError(null)

      try {
        const result = await apiInstance.execute()

        if (result.isLeft()) {
          setError(result.value)
        } else {
          const { data, total, total_pages } = result.value

          setData((prev) => {
            if (mode === 'infinity') return filter(prev, data)

            return data
          })
          setTotal(total)
          setTotalPages(total_pages)
        }
      } catch (err: any) {
        setError(err)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pagination])

  const onLoadMore = useCallback(() => {
    setPagination((prev) => ({ ...prev, page: prev.page + 1 }))
  }, [])

  const updateParams = useCallback(
    (values: Parameters<typeof setPagination>[0]) => {
      setData([])
      setPagination(values)
    },
    []
  )

  const updateItem = useCallback((item: Item, indexToUpdate?: number) => {
    setData((prev) => {
      let index = indexToUpdate

      if (index !== undefined) {
        index = prev.findIndex((element) => isEqual(item, element, 'id'))
      }

      const copy = [...prev]

      if (typeof index === 'number') {
        if (index >= 0) copy[index] = item

        if (index === -1) {
          copy.push(item)
        }
      }

      return copy
    })
  }, [])

  return {
    data,
    error,
    total,
    loading,
    totalPages,
    onLoadMore,
    updateItem,
    params: pagination,
    updateParams: updateParams,
    hasMore: pagination?.page + 1 < totalPages
  }
}
