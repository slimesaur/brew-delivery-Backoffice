import { z } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'

export const deleteIntegrationSchema = z.object({
  company_id: z.string().uuid(),
  integration_id: z.string().uuid()
})

type DeleteIntegrationResponse = void

type RequestType = Api<
  DeleteIntegrationSchema,
  DeleteIntegrationResponse
>['request']

export type DeleteIntegrationSchema = z.infer<typeof deleteIntegrationSchema>

export class DeleteIntegration extends Api<
  DeleteIntegrationSchema,
  DeleteIntegrationResponse
> {
  protected schema = deleteIntegrationSchema

  protected request: RequestType = async (parsed) => {
    const { company_id, integration_id } = parsed

    await this.api.delete(
      `/companies/${company_id}/integrations/${integration_id}`
    )

    return right(undefined)
  }
}
