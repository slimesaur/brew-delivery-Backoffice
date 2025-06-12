import { z } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { Company } from 'dtos'

export const createCompanySchema = z.object({
  name: z.string(),
  short_name: z.string().optional(),
  cnpj: z.string(),
  phone: z.string(),
  email: z.string().email(),
  address: z.string(),
  address_number: z.string(),
  neighborhood: z.string(),
  city: z.string(),
  state: z.string(),
  country: z.string(),
  postal_code: z.string(),
  latitude: z.coerce.number(),
  longitude: z.coerce.number(),
  tax: z.coerce.number().optional(),
  ifood_id: z.string().optional(),
  ifood_use_delivery: z.coerce.boolean().optional()
})

type CreateCompanyResponse = Company

type RequestType = Api<CreateCompanySchema, CreateCompanyResponse>['request']

export type CreateCompanySchema = z.infer<typeof createCompanySchema>

export class CreateCompany extends Api<
  CreateCompanySchema,
  CreateCompanyResponse
> {
  protected schema = createCompanySchema

  protected request: RequestType = async (parsed) => {
    const { data } = await this.api.post<CreateCompanyResponse>(
      '/companies',
      parsed
    )

    return right(data)
  }
}
