import { z } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'

export const getOAuthUrlSchema = z.object({
  company_id: z.string().uuid(),
  provider: z.string()
})

type GetOAuthUrlResponse = {
  oauth_url: string
}

type RequestType = Api<GetOAuthUrlSchema, GetOAuthUrlResponse>['request']

export type GetOAuthUrlSchema = z.infer<typeof getOAuthUrlSchema>

export class GetOAuthUrl extends Api<GetOAuthUrlSchema, GetOAuthUrlResponse> {
  protected schema = getOAuthUrlSchema

  protected request: RequestType = async (parsed) => {
    const { company_id, provider } = parsed

    const { data } = await this.api.get<GetOAuthUrlResponse>(
      `/companies/${company_id}/integrations/${provider}/authorize`
    )

    return right(data)
  }
}
