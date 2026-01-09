import { z, ZodSchema } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { ProductProduct } from 'dtos'

export const createProductProductSchema = z.object({
  product_template_id: z.string(),
  price: z.coerce.number(),
  metadata: z.record(z.any()).optional(),
  active: z.coerce.boolean().optional(),
  company_id: z.string().optional()
})

type CreateProductProductResponse = ProductProduct

type RequestType = Api<
  CreateProductProductSchema,
  CreateProductProductResponse
>['request']

export type CreateProductProductSchema = z.infer<
  typeof createProductProductSchema
>

export class CreateProductProduct extends Api<
  CreateProductProductSchema,
  CreateProductProductResponse
> {
  protected schema =
    createProductProductSchema as ZodSchema<CreateProductProductSchema>

  protected request: RequestType = async (parsed) => {
    const { data } = await this.api.post<CreateProductProductResponse>(
      '/product-products',
      parsed
    )

    return right(data)
  }
}
