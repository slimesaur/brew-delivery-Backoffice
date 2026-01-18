import { z } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { Menu, menuThemeSchema } from 'dtos'

export const createMenuSchema = z.object({
  company_id: z.string().optional(),
  multiStoreEnabled: z.boolean().optional(),
  theme: menuThemeSchema.optional(),
  logo_id: z.string().uuid().optional().nullable(),
  small_logo_id: z.string().uuid().optional().nullable(),
  favicon_id: z.string().uuid().optional().nullable()
})

type CreateMenuResponse = Menu

type RequestType = Api<CreateMenuSchema, CreateMenuResponse>['request']

export type CreateMenuSchema = z.infer<typeof createMenuSchema>

export class CreateMenu extends Api<CreateMenuSchema, CreateMenuResponse> {
  protected schema = createMenuSchema

  protected request: RequestType = async (parsed) => {
    const { data } = await this.api.post<CreateMenuResponse>('/menus', parsed)

    return right(data)
  }
}
