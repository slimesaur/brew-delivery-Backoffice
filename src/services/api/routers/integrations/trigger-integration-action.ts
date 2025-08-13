import { z } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'

export const triggerIntegrationActionSchema = z.object({
  company_id: z.string().uuid(),
  provider: z.string(),
  action: z.string(),
  data: z.record(z.any()).optional()
})

type TriggerIntegrationActionResponse = {
  success: boolean
  message?: string
  data?: any
}

type RequestType = Api<
  TriggerIntegrationActionSchema,
  TriggerIntegrationActionResponse
>['request']

export type TriggerIntegrationActionSchema = z.infer<
  typeof triggerIntegrationActionSchema
>

export class TriggerIntegrationAction extends Api<
  TriggerIntegrationActionSchema,
  TriggerIntegrationActionResponse
> {
  protected schema = triggerIntegrationActionSchema

  protected request: RequestType = async (parsed) => {
    const { company_id, provider, ...body } = parsed

    const { data } = await this.api.post<TriggerIntegrationActionResponse>(
      `/companies/${company_id}/integrations/${provider}`,
      body
    )

    return right(data)
  }
}
