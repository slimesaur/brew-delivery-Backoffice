import { z } from 'zod'

import { Company } from 'dtos'
import {
  Pagination,
  PaginationParams,
  paginationParamsSchema
} from 'services/api/pagination'

export const getCompaniesSchema = paginationParamsSchema.extend({
  filter: z
    .object({
      name: z.string().optional(),
      cnpj: z.string().optional(),
      id: z.string().optional(),
      desactive: z.coerce.boolean().optional()
    })
    .optional(),
  sort: z
    .object({
      name: z.string().optional(),
      cnpj: z.string().optional()
    })
    .optional()
})

export type GetCompaniesSchema = z.infer<typeof getCompaniesSchema>

export class GetCompanies extends Pagination<
  Company,
  GetCompaniesSchema['filter'],
  GetCompaniesSchema['sort']
> {
  protected schema = getCompaniesSchema

  protected mount(
    params: PaginationParams<
      GetCompaniesSchema['filter'],
      GetCompaniesSchema['sort']
    >
  ) {
    const parsed = super.mount(params)

    return {
      ...parsed,
      uri: '/companies'
    }
  }
}
