import { z } from 'zod'

import { ProductProduct } from 'dtos'
import {
  Pagination,
  PaginationParams,
  paginationParamsSchema
} from 'services/api/pagination'

export const getProductProductsSchema = paginationParamsSchema.extend({
  filter: z
    .object({
      search: z.string().optional(),
      name: z.string().optional(),
      sku: z.string().optional(),
      category_id: z.string().optional(),
      desactive: z.coerce.boolean().optional(),
      id: z.string().optional(),
      company_id: z.string().optional()
    })
    .optional(),
  sort: z
    .object({
      sequence: z.string().optional()
    })
    .optional()
})

export type GetProductProductsSchema = z.infer<typeof getProductProductsSchema>

export class GetProductProducts extends Pagination<
  ProductProduct,
  GetProductProductsSchema['filter'],
  GetProductProductsSchema['sort']
> {
  protected schema = getProductProductsSchema

  protected mount(
    params: PaginationParams<
      GetProductProductsSchema['filter'],
      GetProductProductsSchema['sort']
    >
  ) {
    const parsed = super.mount(params)

    return {
      ...parsed,
      uri: '/product-products'
    }
  }
}
