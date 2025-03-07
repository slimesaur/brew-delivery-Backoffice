import { z, ZodSchema } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { Order } from 'dtos'

const lineSchema = z.object({
  product_id: z.string(),
  coupon_id: z.string().nullable().optional(),
  sku: z.string().optional(),
  name: z.string().optional(),
  quantity: z.number().min(1),
  unit_price: z.number().min(0),
  subtotal: z.number().min(0).optional(),
  fixed_discount: z.number().min(0).optional(),
  percentage_discount: z.number().min(0).optional(),
  discount: z.number().min(0).optional(),
  total: z.number().min(0).optional()
})

const couponSchema = z.object({
  coupon_id: z.string(),
  type: z.enum([
    'FREE_SHIPPING',
    'PERCENTAGE',
    'FIXED_AMOUNT',
    'PERCENT_SHIPPING',
    'FIXED_SHIPPING'
  ]),
  total: z.number().min(0)
})

export const createOrderSchema = z.object({
  provider: z
    .enum([
      'APP',
      'BACKOFFICE',
      'IFOOD',
      'UBER_EATS',
      'RAPPI',
      'DELIVERY_CENTER',
      'OTHER'
    ])
    .default('BACKOFFICE'),
  latitude: z.number(),
  longitude: z.number(),
  delivery_address: z.string(),
  delivery_number: z.string(),
  delivery_neighborhood: z.string(),
  delivery_city: z.string(),
  delivery_state: z.string(),
  delivery_country: z.string(),
  delivery_postal_code: z.string(),
  client_name: z.string(),
  client_id: z.string(),
  contact_phone: z.string(),
  recipient_name: z.string(),
  recipient_phone: z.string(),
  recipient_document: z.string(),
  delivery_fee: z.number().optional(),
  discount: z.number().optional(),
  subtotal: z.number().optional(),
  total: z.number().optional(),
  lines: z.array(lineSchema),
  coupons: z.array(couponSchema)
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
