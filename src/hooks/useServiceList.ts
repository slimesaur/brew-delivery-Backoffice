import { AppError } from 'errors'
import { useCallback, useEffect, useRef, useState } from 'react'

import {
  PaginationParams,
  Pagination,
  FilterExtends
} from 'services/api/pagination'

export type UseServiceListProps<
  Item,
  Filter extends FilterExtends = Record<string, any>
> = {
  klass: new (data: PaginationParams<Filter>) => Pagination<Item, Filter>
  initialData?: Item[]
  params?: PaginationParams<Filter>
  loadOnStart?: boolean
}

const defaultPagination = { limit: 40, page: 0 }

export function useServiceList<Item, Filter extends FilterExtends | undefined>({
  klass: Klass,
  initialData = [],
  params,
  loadOnStart
}: UseServiceListProps<Item, Filter>) {
  const [data, setData] = useState(initialData)
  const [error, setError] = useState<AppError | null>(null)
  const [loading, setLoading] = useState(false)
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

          setData(data)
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
      setPagination(values)
    },
    []
  )

  return {
    data,
    error,
    total,
    loading,
    totalPages,
    onLoadMore,
    params: pagination,
    updateParams: updateParams,
    hasMore: pagination?.page + 1 < totalPages
  }
}
