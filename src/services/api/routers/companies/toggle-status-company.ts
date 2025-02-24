import { z } from 'zod'

import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { Company } from 'dtos'

export const toggleStatusCompanySchema = z.object({
  company_id: z.string()
})

type ToggleStatusCompanyResponse = Company

export type ToggleStatusCompanySchema = z.infer<
  typeof toggleStatusCompanySchema
>

type RequestType = Api<
  ToggleStatusCompanySchema,
  ToggleStatusCompanyResponse
>['request']

export class ToggleStatusCompany extends Api<
  ToggleStatusCompanySchema,
  ToggleStatusCompanyResponse
> {
  protected schema = toggleStatusCompanySchema

  protected request: RequestType = async (parsed) => {
    const { data } = await this.api.post<ToggleStatusCompanyResponse>(
      `/companies/${parsed.company_id}/status`,
      parsed
    )

    return right(data)
  }
}
