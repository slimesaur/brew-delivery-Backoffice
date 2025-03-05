import { z, ZodSchema } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { Category } from 'dtos'

export const createCategorieschema = z.object({
  name: z.string(),
  description: z.string().optional(),
  sequence: z
    .union([z.coerce.number(), z.undefined()])
    .transform((val) => (val === undefined || isNaN(val) ? 0 : val))
    .optional(),
  parent_id: z.string().optional().nullable(),
  image: z.instanceof(File).optional(),
  selected_image: z.instanceof(File).optional()
})

type CreateCategoryResponse = Category

type RequestType = Api<CreateCategorieschema, CreateCategoryResponse>['request']

export type CreateCategorieschema = z.infer<typeof createCategorieschema>

export class CreateCategory extends Api<
  CreateCategorieschema,
  CreateCategoryResponse
> {
  protected schema = createCategorieschema as ZodSchema<CreateCategorieschema>

  protected request: RequestType = async (parsed) => {
    let payload

    if (parsed.image || parsed.selected_image) {
      payload = this.objectToFormData(parsed)
    } else {
      payload = parsed
    }

    const { data } = await this.api.post<CreateCategoryResponse>(
      '/categories',
      payload
    )

    return right(data)
  }
}
