import { z } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { Coupon } from 'dtos'

export const createCouponSchema = z
  .object({
    name: z.string().min(1, 'Nome é obrigatório'),
    code: z.string().min(1, 'Código é obrigatório'),
    description: z.string().min(1, 'Descrição é obrigatória'),
    type: z.enum([
      'FIXED',
      'PERCENTAGE',
      'FREE_SHIPPING',
      'PERCENT_SHIPPING',
      'FIXED_SHIPPING'
    ]),
    fixed_value: z.coerce.number().optional(),
    percentage_value: z.coerce.number().optional(),
    max_discount: z.coerce.number().optional(),
    minimum_order_value: z.coerce.number().optional(),
    minimum_orders: z.coerce.number().optional(),
    is_single_use: z.coerce.boolean().optional(),
    limit_of_uses: z.coerce.number().optional(),
    expires_at: z.string().optional().nullable(),
    company_id: z.string().optional().nullable(),
    users: z.array(z.object({ id: z.string() })).optional(),
    categories: z.array(z.object({ id: z.string() })).optional(),
    products: z.array(z.object({ id: z.string() })).optional()
  })
  .refine(
    (data) => {
      if (data.type === 'FIXED' || data.type === 'FIXED_SHIPPING') {
        return typeof data.fixed_value === 'number' && data.fixed_value > 0
      }

      return true
    },
    {
      message: 'Valor fixo é obrigatório e deve ser maior que 0',
      path: ['fixed_value']
    }
  )
  .refine(
    (data) => {
      if (data.type === 'PERCENTAGE' || data.type === 'PERCENT_SHIPPING') {
        return (
          typeof data.percentage_value === 'number' &&
          data.percentage_value >= 0 &&
          data.percentage_value <= 100
        )
      }

      return true
    },
    {
      message: 'Porcentagem é obrigatória e deve estar entre 0 e 100',
      path: ['percentage_value']
    }
  )
  .refine(
    (data) => {
      const hasCategories = data.categories && data.categories.length > 0
      const hasProducts = data.products && data.products.length > 0

      return hasCategories || hasProducts
    },
    {
      message:
        'O cupom deve ter pelo menos uma categoria ou um produto vinculado',
      path: ['categories']
    }
  )

type CreateCouponResponse = Coupon

type RequestType = Api<CreateCouponSchema, CreateCouponResponse>['request']

export type CreateCouponSchema = z.infer<typeof createCouponSchema>

export class CreateCoupon extends Api<
  CreateCouponSchema,
  CreateCouponResponse
> {
  protected schema = createCouponSchema

  protected request: RequestType = async (parsed) => {
    const { data } = await this.api.post<CreateCouponResponse>(
      '/coupons',
      parsed
    )

    return right(data)
  }
}
