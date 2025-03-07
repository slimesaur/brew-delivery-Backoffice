import { OrderStatus, OrderDeliveryStatus } from 'dtos/models'

export const OrderStatusText: Record<OrderStatus, string> = {
  DRAFT: 'Rascunho',
  PENDING_PAYMENT: 'Aguardando pagamento',
  PROCESSING_PAYMENT: 'Processando pagamento',
  PENDING: 'Aguardando aprovação',
  APPROVED: 'Aprovado',
  REJECTED: 'Reijeitado',
  CANCELLED: 'Cancelado',
  DELIVERING: 'Entregando',
  FINISHED: 'Finalizado'
}

export const OrderDeliveryStatusText: Record<OrderDeliveryStatus, string> = {
  CREATED: 'Criado',
  PENDING: 'Aguardando para entrega',
  ON_GOING: 'A caminho',
  DELIVERED: 'Entregue',
  CANCELLED: 'Cancelado',
  REJECTED: 'Rejeitado'
}
