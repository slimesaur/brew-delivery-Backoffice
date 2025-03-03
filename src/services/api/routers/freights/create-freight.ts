import { z, ZodSchema } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { Freight } from 'dtos'

export const createFreightSchema = z.object({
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
  company_id: z.string().optional().nullable()
})

type CreateFreightResponse = Freight

type RequestType = Api<CreateFreightSchema, CreateFreightResponse>['request']

export type CreateFreightSchema = z.infer<typeof createFreightSchema>

export class CreateFreight extends Api<
  CreateFreightSchema,
  CreateFreightResponse
> {
  protected schema = createFreightSchema as ZodSchema<CreateFreightSchema>

  protected request: RequestType = async (parsed) => {
    const { data } = await this.api.post<CreateFreightResponse>(
      '/freights',
      parsed
    )

    return right(data)
  }
}
