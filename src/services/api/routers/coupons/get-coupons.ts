import { z } from 'zod'

import { Coupon } from 'dtos'
import {
  Pagination,
  PaginationParams,
  paginationParamsSchema
} from 'services/api/pagination'

export const getCouponsSchema = paginationParamsSchema.extend({
  filter: z
    .object({
      code: z.string().optional(),
      name: z.string().optional(),
      type: z.string().optional(),
      active: z.coerce.boolean().optional(),
      company_id: z.string().optional(),
      desactive: z.coerce.boolean().optional()
    })
    .optional(),
  sort: z
    .object({
      name: z.string().optional(),
      code: z.string().optional(),
      created_at: z.string().optional(),
      expires_at: z.string().optional()
    })
    .optional()
})

export type GetCouponsSchema = z.infer<typeof getCouponsSchema>

export class GetCoupons extends Pagination<
  Coupon,
  GetCouponsSchema['filter'],
  GetCouponsSchema['sort']
> {
  protected schema = getCouponsSchema

  protected mount(
    params: PaginationParams<
      GetCouponsSchema['filter'],
      GetCouponsSchema['sort']
    >
  ) {
    const parsed = super.mount(params)

    return {
      ...parsed,
      uri: '/coupons'
    }
  }
}
