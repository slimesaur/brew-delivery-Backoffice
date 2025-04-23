import { z } from 'zod'
import { right } from 'utils/either'
import { Api } from 'services/api/api'
import { Category } from 'dtos'

export const updateManyCategoriesSchema = z.object({
  updates: z.array(
    z.object({
      categoryId: z.string(),
      sequence: z.coerce
        .number()
        .transform((val) => (val === undefined || isNaN(val) ? 0 : val)),
      parentId: z.string().nullable().optional()
    })
  )
})

export type UpdateManyCategoriesSchema = z.infer<
  typeof updateManyCategoriesSchema
>

type UpdateManyCategoriesResponse = Category[]

type RequestType = Api<
  UpdateManyCategoriesSchema,
  UpdateManyCategoriesResponse
>['request']

export class UpdateManyCategories extends Api<
  UpdateManyCategoriesSchema,
  UpdateManyCategoriesResponse
> {
  protected schema = updateManyCategoriesSchema

  protected request: RequestType = async (parsed) => {
    const { data } = await this.api.patch<UpdateManyCategoriesResponse>(
      '/categories-bulk',
      parsed
    )

    return right(data)
  }
}
