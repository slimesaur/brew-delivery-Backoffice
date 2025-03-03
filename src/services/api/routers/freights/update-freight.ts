import { z } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { Freight } from 'dtos'

export const updateFreightSchema = z.object({
  id: z.string().optional(),
  base_value: z.coerce
    .number()
    .transform((val) => (isNaN(val) ? 0 : val))
    .optional(),
  per_km_value: z.coerce
    .number()
    .transform((val) => (isNaN(val) ? 0 : val))
    .optional(),
  max_distance: z.coerce
    .number()
    .transform((val) => (isNaN(val) ? 0 : val))
    .optional(),
  other_values: z
    .record(z.coerce.number().transform((val) => (isNaN(val) ? 0 : val)))
    .optional(),
  company_id: z.string().optional().nullable()
})

type UpdateFreightResponse = Freight

type RequestType = Api<UpdateFreightSchema, UpdateFreightResponse>['request']

export type UpdateFreightSchema = z.infer<typeof updateFreightSchema>

export class UpdateFreight extends Api<
  UpdateFreightSchema,
  UpdateFreightResponse
> {
  protected schema = updateFreightSchema

  protected request: RequestType = async ({ id, ...parsed }) => {
    const { data } = await this.api.patch<UpdateFreightResponse>(
      '/freights/' + id,
      parsed
    )

    return right(data)
  }
}
