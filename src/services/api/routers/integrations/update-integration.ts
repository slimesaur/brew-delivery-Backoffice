import { z } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { Integration } from 'dtos/models/integrations'

export const updateIntegrationSchema = z.object({
  company_id: z.string().uuid(),
  integration_id: z.string().uuid(),
  name: z.string().optional(),
  credentials: z.record(z.unknown()).optional(),
  external_id: z.string().nullable().optional(),
  status: z.enum(['ACTIVE', 'INACTIVE', 'EXPIRED', 'ERROR'] as const).optional()
})

type UpdateIntegrationResponse = Integration

type RequestType = Api<
  UpdateIntegrationSchema,
  UpdateIntegrationResponse
>['request']

export type UpdateIntegrationSchema = z.infer<typeof updateIntegrationSchema>

export class UpdateIntegration extends Api<
  UpdateIntegrationSchema,
  UpdateIntegrationResponse
> {
  protected schema = updateIntegrationSchema

  protected request: RequestType = async (parsed) => {
    const { company_id, integration_id, ...body } = parsed

    const { data } = await this.api.put<UpdateIntegrationResponse>(
      `/companies/${company_id}/integrations/${integration_id}`,
      body
    )

    return right(data)
  }
}
