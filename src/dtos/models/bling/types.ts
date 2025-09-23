export interface BlingMetadata {
  // Success fields
  id?: number // ID do pedido no Bling
  invoiceId?: string // ID da nota fiscal no Bling
  account?: boolean // Se as contas foram lançadas
  blingId?: number // ID do produto no Bling (em OrderLine)

  // Error fields
  error?: string // Mensagem de erro

  // Cancellation fields
  blingCancelledAt?: string
  blingCancellationReason?: string
}

export interface BlingEventMetadata {
  // Error metadata
  error?: string // Mensagem de erro
  status?: number // Status HTTP (401, 500, etc)
  data?: any // Resposta completa do Bling
  url?: string // Endpoint que falhou
  payload?: any // Dados enviados
  timestamp?: string // Quando ocorreu

  // Success metadata
  orderId?: number // ID do pedido no Bling
  invoiceId?: string // ID da NF no Bling
  blingOrderId?: number // ID interno do Bling

  // Configuration metadata
  paymentId?: number
  sellerId?: number
}

export type BlingMetadataKeys =
  | 'bling:order'
  | 'bling:invoice'
  | `bling:${string}`

export type OrderMetadataWithBling = {
  [K in BlingMetadataKeys]?: BlingMetadata
} & Record<string, any>
