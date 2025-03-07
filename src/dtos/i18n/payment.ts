import { PaymentMethod, PaymentStatus } from 'dtos/models'

export const PaymentMethodText: Record<PaymentMethod, string> = {
  CREDIT_CARD: 'Cartão de crédito',
  ON_DELIVERY: 'Na entrega',
  PIX: 'PIX'
}

export const PaymentStatusText: Record<PaymentStatus, string> = {
  CANCELLED: 'Cancelado',
  FAILED: 'Falhou',
  FINISHED: 'Finalizado',
  PENDING: 'Pendente'
}
