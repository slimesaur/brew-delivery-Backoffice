import { z } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'

export const getIntegrationsByProviderSchema = z.object({
  provider: z.string()
})

interface IFoodIntegrationResponse {
  provider: 'ifood'
  integrations: Array<{
    company_id: string
    company_name: string
    is_connected: boolean
    connection_status: string
    configuration: {
      ifoodId: string
      [key: string]: any
    }
  }>
}

interface BlingIntegrationResponse {
  provider: 'bling-orders' | 'bling-inventory' | 'bling-invoice'
  integrations: Array<{
    company_id: string
    company_name: string
    is_connected: boolean
    connection_status: string
    configuration: {
      clientId: string
      hasToken: boolean
      tokenExpiration?: string
      blingId?: string
      [key: string]: any
    }
  }>
}

interface GenericIntegrationResponse {
  provider: string
  integrations: Array<{
    company_id: string
    company_name: string
    is_connected: boolean
    connection_status: string
    configuration: Record<string, any>
  }>
}

export type IntegrationProviderResponse<T extends string = string> =
  T extends 'ifood'
    ? IFoodIntegrationResponse
    : T extends 'bling-orders' | 'bling-inventory' | 'bling-invoice'
      ? BlingIntegrationResponse
      : GenericIntegrationResponse

type GetIntegrationsByProviderResponse<T extends string = string> =
  IntegrationProviderResponse<T>

type RequestType<T extends string = string> = Api<
  GetIntegrationsByProviderSchema,
  GetIntegrationsByProviderResponse<T>
>['request']

export type GetIntegrationsByProviderSchema = z.infer<
  typeof getIntegrationsByProviderSchema
>

export class GetIntegrationsByProvider<T extends string = string> extends Api<
  GetIntegrationsByProviderSchema,
  GetIntegrationsByProviderResponse<T>
> {
  protected schema = getIntegrationsByProviderSchema

  protected request: RequestType<T> = async (parsed) => {
    const { data } = await this.api.get<GetIntegrationsByProviderResponse<T>>(
      `/integrations/${parsed.provider}`
    )

    return right(data)
  }
}
