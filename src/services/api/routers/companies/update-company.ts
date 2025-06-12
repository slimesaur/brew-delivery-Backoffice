import { z } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { Company } from 'dtos'

export const updateCompanySchema = z.object({
  id: z.string().optional(),
  name: z.string().optional(),
  short_name: z.string().optional(),
  cnpj: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().optional(),
  address: z.string().optional(),
  address_number: z.string(),
  neighborhood: z.string(),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().optional(),
  postal_code: z.string().optional(),
  latitude: z.coerce.number().optional(),
  longitude: z.coerce.number().optional(),
  tax: z.coerce.number().optional(),
  ifood_id: z.string().optional(),
  ifood_use_delivery: z.coerce.boolean().optional()
})

type UpdateCompanyResponse = Company

type RequestType = Api<UpdateCompanySchema, UpdateCompanyResponse>['request']

export type UpdateCompanySchema = z.infer<typeof updateCompanySchema>

export class UpdateCompany extends Api<
  UpdateCompanySchema,
  UpdateCompanyResponse
> {
  protected schema = updateCompanySchema

  protected request: RequestType = async ({ id, ...parsed }) => {
    const { data } = await this.api.patch<UpdateCompanyResponse>(
      '/companies/' + id,
      parsed
    )

    return right(data)
  }
}
