import { z } from 'zod'

import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { Company } from 'dtos'

export const toggleCompanySchema = z.object({
  company_id: z.string()
})

type ToggleCompanyResponse = Company

export type ToggleCompanySchema = z.infer<typeof toggleCompanySchema>

type RequestType = Api<ToggleCompanySchema, ToggleCompanyResponse>['request']

export class ToggleCompany extends Api<
  ToggleCompanySchema,
  ToggleCompanyResponse
> {
  protected schema = toggleCompanySchema

  protected request: RequestType = async (parsed) => {
    const { data } = await this.api.post<ToggleCompanyResponse>(
      `/companies/${parsed.company_id}/toggle`,
      parsed
    )

    return right(data)
  }
}
