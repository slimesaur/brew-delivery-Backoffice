import { z } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { Coupon } from 'dtos'

export const updateCouponSchema = z
  .object({
    id: z.string(),
    name: z.string().optional(),
    code: z.string().optional(),
    description: z.string().optional(),
    type: z
      .enum([
        'FIXED',
        'PERCENTAGE',
        'FREE_SHIPPING',
        'PERCENT_SHIPPING',
        'FIXED_SHIPPING'
      ])
      .optional(),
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
        if (data.fixed_value !== undefined) {
          return data.fixed_value > 0
        }
      }

      return true
    },
    {
      message: 'Valor fixo deve ser maior que 0',
      path: ['fixed_value']
    }
  )
  .refine(
    (data) => {
      if (data.type === 'PERCENTAGE' || data.type === 'PERCENT_SHIPPING') {
        if (data.percentage_value !== undefined) {
          return data.percentage_value >= 0 && data.percentage_value <= 100
        }
      }

      return true
    },
    {
      message: 'Porcentagem deve estar entre 0 e 100',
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

type UpdateCouponResponse = Coupon

export type UpdateCouponSchema = z.infer<typeof updateCouponSchema>

type RequestType = Api<UpdateCouponSchema, UpdateCouponResponse>['request']

export class UpdateCoupon extends Api<
  UpdateCouponSchema,
  UpdateCouponResponse
> {
  protected schema = updateCouponSchema

  protected request: RequestType = async ({ id, ...parsed }) => {
    const { data } = await this.api.patch<UpdateCouponResponse>(
      `/coupons/${id}`,
      { ...parsed, company_id: parsed.company_id || null }
    )

    return right(data)
  }
}
