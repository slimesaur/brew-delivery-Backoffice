import { z } from 'zod'

import { left, right } from 'utils/either'
import { Api } from './api'
import { AppError } from 'errors'

export type FilterExtends = Record<string, any> | undefined

export interface PaginationParams<
  T extends FilterExtends = Record<string, any>
> {
  page?: number
  limit?: number
  search?: string
  filter?: T
}

export interface PaginationdResult<T> {
  data: T[]
  page: number
  limit: number
  total: number
  total_pages: number
}

export const paginationParamsSchema = z.object({
  page: z.number().min(0).optional(),
  limit: z.number().min(1).optional(),
  search: z.string().optional(),
  filter: z.object({}).optional()
})

export abstract class Pagination<
  Data,
  Filter extends FilterExtends
> extends Api<PaginationParams<Filter>, PaginationdResult<Data>> {
  constructor(data?: PaginationParams<Filter>) {
    super(data)

    if (!this.data) this.data = {}

    this.data.page = this.data?.page || 0
    this.data.limit = this.data?.limit || 40
  }

  protected request: Api<
    PaginationParams<Filter>,
    PaginationdResult<Data>
  >['request'] = async (parsed) => {
    const { uri, page, filter, limit, search } = this.mount(parsed)

    if (!uri)
      return left(
        new AppError({
          message: 'Missing URI to request',
          friendlyMessage: 'Necessário informar a URL para requisição'
        })
      )

    const { data } = await this.api.get<PaginationdResult<Data>>(uri, {
      params: {
        page: page,
        limit: limit,
        search: search,
        filter: filter
      }
    })

    return right(data)
  }

  protected mount(params: PaginationParams<Filter>) {
    const filter: Record<string, any> = {}

    if (params.filter) {
      Object.entries(params.filter).map(([key, value]) => {
        if (typeof value !== 'undefined') filter[key] = value
      })
    }

    return {
      page: params.page || 0,
      limit: params.limit || 40,
      search: params.search,
      filter: filter,
      uri: ''
    }
  }
}
