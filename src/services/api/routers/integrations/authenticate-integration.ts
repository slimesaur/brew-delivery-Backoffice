import { z } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { AuthResponse } from 'dtos/models/integrations'

export const authenticateIntegrationSchema = z.object({
  company_id: z.string().uuid(),
  integration_id: z.string().uuid()
})

type AuthenticateIntegrationResponse = AuthResponse

type RequestType = Api<
  AuthenticateIntegrationSchema,
  AuthenticateIntegrationResponse
>['request']

export type AuthenticateIntegrationSchema = z.infer<
  typeof authenticateIntegrationSchema
>

export class AuthenticateIntegration extends Api<
  AuthenticateIntegrationSchema,
  AuthenticateIntegrationResponse
> {
  protected schema = authenticateIntegrationSchema

  protected request: RequestType = async (parsed) => {
    const { company_id, integration_id } = parsed

    const { data } = await this.api.post<AuthenticateIntegrationResponse>(
      `/companies/${company_id}/integrations/${integration_id}/authenticate`
    )

    return right(data)
  }
}
