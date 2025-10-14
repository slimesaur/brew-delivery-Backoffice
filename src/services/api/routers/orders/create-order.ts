import { z, ZodSchema } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { Order } from 'dtos'

const lineSchema = z.object({
  product_id: z.string(),
  coupon_id: z.string().nullable().optional(),
  sku: z.string().optional(),
  name: z.string().optional(),
  quantity: z.coerce.number().min(1),
  unit_price: z.coerce.number().min(0),
  subtotal: z.coerce.number().min(0).optional(),
  fixed_discount: z.coerce.number().min(0).optional(),
  percentage_discount: z.coerce.number().min(0).optional(),
  discount: z.coerce.number().min(0).optional(),
  total: z.coerce.number().min(0).optional()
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
  total: z.coerce.number().min(0)
})

const paymentSchema = z.object({
  method: z.enum(['CREDIT_CARD', 'PIX', 'ON_DELIVERY']),
  amount: z.coerce.number().min(0),
  metadata: z.record(z.any()).optional().default({})
})

export const createOrderSchema = z.object({
  company_id: z.string(),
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
  latitude: z.coerce.number(),
  longitude: z.coerce.number(),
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
  delivery_fee: z.coerce.number().optional(),
  discount: z.coerce.number().optional(),
  subtotal: z.coerce.number().optional(),
  total: z.coerce.number().optional(),
  use_custom_delivery_fee: z.boolean().optional().default(false),
  lines: z.array(lineSchema),
  coupons: z.array(couponSchema),
  payments: z.array(paymentSchema)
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
