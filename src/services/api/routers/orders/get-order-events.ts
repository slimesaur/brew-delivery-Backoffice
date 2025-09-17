import { z } from 'zod'

import { OrderEvent } from 'dtos'
import {
  Pagination,
  PaginationParams,
  paginationParamsSchema
} from 'services/api/pagination'

export const getOrderEventsSchema = paginationParamsSchema.extend({
  filter: z
    .object({
      order_id: z.string().optional(),
      pending_events: z.coerce.boolean().optional()
    })
    .optional(),
  sort: z
    .object({
      created_at: z.string().optional()
    })
    .optional()
})

export type GetOrderEventsSchema = z.infer<typeof getOrderEventsSchema>

export class GetOrderEvents extends Pagination<
  OrderEvent,
  GetOrderEventsSchema['filter'],
  GetOrderEventsSchema['sort']
> {
  protected schema = getOrderEventsSchema

  protected mount(
    params: PaginationParams<
      GetOrderEventsSchema['filter'],
      GetOrderEventsSchema['sort']
    >
  ) {
    const parsed = super.mount(params)

    return {
      ...parsed,
      uri: '/order-events'
    }
  }
}
