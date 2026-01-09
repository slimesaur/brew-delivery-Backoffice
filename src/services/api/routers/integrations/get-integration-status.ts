import { z } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { ProviderStatus } from 'dtos/models/integrations'

export const getIntegrationStatusSchema = z.object({
  company_id: z.string().uuid(),
  integration_id: z.string().uuid()
})

type GetIntegrationStatusResponse = ProviderStatus

type RequestType = Api<
  GetIntegrationStatusSchema,
  GetIntegrationStatusResponse
>['request']

export type GetIntegrationStatusSchema = z.infer<
  typeof getIntegrationStatusSchema
>

export class GetIntegrationStatus extends Api<
  GetIntegrationStatusSchema,
  GetIntegrationStatusResponse
> {
  protected schema = getIntegrationStatusSchema

  protected request: RequestType = async (parsed) => {
    const { company_id, integration_id } = parsed

    const { data } = await this.api.get<GetIntegrationStatusResponse>(
      `/companies/${company_id}/integrations/${integration_id}/status`
    )

    return right(data)
  }
}
