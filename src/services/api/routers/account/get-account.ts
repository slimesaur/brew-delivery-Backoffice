import { z } from 'zod'

import { User } from 'dtos'
import {
  Pagination,
  PaginationParams,
  paginationParamsSchema
} from 'services/api/pagination'

export const getAccountsSchema = paginationParamsSchema.extend({
  filter: z
    .object({
      search: z.string().optional(),
      name: z.string().optional(),
      document: z.string().optional(),
      phone: z.string().optional(),
      email: z.string().optional(),
      role: z.string().optional(),
      desactive: z.coerce.boolean().optional()
    })
    .optional(),
  sort: z
    .object({
      name: z.string().optional(),
      email: z.string().optional(),
      phone: z.string().optional(),
      total_orders: z.string().optional(),
      average_ticket: z.string().optional(),
      total_purchases: z.string().optional(),
      last_purchase_date: z.string().optional()
    })
    .optional()
})

export type GetAccountsSchema = z.infer<typeof getAccountsSchema>

export class GetAccounts extends Pagination<
  User,
  GetAccountsSchema['filter'],
  GetAccountsSchema['sort']
> {
  protected schema = getAccountsSchema

  protected mount(
    params: PaginationParams<
      GetAccountsSchema['filter'],
      GetAccountsSchema['sort']
    >
  ) {
    const parsed = super.mount(params)

    return {
      ...parsed,
      uri: '/accounts'
    }
  }
}
