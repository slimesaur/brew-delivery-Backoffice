import { z } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { ProductTemplate } from 'dtos'

export const createProductTemplateSchema = z.object({
  name: z.string(),
  sequence: z.number(),
  standard_price: z.number(),
  sku: z.string().optional(),
  category_id: z.string().optional(),
  sub_category_id: z.string().optional(),
  description: z.string().optional(),
  metadata: z.record(z.any()).optional()
})

type CreateProductTemplateResponse = ProductTemplate

type RequestType = Api<
  CreateProductTemplateSchema,
  CreateProductTemplateResponse
>['request']

export type CreateProductTemplateSchema = z.infer<
  typeof createProductTemplateSchema
>

export class CreateProductTemplate extends Api<
  CreateProductTemplateSchema,
  CreateProductTemplateResponse
> {
  protected schema = createProductTemplateSchema

  protected request: RequestType = async (parsed) => {
    const { data } = await this.api.post<CreateProductTemplateResponse>(
      '/product-templates',
      parsed
    )

    return right(data)
  }
}
