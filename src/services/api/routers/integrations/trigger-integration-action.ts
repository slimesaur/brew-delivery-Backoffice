import { z } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { IntegrationRequestResponse } from 'dtos/models/integrations'

export const triggerIntegrationActionSchema = z.object({
  company_id: z.string().uuid(),
  integration_id: z.string().uuid(),
  action: z.string(),
  params: z.record(z.any()).optional()
})

type RequestType = Api<
  TriggerIntegrationActionSchema,
  IntegrationRequestResponse
>['request']

export type TriggerIntegrationActionSchema = z.infer<
  typeof triggerIntegrationActionSchema
>

export class TriggerIntegrationAction extends Api<
  TriggerIntegrationActionSchema,
  IntegrationRequestResponse
> {
  protected schema = triggerIntegrationActionSchema

  protected request: RequestType = async (parsed) => {
    const { company_id, integration_id, action, params } = parsed

    const { data } = await this.api.post<IntegrationRequestResponse>(
      `/companies/${company_id}/integrations/${integration_id}/request`,
      { action, params }
    )

    return right(data)
  }
}
