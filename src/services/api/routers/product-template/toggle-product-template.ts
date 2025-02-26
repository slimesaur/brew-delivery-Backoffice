import { z } from 'zod'

import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { ProductTemplate } from 'dtos'

export const toggleProductTemplateSchema = z.object({
  product_template_id: z.string()
})

type ToggleProductTemplateResponse = ProductTemplate

export type ToggleProductTemplateSchema = z.infer<
  typeof toggleProductTemplateSchema
>

type RequestType = Api<
  ToggleProductTemplateSchema,
  ToggleProductTemplateResponse
>['request']

export class ToggleProductTemplate extends Api<
  ToggleProductTemplateSchema,
  ToggleProductTemplateResponse
> {
  protected schema = toggleProductTemplateSchema

  protected request: RequestType = async (parsed) => {
    const { data } = await this.api.post<ToggleProductTemplateResponse>(
      `/product-templates/${parsed.product_template_id}/toggle`,
      parsed
    )

    return right(data)
  }
}
