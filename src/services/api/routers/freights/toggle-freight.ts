import { z } from 'zod'

import { right } from 'utils/either'

import { Api } from 'services/api/api'
import { Freight } from 'dtos'

export const toggleFreightSchema = z.object({
  freight_id: z.string()
})

type ToggleFreightResponse = Freight

export type ToggleFreightSchema = z.infer<typeof toggleFreightSchema>

type RequestType = Api<ToggleFreightSchema, ToggleFreightResponse>['request']

export class ToggleFreight extends Api<
  ToggleFreightSchema,
  ToggleFreightResponse
> {
  protected schema = toggleFreightSchema

  protected request: RequestType = async (parsed) => {
    const { data } = await this.api.post<ToggleFreightResponse>(
      `/freights/${parsed.freight_id}/toggle`,
      parsed
    )

    return right(data)
  }
}
