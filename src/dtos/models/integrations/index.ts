export interface ProviderConfiguration {
  provider: string
  is_connected: boolean
  configuration: Record<string, any>
  connection_status?: string
}

export type IntegrationType =
  | 'ifood'
  | 'foody-delivery'
  | 'bling-orders'
  | 'bling-inventory'
  | 'bling-invoice'
  | 'ubereats'
  | 'rappi'

export interface BaseIntegrationConfig {
  type: IntegrationType
  enabled: boolean
  created_at?: string
  updated_at?: string
}

export interface IFoodConfig extends BaseIntegrationConfig {
  type: 'ifood'
  configuration: {
    ifood_id: string
    ifood_use_delivery: boolean
  }
}

export interface FoodyConfig extends BaseIntegrationConfig {
  type: 'foody-delivery'
  configuration: {
    foody_token: string
    foody_webhook: string
  }
}

export interface BlingOrdersConfig extends BaseIntegrationConfig {
  type: 'bling-orders'
  configuration: {
    client_id: string
    client_secret: string
    blingId?: string
  }
}

export interface BlingInventoryConfig extends BaseIntegrationConfig {
  type: 'bling-inventory'
  configuration: {
    client_id: string
    client_secret: string
    blingId?: string
  }
}

export interface BlingInvoiceConfig extends BaseIntegrationConfig {
  type: 'bling-invoice'
  configuration: {
    client_id: string
    client_secret: string
    blingId?: string
  }
}

export interface UberEatsConfig extends BaseIntegrationConfig {
  type: 'ubereats'
  configuration: {
    merchant_id: string
    webhook_url: string
  }
}

export interface RappiConfig extends BaseIntegrationConfig {
  type: 'rappi'
  configuration: {
    store_id: string
    api_token: string
  }
}

export type IntegrationConfig =
  | IFoodConfig
  | FoodyConfig
  | BlingOrdersConfig
  | BlingInventoryConfig
  | BlingInvoiceConfig
  | UberEatsConfig
  | RappiConfig

export interface IntegrationRegistryField {
  key: string
  label: string
  type: 'text' | 'boolean' | 'password' | 'url' | 'select'
  required: boolean
  placeholder?: string
  options?: Array<{ key: string; label: string }>
}
export interface IntegrationRegistry {
  type: IntegrationType
  name: string
  description: string
  icon?: string
  requiresOAuth?: boolean
  configFields: IntegrationRegistryField[]
}

export interface IFoodIntegrationData {
  company_id: string
  company_name: string
  is_connected: boolean
  connection_status: string
  configuration: {
    ifoodId: string
    [key: string]: any
  }
}

export interface BlingIntegrationData {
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
}

export interface GenericIntegrationData {
  company_id: string
  company_name: string
  is_connected: boolean
  connection_status: string
  configuration: Record<string, any>
}
