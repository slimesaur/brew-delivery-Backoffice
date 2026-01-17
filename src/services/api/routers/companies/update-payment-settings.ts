import { z } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { paymentSettingsSchema, PaymentSettings } from 'dtos'

export const updatePaymentSettingsSchema = z.object({
  company_id: z.string(),
  paymentSettings: paymentSettingsSchema
})

type UpdatePaymentSettingsResponse = PaymentSettings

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
    const { company_id, paymentSettings } = parsed

    const { data } = await this.api.put<UpdatePaymentSettingsResponse>(
      `/companies/${company_id}/payment-settings`,
      paymentSettings
    )

    return right(data)
  }
}
