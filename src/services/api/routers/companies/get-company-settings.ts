import { z } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { Company, Menu } from 'dtos'

export const getCompanySettingsSchema = z.object({
  company_id: z.string()
})

type GetCompanySettingsResponse = {
  company: Company
  menu: Menu | null
}

type RequestType = Api<
  GetCompanySettingsSchema,
  GetCompanySettingsResponse
>['request']

export type GetCompanySettingsSchema = z.infer<typeof getCompanySettingsSchema>

export class GetCompanySettings extends Api<
  GetCompanySettingsSchema,
  GetCompanySettingsResponse
> {
  protected schema = getCompanySettingsSchema

  protected request: RequestType = async (parsed) => {
    const { data } = await this.api.get<GetCompanySettingsResponse>(
      `/companies/${parsed.company_id}/settings`
    )

    return right(data)
  }
}
