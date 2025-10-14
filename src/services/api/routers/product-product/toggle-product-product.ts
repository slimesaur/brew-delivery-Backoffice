import { z } from 'zod'

import { right } from 'utils/either'

import { Api } from 'services/api/api'

export const toggleProductProductSchema = z.object({
  product_product_id: z.string()
})

type ToggleProductProductResponse = null

export type ToggleProductProductSchema = z.infer<
  typeof toggleProductProductSchema
>

type RequestType = Api<
  ToggleProductProductSchema,
  ToggleProductProductResponse
>['request']

export class ToggleProductProduct extends Api<
  ToggleProductProductSchema,
  ToggleProductProductResponse
> {
  protected schema = toggleProductProductSchema

  protected request: RequestType = async (parsed) => {
    const { data } = await this.api.post<ToggleProductProductResponse>(
      `/product-products/${parsed.product_product_id}/toggle`,
      parsed
    )

    return right(data)
  }
}
