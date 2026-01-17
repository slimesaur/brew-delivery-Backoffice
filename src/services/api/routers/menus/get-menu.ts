import { z } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { Menu } from 'dtos'

export const getMenuSchema = z.object({
  company_id: z.string()
})

type GetMenuResponse = Menu | null

type RequestType = Api<GetMenuSchema, GetMenuResponse>['request']

export type GetMenuSchema = z.infer<typeof getMenuSchema>

export class GetMenu extends Api<GetMenuSchema, GetMenuResponse> {
  protected schema = getMenuSchema

  protected request: RequestType = async (parsed) => {
    const { data } = await this.api.get<GetMenuResponse>(
      `/companies/${parsed.company_id}/menu`
    )

    return right(data)
  }
}
