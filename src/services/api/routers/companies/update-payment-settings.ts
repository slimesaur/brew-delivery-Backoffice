import { z } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { paymentSettingsSchema, Company } from 'dtos'

export const updatePaymentSettingsSchema = z.object({
  company_id: z.string(),
  payment_settings: paymentSettingsSchema
})

type UpdatePaymentSettingsResponse = Company

type RequestType = Api<
  UpdatePaymentSettingsSchema,
  UpdatePaymentSettingsResponse
>['request']

export type UpdatePaymentSettingsSchema = z.infer<
  typeof updatePaymentSettingsSchema
>

export class UpdatePaymentSettings extends Api<
  UpdatePaymentSettingsSchema,
  UpdatePaymentSettingsResponse
> {
  protected schema = updatePaymentSettingsSchema

  protected request: RequestType = async (parsed) => {
    const { company_id, payment_settings } = parsed

    const { data } = await this.api.put<UpdatePaymentSettingsResponse>(
      `/companies/${company_id}/payment-settings`,
      payment_settings
    )

    return right(data)
  }
}
