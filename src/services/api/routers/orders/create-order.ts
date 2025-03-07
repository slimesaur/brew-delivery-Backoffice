import { z, ZodSchema } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { Order } from 'dtos'

export const createOrderSchema = z.object({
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

type CreateOrderResponse = Order

type RequestType = Api<CreateOrderSchema, CreateOrderResponse>['request']

export type CreateOrderSchema = z.infer<typeof createOrderSchema>

export class CreateOrder extends Api<CreateOrderSchema, CreateOrderResponse> {
  protected schema = createOrderSchema as ZodSchema<CreateOrderSchema>

  protected request: RequestType = async (parsed) => {
    const { data } = await this.api.post<CreateOrderResponse>('/orders', parsed)

    return right(data)
  }
}
