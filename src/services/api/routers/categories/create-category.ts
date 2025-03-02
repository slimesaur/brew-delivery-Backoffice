import { z, ZodSchema } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { Category } from 'dtos'

export const createCategorieschema = z.object({
  base_value: z
    .union([z.coerce.number(), z.undefined()])
    .transform((val) => (val === undefined || isNaN(val) ? 0 : val)),
  per_km_value: z
    .union([z.coerce.number(), z.undefined()])
    .transform((val) => (val === undefined || isNaN(val) ? 0 : val)),
  max_distance: z
    .union([z.coerce.number(), z.undefined()])
    .transform((val) => (val === undefined || isNaN(val) ? 0 : val)),
  other_values: z
    .record(z.coerce.number().transform((val) => (isNaN(val) ? 0 : val)))
    .optional(),
  company_id: z.string().optional()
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
    const { data } = await this.api.post<CreateCategoryResponse>(
      '/categories',
      parsed
    )

    return right(data)
  }
}
