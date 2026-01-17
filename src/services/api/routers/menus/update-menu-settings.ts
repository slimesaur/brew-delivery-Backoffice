import { z } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { Menu, menuThemeSchema } from 'dtos'

export const updateMenuSettingsSchema = z.object({
  menu_id: z.string(),
  multiStoreEnabled: z.boolean().optional(),
  theme: menuThemeSchema.optional()
})

type UpdateMenuSettingsResponse = Menu

type RequestType = Api<
  UpdateMenuSettingsSchema,
  UpdateMenuSettingsResponse
>['request']

export type UpdateMenuSettingsSchema = z.infer<typeof updateMenuSettingsSchema>

export class UpdateMenuSettings extends Api<
  UpdateMenuSettingsSchema,
  UpdateMenuSettingsResponse
> {
  protected schema = updateMenuSettingsSchema

  protected request: RequestType = async (parsed) => {
    const { menu_id, ...settings } = parsed

    const { data } = await this.api.patch<UpdateMenuSettingsResponse>(
      `/menus/${menu_id}/settings`,
      settings
    )

    return right(data)
  }
}
