import { PaymentMethod, PaymentStatus } from 'dtos/models'

export const PaymentMethodText: Record<PaymentMethod, string> = {
  CREDIT_CARD: 'Cartão de crédito',
  ON_DELIVERY: 'Cobrar na entrega',
  PIX: 'PIX',
  IFOOD: 'VIA IFOOD',
  OPENDELIVERY: 'VIA MARKETPLACE'
}

export const IfoodPaymentMethod: Record<string, string> = {
  CASH: 'Dinheiro ',
  CREDIT: 'Cartão de crédito',
  DEBIT: 'Cartão de débito',
  MEAL_VOUCHER: 'VA/VR',
  FOOD_VOUCHER: 'iFood benefícios',
  GIFT_CARD: 'Cartão presente',
  DIGITAL_WALLET: 'Carteira digital',
  PIX: 'PIX ',
  OTHER: 'Outros'
}

export const PaymentStatusText: Record<PaymentStatus, string> = {
  CANCELLED: 'Cancelado',
  FAILED: 'Falhou',
  FINISHED: 'Finalizado',
  PENDING: 'Pendente'
}
