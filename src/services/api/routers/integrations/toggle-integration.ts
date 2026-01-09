import { z } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { Integration } from 'dtos/models/integrations'

export const toggleIntegrationSchema = z.object({
  company_id: z.string().uuid(),
  integration_id: z.string().uuid()
})

type ToggleIntegrationResponse = Integration

type RequestType = Api<
  ToggleIntegrationSchema,
  ToggleIntegrationResponse
>['request']

export type ToggleIntegrationSchema = z.infer<typeof toggleIntegrationSchema>

export class ToggleIntegration extends Api<
  ToggleIntegrationSchema,
  ToggleIntegrationResponse
> {
  protected schema = toggleIntegrationSchema

  protected request: RequestType = async (parsed) => {
    const { company_id, integration_id } = parsed

    const { data } = await this.api.post<ToggleIntegrationResponse>(
      `/companies/${company_id}/integrations/${integration_id}/toggle`
    )

    return right(data)
  }
}
