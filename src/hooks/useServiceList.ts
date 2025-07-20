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
  sort?: (prev: Item, update: Item) => number
}

export interface UseServiceList<
  Item,
  Filter extends CustomExtends = Record<string, any>,
  Sort extends CustomExtends = Record<string, any>
> {
  data: Item[]
  error: AppError | null
  loading: boolean
  total: number
  totalPages: number
  onLoadMore: () => void
  updateItem: (item: Item, indexToUpdate?: number) => void
  params: PaginationParams<Filter, Sort>
  updateParams: (
    values:
      | PaginationParams<Filter, Sort>
      | ((
          state: PaginationParams<Filter, Sort>
        ) => PaginationParams<Filter, Sort>)
  ) => void
  hasMore: boolean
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
  loadOnStart = true,
  mode = 'infinity',
  filter = defaultFilter,
  sort
}: UseServiceListProps<Item, Filter, Sort>): UseServiceList<
  Item,
  Filter,
  Sort
> {
  const [data, setData] = useState(initialData)
  const [error, setError] = useState<AppError | null>(null)
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const isFirst = useRef(true)
  const inLoading = useRef(false)

  const [pagination, setPagination] = useState<PaginationParams<Filter, Sort>>({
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
      if (inLoading.current) return

      inLoading.current = true
      setLoading(true)
      setError(null)

      try {
        const result = await apiInstance.execute()

        if (result.isLeft()) {
          setError(result.value)
        } else {
          const { data, total, total_pages } = result.value

          setData((prev) => {
            if (mode === 'infinity') {
              const filtered = filter(prev, data)

              if (sort) {
                filtered.sort((a, b) => sort(a, b))
              }

              return filtered
            }

            return data
          })
          setTotal(total)
          setTotalPages(total_pages)
        }
      } catch (err: any) {
        setError(err)
      } finally {
        setLoading(false)
        inLoading.current = false
      }
    }

    fetchData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pagination])

  const onLoadMore = useCallback(() => {
    setPagination((prev) => ({ ...prev, page: (prev.page ?? 0) + 1 }))
  }, [])

  const updateParams = useCallback(
    (values: Parameters<typeof setPagination>[0]) => {
      inLoading.current = false
      setData([])
      setPagination(values)
    },
    []
  )

  const updateItem = useCallback(
    (item: Item, indexToUpdate?: number) => {
      setData((prev) => {
        let index = indexToUpdate

        if (index === undefined) {
          index = prev.findIndex((element) => isEqual(item, element, 'id'))
        }

        const copy = [...prev]

        if (typeof index === 'number') {
          if (index >= 0) copy[index] = item

          if (index === -1) {
            copy.push(item)
          }
        }

        if (sort) {
          return copy.sort((a, b) => sort(a, b))
        }

        return copy
      })
    },
    [sort]
  )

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
    hasMore: (pagination?.page ?? 0) + 1 < totalPages
  }
}
