import { z } from 'zod'

import { Order } from 'dtos'
import {
  Pagination,
  PaginationParams,
  paginationParamsSchema
} from 'services/api/pagination'

export const getOrdersSchema = paginationParamsSchema.extend({
  filter: z
    .object({
      coupon: z.string().optional(),
      display_id: z.string().optional(),
      client_name: z.string().optional(),
      client_id: z.string().optional(),
      pending_events: z.string().optional(),
      id: z.string().optional(),
      invoice: z.string().optional(), // OrderInvoiceStatus and WITH | WITHOUT
      status: z.string().optional(), // OrderStatus
      start_date: z.string().optional(),
      end_date: z.string().optional()
    })
    .optional(),
  sort: z
    .object({
      display_id: z.string().optional(),
      created_at: z.string().optional()
    })
    .optional()
})

export type GetOrdersSchema = z.infer<typeof getOrdersSchema>

export class GetOrders extends Pagination<
  Order,
  GetOrdersSchema['filter'],
  GetOrdersSchema['sort']
> {
  protected schema = getOrdersSchema

  protected mount(
    params: PaginationParams<GetOrdersSchema['filter'], GetOrdersSchema['sort']>
  ) {
    const parsed = super.mount(params)

    return {
      ...parsed,
      uri: '/orders'
    }
  }
}
