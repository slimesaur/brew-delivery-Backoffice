import { z } from 'zod'

import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { Coupon } from 'dtos'

export const getCouponSchema = z.object({
  coupon_id: z.string()
})

type GetCouponResponse = Coupon

export type GetCouponSchema = z.infer<typeof getCouponSchema>

type RequestType = Api<GetCouponSchema, GetCouponResponse>['request']

export class GetCoupon extends Api<GetCouponSchema, GetCouponResponse> {
  protected schema = getCouponSchema

  protected request: RequestType = async (parsed) => {
    const { data } = await this.api.get<GetCouponResponse>(
      `/coupons/${parsed.coupon_id}`
    )

    return right(data)
  }
}
