import { z } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { Integration } from 'dtos/models/integrations'

export const createIntegrationSchema = z.object({
  company_id: z.string().uuid(),
  name: z.string().min(1),
  provider: z.string(),
  credentials: z.record(z.unknown()),
  external_id: z.string().optional()
})

type CreateIntegrationResponse = Integration

type RequestType = Api<
  CreateIntegrationSchema,
  CreateIntegrationResponse
>['request']

export type CreateIntegrationSchema = z.infer<typeof createIntegrationSchema>

export class CreateIntegration extends Api<
  CreateIntegrationSchema,
  CreateIntegrationResponse
> {
  protected schema = createIntegrationSchema

  protected request: RequestType = async (parsed) => {
    const { company_id, ...body } = parsed

    const { data } = await this.api.post<CreateIntegrationResponse>(
      `/companies/${company_id}/integrations`,
      body
    )

    return right(data)
  }
}

// @deprecated Use CreateIntegration - mantido para compatibilidade
export const saveIntegrationSchema = z.object({
  company_id: z.string().uuid(),
  provider: z.string(),
  is_connected: z.boolean(),
  configuration: z.record(z.any())
})

export type SaveIntegrationSchema = z.infer<typeof saveIntegrationSchema>

export class SaveIntegration extends Api<SaveIntegrationSchema, Integration> {
  protected schema = saveIntegrationSchema

  protected request: Api<SaveIntegrationSchema, Integration>['request'] =
    async (parsed) => {
      const { company_id, ...body } = parsed

      const { data } = await this.api.post<Integration>(
        `/companies/${company_id}/integrations`,
        body
      )

      return right(data)
    }
}
