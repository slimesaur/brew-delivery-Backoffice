import { z } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { Integration } from 'dtos/models/integrations'

export const getIntegrationSchema = z.object({
  company_id: z.string().uuid(),
  integration_id: z.string().uuid()
})

type GetIntegrationResponse = Integration

type RequestType = Api<GetIntegrationSchema, GetIntegrationResponse>['request']

export type GetIntegrationSchema = z.infer<typeof getIntegrationSchema>

export class GetIntegration extends Api<
  GetIntegrationSchema,
  GetIntegrationResponse
> {
  protected schema = getIntegrationSchema

  protected request: RequestType = async (parsed) => {
    const { company_id, integration_id } = parsed

    const { data } = await this.api.get<GetIntegrationResponse>(
      `/companies/${company_id}/integrations/${integration_id}`
    )

    return right(data)
  }
}
