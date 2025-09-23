import { Order, OrderEvent } from 'dtos'
import { BlingMetadata } from 'dtos/models/bling'

/**
 * Filter Bling events from order events
 */
export function getBlingEvents(order: Order): OrderEvent[] {
  return order.events.filter((event) => event.code.startsWith('BLING_'))
}

/**
 * Filter only Bling error events
 */
export function getBlingErrors(order: Order): OrderEvent[] {
  return order.events.filter(
    (event) => event.code.startsWith('BLING_') && event.code.includes('ERROR')
  )
}

/**
 * Extract Bling metadata from order metadata
 */
export function getBlingMetadata(order: Order): Record<string, BlingMetadata> {
  const blingData: Record<string, BlingMetadata> = {}

  Object.entries(order.metadata || {}).forEach(([key, value]) => {
    if (key.startsWith('bling:')) {
      blingData[key] = value as BlingMetadata
    }
  })

  return blingData
}

/**
 * Get the overall Bling integration status for an order
 */
export function getBlingIntegrationStatus(order: Order): {
  hasIntegration: boolean
  hasErrors: boolean
  isPartiallyIntegrated: boolean
  orderStatus: 'pending' | 'success' | 'error' | null
  invoiceStatus: 'pending' | 'success' | 'error' | null
} {
  const metadata = getBlingMetadata(order)
  const errors = getBlingErrors(order)

  const hasIntegration =
    Object.keys(metadata).length > 0 || getBlingEvents(order).length > 0

  const hasErrors =
    errors.length > 0 || Object.values(metadata).some((m) => m.error)

  // Check order status
  let orderStatus: 'pending' | 'success' | 'error' | null = null

  if (metadata['bling:order']) {
    if (metadata['bling:order'].error) {
      orderStatus = 'error'
    } else if (metadata['bling:order'].id) {
      orderStatus = 'success'
    } else {
      orderStatus = 'pending'
    }
  }

  // Check invoice status
  let invoiceStatus: 'pending' | 'success' | 'error' | null = null

  if (metadata['bling:invoice']) {
    if (metadata['bling:invoice'].error) {
      invoiceStatus = 'error'
    } else if (metadata['bling:invoice'].invoiceId) {
      invoiceStatus = 'success'
    } else {
      invoiceStatus = 'pending'
    }
  }

  const isPartiallyIntegrated =
    (orderStatus === 'success' && invoiceStatus !== 'success') ||
    (orderStatus !== 'success' && invoiceStatus === 'success')

  return {
    hasIntegration,
    hasErrors,
    isPartiallyIntegrated,
    orderStatus,
    invoiceStatus
  }
}

/**
 * Format Bling error for display
 */
export function formatBlingError(error: string): string {
  // Parse common error patterns
  if (error.includes('401')) {
    return 'Token expirado ou inválido'
  }

  if (error.includes('400')) {
    return 'Dados inválidos'
  }

  if (error.includes('404')) {
    return 'Recurso não encontrado'
  }

  if (error.includes('500')) {
    return 'Erro interno do servidor'
  }

  // Return original if no pattern matches
  return error
}
