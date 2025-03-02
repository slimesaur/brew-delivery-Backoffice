import { z } from 'zod'

import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { Category } from 'dtos'

export const toggleCategorieschema = z.object({
  category_id: z.string()
})

type ToggleCategoryResponse = Category

export type ToggleCategorieschema = z.infer<typeof toggleCategorieschema>

type RequestType = Api<ToggleCategorieschema, ToggleCategoryResponse>['request']

export class ToggleCategory extends Api<
  ToggleCategorieschema,
  ToggleCategoryResponse
> {
  protected schema = toggleCategorieschema

  protected request: RequestType = async (parsed) => {
    const { data } = await this.api.post<ToggleCategoryResponse>(
      `/categories/${parsed.category_id}/toggle`,
      parsed
    )

    return right(data)
  }
}
