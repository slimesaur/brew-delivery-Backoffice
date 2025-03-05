import { z } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { Category } from 'dtos'

export const updateCategorieschema = z.object({
  id: z.string(),
  name: z.string().optional(),
  description: z.string().optional().nullable(),
  sequence: z
    .union([z.coerce.number(), z.undefined()])
    .transform((val) => (val === undefined || isNaN(val) ? 0 : val))
    .optional(),
  parent_id: z.string().optional().nullable(),
  image: z.instanceof(File).optional(),
  selected_image: z.instanceof(File).optional()
})

type UpdateCategoryResponse = Category

export type UpdateCategorieschema = z.infer<typeof updateCategorieschema>

type RequestType = Api<UpdateCategorieschema, UpdateCategoryResponse>['request']

export class UpdateCategory extends Api<
  UpdateCategorieschema,
  UpdateCategoryResponse
> {
  protected schema = updateCategorieschema

  protected request: RequestType = async ({ id, ...parsed }) => {
    let payload

    if (parsed.image || parsed.selected_image) {
      payload = this.objectToFormData(parsed)
    } else {
      payload = parsed
    }

    const { data } = await this.api.patch<UpdateCategoryResponse>(
      '/categories/' + id,
      payload
    )

    return right(data)
  }
}
