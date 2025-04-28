import { z, ZodSchema } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { ProductProduct } from 'dtos'

export const updateProductProductSchema = z.object({
  id: z.string(),
  price: z.coerce.number().optional(),
  metadata: z.record(z.any()).optional(),
  active: z.coerce.boolean().optional()
})

type UpdateProductProductResponse = ProductProduct

export type UpdateProductProductSchema = z.infer<
  typeof updateProductProductSchema
>

type RequestType = Api<
  UpdateProductProductSchema,
  UpdateProductProductResponse
>['request']

export class UpdateProductProduct extends Api<
  UpdateProductProductSchema,
  UpdateProductProductResponse
> {
  protected schema =
    updateProductProductSchema as ZodSchema<UpdateProductProductSchema>

  protected request: RequestType = async ({ id, ...parsed }) => {
    const { data } = await this.api.patch<UpdateProductProductResponse>(
      `/product-products/${id}`,
      parsed
    )

    return right(data)
  }
}
