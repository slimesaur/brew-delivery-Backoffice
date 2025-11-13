import { z, ZodSchema } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { ProductTemplate } from 'dtos'

export const updateProductTemplateSchema = z.object({
  id: z.string(),
  name: z.string(),
  sequence: z
    .union([z.coerce.number(), z.undefined()])
    .transform((val) => (val === undefined || isNaN(val) ? 0 : val)),
  standard_price: z
    .union([z.coerce.number(), z.undefined()])
    .transform((val) => (val === undefined || isNaN(val) ? 0 : val)),
  sku: z.string().optional(),
  ean: z.string().optional(),
  category_id: z.string().optional(),
  sub_category_id: z.string().optional(),
  description: z.string().optional().nullable(),
  metadata: z.record(z.any()).optional(),
  image: z.instanceof(File).optional()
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
  protected schema =
    updateProductTemplateSchema as ZodSchema<UpdateProductTemplateSchema>

  protected request: RequestType = async ({ id, ...parsed }) => {
    let payload

    if (parsed.image) payload = this.objectToFormData(parsed)
    else payload = parsed

    const { data } = await this.api.patch<UpdateProductTemplateResponse>(
      `/product-templates/${id}`,
      payload
    )

    return right(data)
  }
}
