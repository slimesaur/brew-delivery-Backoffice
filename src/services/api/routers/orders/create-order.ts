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
  total: z.coerce.number().optional()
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
  delivery_type: z
    .enum(['DELIVERY', 'INDOOR', 'TAKEOUT', 'DINE_IN'])
    .optional()
    .default('DELIVERY'),
  latitude: z.coerce.number().optional(),
  longitude: z.coerce.number().optional(),
  delivery_address: z.string().optional(),
  delivery_number: z.string().optional(),
  delivery_neighborhood: z.string().optional(),
  delivery_city: z.string().optional(),
  delivery_state: z.string().optional(),
  delivery_country: z.string().optional(),
  delivery_postal_code: z.string().optional(),
  // Client fields - optional by default, validated conditionally
  client_name: z.string().optional(),
  client_id: z.string().optional(),
  contact_phone: z.string().optional(),
  recipient_name: z.string().optional(),
  recipient_phone: z.string().optional(),
  recipient_document: z.string().optional(),
  delivery_fee: z.coerce.number().optional(),
  discount: z.coerce.number().optional(),
  subtotal: z.coerce.number().optional(),
  total: z.coerce.number().optional(),
  use_custom_delivery_fee: z.boolean().optional().default(false),
  lines: z.array(lineSchema),
  coupons: z.array(couponSchema),
  payments: z.array(paymentSchema)
})
// .superRefine((data, ctx) => {
//   if (data.delivery_type === 'DELIVERY') {
//     if (!data.latitude) {
//       ctx.addIssue({
//         code: z.ZodIssueCode.custom,
//         message: 'Latitude é obrigatória para pedidos de entrega',
//         path: ['latitude']
//       })
//     }
//     if (!data.longitude) {
//       ctx.addIssue({
//         code: z.ZodIssueCode.custom,
//         message: 'Longitude é obrigatória para pedidos de entrega',
//         path: ['longitude']
//       })
//     }
//     if (!data.delivery_address) {
//       ctx.addIssue({
//         code: z.ZodIssueCode.custom,
//         message: 'Endereço é obrigatório para pedidos de entrega',
//         path: ['delivery_address']
//       })
//     }
//     if (!data.delivery_number) {
//       ctx.addIssue({
//         code: z.ZodIssueCode.custom,
//         message: 'Número é obrigatório para pedidos de entrega',
//         path: ['delivery_number']
//       })
//     }
//     if (!data.delivery_neighborhood) {
//       ctx.addIssue({
//         code: z.ZodIssueCode.custom,
//         message: 'Bairro é obrigatório para pedidos de entrega',
//         path: ['delivery_neighborhood']
//       })
//     }
//     if (!data.delivery_city) {
//       ctx.addIssue({
//         code: z.ZodIssueCode.custom,
//         message: 'Cidade é obrigatória para pedidos de entrega',
//         path: ['delivery_city']
//       })
//     }
//     if (!data.delivery_state) {
//       ctx.addIssue({
//         code: z.ZodIssueCode.custom,
//         message: 'Estado é obrigatório para pedidos de entrega',
//         path: ['delivery_state']
//       })
//     }
//     if (!data.delivery_postal_code) {
//       ctx.addIssue({
//         code: z.ZodIssueCode.custom,
//         message: 'CEP é obrigatório para pedidos de entrega',
//         path: ['delivery_postal_code']
//       })
//     }
//     if (!data.client_id) {
//       ctx.addIssue({
//         code: z.ZodIssueCode.custom,
//         message: 'Cliente é obrigatório para pedidos de entrega',
//         path: ['client_id']
//       })
//     }
//   }

//   if (!data.client_name) {
//     ctx.addIssue({
//       code: z.ZodIssueCode.custom,
//       message: 'Nome do cliente é obrigatório',
//       path: ['client_name']
//     })
//   }
//   if (!data.contact_phone) {
//     ctx.addIssue({
//       code: z.ZodIssueCode.custom,
//       message: 'Telefone de contato é obrigatório',
//       path: ['contact_phone']
//     })
//   }
//   if (!data.recipient_name) {
//     ctx.addIssue({
//       code: z.ZodIssueCode.custom,
//       message: 'Nome do destinatário é obrigatório',
//       path: ['recipient_name']
//     })
//   }
//   if (!data.recipient_phone) {
//     ctx.addIssue({
//       code: z.ZodIssueCode.custom,
//       message: 'Telefone do destinatário é obrigatório',
//       path: ['recipient_phone']
//     })
//   }
// })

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
