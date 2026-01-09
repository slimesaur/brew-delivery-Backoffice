import { z } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { IntegrationsResponse } from 'dtos/models/integrations'

export const getIntegrationsSchema = z.object({
  company_id: z.string().uuid(),
  provider: z.string().optional(),
  deleted: z.enum(['true', 'all']).optional()
})

type GetIntegrationsResponse = IntegrationsResponse

type RequestType = Api<
  GetIntegrationsSchema,
  GetIntegrationsResponse
>['request']

export type GetIntegrationsSchema = z.infer<typeof getIntegrationsSchema>

export class GetIntegrations extends Api<
  GetIntegrationsSchema,
  GetIntegrationsResponse
> {
  protected schema = getIntegrationsSchema

  protected request: RequestType = async (parsed) => {
    const { company_id, provider, deleted } = parsed
    const searchParams = new URLSearchParams()

    if (provider) searchParams.set('provider', provider)

    if (deleted) searchParams.set('deleted', deleted)

    const params = searchParams.toString()
    const query = params ? `?${params}` : ''

    const { data } = await this.api.get<GetIntegrationsResponse>(
      `/companies/${company_id}/integrations${query}`
    )

    return right(data)
  }
}
