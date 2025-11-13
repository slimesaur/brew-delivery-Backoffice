import { z, ZodSchema } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { ProductTemplate } from 'dtos'

export const createProductTemplateSchema = z.object({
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
  description: z.string().optional().nullable(),
  metadata: z.record(z.any()).optional(),
  image: z.instanceof(File).optional()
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
  protected schema =
    createProductTemplateSchema as ZodSchema<CreateProductTemplateSchema>

  protected request: RequestType = async (parsed) => {
    let payload

    if (parsed.image) payload = this.objectToFormData(parsed)
    else payload = parsed

    const { data } = await this.api.post<CreateProductTemplateResponse>(
      '/product-templates',
      payload
    )

    return right(data)
  }
}
