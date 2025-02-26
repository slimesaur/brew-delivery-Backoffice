import { z } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { ProductTemplate } from 'dtos'

export const updateProductTemplateSchema = z.object({
  id: z.string(),
  name: z.string().optional(),
  sku: z.string().optional(),
  sequence: z.number().optional(),
  attachment_id: z.string().nullable().optional(),
  category_id: z.string().nullable().optional(),
  sub_category_id: z.string().nullable().optional(),
  description: z.string().optional(),
  standardPrice: z.number().optional(),
  metadata: z.record(z.any()).optional()
})

type UpdateProductTemplateResponse = ProductTemplate

export type UpdateProductTemplateSchema = z.infer<
  typeof updateProductTemplateSchema
>

type RequestType = Api<
  UpdateProductTemplateSchema,
  UpdateProductTemplateResponse
>['request']

export class UpdateProductTemplate extends Api<
  UpdateProductTemplateSchema,
  UpdateProductTemplateResponse
> {
  protected schema = updateProductTemplateSchema

  protected request: RequestType = async ({ id, ...parsed }) => {
    const { data } = await this.api.patch<UpdateProductTemplateResponse>(
      `/product-templates/${id}`,
      parsed
    )

    return right(data)
  }
}
