import { z } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { Category } from 'dtos'

export const updateCategorieschema = z.object({
  id: z.string(),
  name: z.string().optional(),
  description: z.string().optional(),
  sequence: z
    .union([z.coerce.number(), z.undefined()])
    .transform((val) => (val === undefined || isNaN(val) ? 0 : val))
    .optional(),
  parent_id: z.string().optional(),
  image_id: z.string().nullable().optional(),
  selected_image_id: z.string().nullable().optional()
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
