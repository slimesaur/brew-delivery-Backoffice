import { z } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { operatingHoursSchema, Company } from 'dtos'

export const updateOperatingHoursSchema = z.object({
  company_id: z.string(),
  operating_hours: operatingHoursSchema
})

type UpdateOperatingHoursResponse = Company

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
    const { company_id, operating_hours } = parsed

    const { data } = await this.api.put<UpdateOperatingHoursResponse>(
      `/companies/${company_id}/operating-hours`,
      operating_hours
    )

    return right(data)
  }
}
