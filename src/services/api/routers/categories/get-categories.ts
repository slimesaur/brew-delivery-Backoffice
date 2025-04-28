import { z } from 'zod'

import { Category } from 'dtos'
import {
  Pagination,
  PaginationParams,
  paginationParamsSchema
} from 'services/api/pagination'

export const getCategoriesSchema = paginationParamsSchema.extend({
  filter: z
    .object({
      name: z.string().optional(),
      cnpj: z.string().optional(),
      id: z.string().optional(),
      parent_id: z.string().optional().nullable(),
      desactive: z.coerce.boolean().optional()
    })
    .optional(),
  sort: z
    .object({
      sequence: z.string().optional()
    })
    .optional()
})

export type GetCategoriesSchema = z.infer<typeof getCategoriesSchema>

export class GetCategories extends Pagination<
  Category,
  GetCategoriesSchema['filter'],
  GetCategoriesSchema['sort']
> {
  protected schema = getCategoriesSchema

  protected mount(
    params: PaginationParams<
      GetCategoriesSchema['filter'],
      GetCategoriesSchema['sort']
    >
  ) {
    const parsed = super.mount(params)

    return {
      ...parsed,
      uri: '/categories'
    }
  }
}
