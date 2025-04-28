import { z } from 'zod'

import { ProductTemplate } from 'dtos'
import {
  Pagination,
  PaginationParams,
  paginationParamsSchema
} from 'services/api/pagination'

export const getProductTemplatesSchema = paginationParamsSchema.extend({
  filter: z
    .object({
      name: z.string().optional(),
      sku: z.string().optional(),
      category_id: z.string().optional(),
      desactive: z.coerce.boolean().optional(),
      id: z.string().optional()
    })
    .optional(),
  sort: z
    .object({
      sequence: z.string().optional(),
      name: z.string().optional()
    })
    .optional()
})

export type GetProductTemplatesSchema = z.infer<
  typeof getProductTemplatesSchema
>

export class GetProductTemplates extends Pagination<
  ProductTemplate,
  GetProductTemplatesSchema['filter'],
  GetProductTemplatesSchema['sort']
> {
  protected schema = getProductTemplatesSchema

  protected mount(
    params: PaginationParams<
      GetProductTemplatesSchema['filter'],
      GetProductTemplatesSchema['sort']
    >
  ) {
    const parsed = super.mount(params)

    return {
      ...parsed,
      uri: '/product-templates'
    }
  }
}
