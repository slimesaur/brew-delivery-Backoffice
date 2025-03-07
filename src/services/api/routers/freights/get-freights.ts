import { z } from 'zod'

import { Freight } from 'dtos'
import {
  Pagination,
  PaginationParams,
  paginationParamsSchema
} from 'services/api/pagination'

export const getFreightsSchema = paginationParamsSchema.extend({
  filter: z
    .object({
      name: z.string().optional(),
      cnpj: z.string().optional(),
      id: z.string().optional()
    })
    .optional(),
  sort: z.object({}).optional()
})

export type GetFreightsSchema = z.infer<typeof getFreightsSchema>

export class GetFreights extends Pagination<
  Freight,
  GetFreightsSchema['filter'],
  GetFreightsSchema['sort']
> {
  protected schema = getFreightsSchema

  protected mount(
    params: PaginationParams<
      GetFreightsSchema['filter'],
      GetFreightsSchema['sort']
    >
  ) {
    const parsed = super.mount(params)

    return {
      ...parsed,
      uri: '/freights'
    }
  }
}
