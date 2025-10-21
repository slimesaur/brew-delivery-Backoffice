import { z } from 'zod'

import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { Coupon } from 'dtos'

export const toggleCouponSchema = z.object({
  coupon_id: z.string()
})

type ToggleCouponResponse = Coupon

export type ToggleCouponSchema = z.infer<typeof toggleCouponSchema>

type RequestType = Api<ToggleCouponSchema, ToggleCouponResponse>['request']

export class ToggleCoupon extends Api<
  ToggleCouponSchema,
  ToggleCouponResponse
> {
  protected schema = toggleCouponSchema

  protected request: RequestType = async (parsed) => {
    const { data } = await this.api.post<ToggleCouponResponse>(
      `/coupons/${parsed.coupon_id}/toggle`,
      parsed
    )

    return right(data)
  }
}
