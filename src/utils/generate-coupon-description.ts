import { CouponType } from 'dtos'

interface GenerateCouponDescriptionParams {
  type: CouponType
  fixed_value?: number
  percentage_value?: number
  minimum_order_value?: number
  max_discount?: number
}

/**
 * Gera uma descrição semântica para o cupom baseado em suas configurações
 * @param params - Parâmetros do cupom
 * @returns Descrição formatada do cupom
 *
 * @example
 * generateCouponDescription({ type: 'PERCENTAGE', percentage_value: 10 })
 * // "desconto de 10% no total da compra"
 *
 * @example
 * generateCouponDescription({
 *   type: 'FIXED',
 *   fixed_value: 35,
 *   minimum_order_value: 100
 * })
 * // "desconto de R$ 35,00 no total da compra (pedido mínimo de R$ 100,00)"
 */
export function generateCouponDescription(
  params: GenerateCouponDescriptionParams
): string {
  const {
    type,
    fixed_value,
    percentage_value,
    minimum_order_value,
    max_discount
  } = params

  let description = ''

  // Formata valor monetário para BRL
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  // Determina o texto base pelo tipo de cupom
  switch (type) {
    case 'PERCENTAGE':
      description = `desconto de ${percentage_value || 0}% no total da compra`
      break

    case 'FIXED':
      description = `desconto de ${formatCurrency(
        fixed_value || 0
      )} no total da compra`
      break

    case 'FREE_SHIPPING':
      description = 'frete grátis'
      break

    case 'PERCENT_SHIPPING':
      description = `desconto de ${percentage_value || 0}% no frete`
      break

    case 'FIXED_SHIPPING':
      description = `desconto de ${formatCurrency(fixed_value || 0)} no frete`
      break

    default:
      description = 'cupom de desconto'
  }

  // Adiciona desconto máximo para cupons percentuais
  if (
    max_discount &&
    max_discount > 0 &&
    (type === 'PERCENTAGE' || type === 'PERCENT_SHIPPING')
  ) {
    description += ` (desconto máximo de ${formatCurrency(max_discount)})`
  }

  // Adiciona valor mínimo do pedido se houver
  if (minimum_order_value && minimum_order_value > 0) {
    // Se já tem parênteses (desconto máximo), adiciona vírgula
    if (description.includes('(')) {
      description = description.replace(
        ')',
        `, pedido mínimo de ${formatCurrency(minimum_order_value)})`
      )
    } else {
      description += ` (pedido mínimo de ${formatCurrency(
        minimum_order_value
      )})`
    }
  }

  return description
}
