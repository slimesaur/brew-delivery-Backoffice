import { z } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { Storefront } from 'dtos'

export const getDefaultStorefrontSchema = z.object({})

type GetDefaultStorefrontResponse = Storefront | null

type RequestType = Api<
  GetDefaultStorefrontSchema,
  GetDefaultStorefrontResponse
>['request']

export type GetDefaultStorefrontSchema = z.infer<
  typeof getDefaultStorefrontSchema
>

export class GetDefaultStorefront extends Api<
  GetDefaultStorefrontSchema,
  GetDefaultStorefrontResponse
> {
  protected schema = getDefaultStorefrontSchema

  protected request: RequestType = async () => {
    const { data } = await this.api.get<GetDefaultStorefrontResponse>(
      '/storefronts/default'
    )

    return right(data)
  }
}
