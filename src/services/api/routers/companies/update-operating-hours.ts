import { z } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { operatingHoursSchema, OperatingHours } from 'dtos'

export const updateOperatingHoursSchema = z.object({
  company_id: z.string(),
  operatingHours: operatingHoursSchema
})

type UpdateOperatingHoursResponse = OperatingHours

type RequestType = Api<
  UpdateOperatingHoursSchema,
  UpdateOperatingHoursResponse
>['request']

export type UpdateOperatingHoursSchema = z.infer<
  typeof updateOperatingHoursSchema
>

export class UpdateOperatingHours extends Api<
  UpdateOperatingHoursSchema,
  UpdateOperatingHoursResponse
> {
  protected schema = updateOperatingHoursSchema

  protected request: RequestType = async (parsed) => {
    const { company_id, operatingHours } = parsed

    const { data } = await this.api.put<UpdateOperatingHoursResponse>(
      `/companies/${company_id}/operating-hours`,
      operatingHours
    )

    return right(data)
  }
}
