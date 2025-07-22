import { z } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { ProviderConfiguration } from 'dtos/models/integrations'

export const getIntegrationsSchema = z.object({
  company_id: z.string().uuid()
})

type GetIntegrationsResponse = ProviderConfiguration[]

type RequestType = Api<
  GetIntegrationsSchema,
  GetIntegrationsResponse
>['request']

export type GetIntegrationsSchema = z.infer<typeof getIntegrationsSchema>

export class GetIntegrations extends Api<
  GetIntegrationsSchema,
  GetIntegrationsResponse
> {
  protected schema = getIntegrationsSchema

  protected request: RequestType = async (parsed) => {
    const { data } = await this.api.get<GetIntegrationsResponse>(
      `/companies/${parsed.company_id}/integrations`
    )

    return right(data)
  }
}
