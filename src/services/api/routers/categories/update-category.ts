import { z } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { Category } from 'dtos'

export const updateCategorieschema = z.object({
  id: z.string().optional(),
  base_value: z.coerce
    .number()
    .transform((val) => (isNaN(val) ? 0 : val))
    .optional(),
  per_km_value: z.coerce
    .number()
    .transform((val) => (isNaN(val) ? 0 : val))
    .optional(),
  max_distance: z.coerce
    .number()
    .transform((val) => (isNaN(val) ? 0 : val))
    .optional(),
  other_values: z
    .record(z.coerce.number().transform((val) => (isNaN(val) ? 0 : val)))
    .optional(),
  company_id: z.string().optional()
})

type UpdateCategoryResponse = Category

type RequestType = Api<UpdateCategorieschema, UpdateCategoryResponse>['request']

export type UpdateCategorieschema = z.infer<typeof updateCategorieschema>

export class UpdateCategory extends Api<
  UpdateCategorieschema,
  UpdateCategoryResponse
> {
  protected schema = updateCategorieschema

  protected request: RequestType = async ({ id, ...parsed }) => {
    const { data } = await this.api.patch<UpdateCategoryResponse>(
      '/categories/' + id,
      parsed
    )

    return right(data)
  }
}
