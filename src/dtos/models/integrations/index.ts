// Status da integração
export type IntegrationStatus = 'ACTIVE' | 'INACTIVE' | 'EXPIRED' | 'ERROR'

// Interface principal de integração (nova API)
export interface Integration {
  id: string
  name: string
  provider: string
  status: IntegrationStatus
  external_id: string | null
  credentials: Record<string, unknown>
  is_active: boolean
  expires_at: string | null
  created_at: string
  updated_at: string
}

// Resposta de listagem
export interface IntegrationsResponse {
  integrations: Integration[]
}

// Resposta de autenticação OAuth
export interface AuthResponse {
  success: boolean
  metadata?: Record<string, unknown>
}

// Status do provider
export interface ProviderStatus {
  provider: string
  is_connected: boolean
  connection_status?: string
  configuration: Record<string, unknown>
}

// Resposta de request de integração
export interface IntegrationRequestResponse {
  success: boolean
  data?: unknown
  error?: string
}

// Tipos de módulos do Bling
export type BlingModule = 'orders' | 'inventory' | 'invoice'

// Credenciais específicas do Bling
export interface BlingCredentials {
  clientId: string
  clientSecret: string
  modules: BlingModule[]
  sellerId?: number
  sellerName?: string
  paymentId?: number
  paymentName?: string
  depositId?: number
  depositName?: string
  blingId?: string
}

// Credenciais específicas do iFood
export interface IFoodCredentials {
  ifoodId: string
  storeType: 'food' | 'grocery'
  useIfoodDelivery?: boolean
}

// Tipos de código OpenDelivery
export type OpenDeliveryCode = '99' | 'keeta' | 'opendelivery'

// Credenciais específicas do OpenDelivery
export interface OpenDeliveryCredentials {
  merchantId: string
  code: OpenDeliveryCode
  useProviderDelivery?: boolean
  clientId?: string // obrigatório se code='opendelivery'
  clientSecret?: string // obrigatório se code='opendelivery'
  baseUrl?: string // obrigatório se code='opendelivery'
}

// @deprecated Use Integration ao invés - mantido para compatibilidade
export interface ProviderConfiguration {
  provider: string
  is_connected: boolean
  configuration: Record<string, any>
  connection_status?: string
}

export type IntegrationType =
  | 'ifood'
  | 'foody-delivery'
  | 'bling'
  | 'ubereats'
  | 'rappi'
  | 'opendelivery'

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

export interface BlingConfig extends BaseIntegrationConfig {
  type: 'bling'
  configuration: {
    client_id: string
    client_secret: string
    modules: BlingModule[]
    blingId?: string
    sellerId?: number
    sellerName?: string
    paymentId?: number
    paymentName?: string
    depositId?: number
    depositName?: string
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

export interface OpenDeliveryConfig extends BaseIntegrationConfig {
  type: 'opendelivery'
  configuration: {
    merchant_id: string
    code: OpenDeliveryCode
    use_provider_delivery: boolean
    client_id?: string
    client_secret?: string
    base_url?: string
  }
}

export type IntegrationConfig =
  | IFoodConfig
  | FoodyConfig
  | BlingConfig
  | UberEatsConfig
  | RappiConfig
  | OpenDeliveryConfig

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
