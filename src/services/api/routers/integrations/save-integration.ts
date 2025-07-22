import { z } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { ProviderConfiguration } from 'dtos/models/integrations'

export const saveIntegrationSchema = z.object({
  company_id: z.string().uuid(),
  provider: z.string(),
  is_connected: z.boolean(),
  configuration: z.record(z.any())
})

type SaveIntegrationResponse = ProviderConfiguration

type RequestType = Api<
  SaveIntegrationSchema,
  SaveIntegrationResponse
>['request']

export type SaveIntegrationSchema = z.infer<typeof saveIntegrationSchema>

export class SaveIntegration extends Api<
  SaveIntegrationSchema,
  SaveIntegrationResponse
> {
  protected schema = saveIntegrationSchema

  protected request: RequestType = async (parsed) => {
    const { company_id, ...body } = parsed

    const { data } = await this.api.post<SaveIntegrationResponse>(
      `/companies/${company_id}/integrations`,
      body
    )

    return right(data)
  }
}
