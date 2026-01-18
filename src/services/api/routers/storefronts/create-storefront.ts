import { z } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { Storefront, storefrontThemeSchema } from 'dtos'

export const createStorefrontSchema = z.object({
  company_id: z.string().optional(),
  slug: z.string().optional(),
  domain: z.string().optional().nullable(),
  multiStoreEnabled: z.boolean().optional(),
  theme: storefrontThemeSchema.optional(),
  logo_id: z.string().uuid().optional().nullable(),
  small_logo_id: z.string().uuid().optional().nullable(),
  favicon_id: z.string().uuid().optional().nullable()
})

type CreateStorefrontResponse = Storefront

type RequestType = Api<
  CreateStorefrontSchema,
  CreateStorefrontResponse
>['request']

export type CreateStorefrontSchema = z.infer<typeof createStorefrontSchema>

export class CreateStorefront extends Api<
  CreateStorefrontSchema,
  CreateStorefrontResponse
> {
  protected schema = createStorefrontSchema

  protected request: RequestType = async (parsed) => {
    const { data } = await this.api.post<CreateStorefrontResponse>(
      '/storefronts',
      parsed
    )

    return right(data)
  }
}
