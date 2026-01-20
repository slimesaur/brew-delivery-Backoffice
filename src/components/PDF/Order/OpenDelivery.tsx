import { forwardRef, useMemo } from 'react'
import { Order } from 'dtos'
import {
  IOrderDetails,
  IOrderItem,
  IOrderItemOption,
  IOtherFee,
  IDiscount,
  PaymentMethod,
  PaymentType,
  OrderType,
  OrderTiming,
  DeliveryBy
} from 'dtos/models/opendelivery'
import { formatDate, DateFormats, formatText } from 'utils'

import logo from 'assets/logo.png'

interface NFeProps extends React.HTMLAttributes<HTMLDivElement> {
  order: Order
}

const PaymentMethodText: Record<PaymentMethod, string> = {
  [PaymentMethod.CREDIT]: 'Crédito',
  [PaymentMethod.DEBIT]: 'Débito',
  [PaymentMethod.CREDIT_DEBIT]: 'Crédito/Débito',
  [PaymentMethod.PIX]: 'PIX',
  [PaymentMethod.CASH]: 'Dinheiro',
  [PaymentMethod.MEAL_VOUCHER]: 'Vale Refeição',
  [PaymentMethod.FOOD_VOUCHER]: 'Vale Alimentação',
  [PaymentMethod.DIGITAL_WALLET]: 'Carteira Digital',
  [PaymentMethod.COUPON]: 'Cupom',
  [PaymentMethod.REDEEM]: 'Resgate',
  [PaymentMethod.PREPAID_REDEEM]: 'Resgate Pré-pago',
  [PaymentMethod.OTHER]: 'Outro'
}

const PaymentTypeText: Record<PaymentType, string> = {
  [PaymentType.PREPAID]: 'Pago',
  [PaymentType.PENDING]: 'A cobrar'
}

const OrderTypeText: Record<OrderType, string> = {
  [OrderType.DELIVERY]: 'Entrega',
  [OrderType.TAKEOUT]: 'Retirada',
  [OrderType.INDOOR]: 'Local'
}

const OrderTimingText: Record<OrderTiming, string> = {
  [OrderTiming.IMMEDIATE]: 'Imediato',
  [OrderTiming.SCHEDULED]: 'Agendado'
}

const DeliveryByText: Record<DeliveryBy, string> = {
  [DeliveryBy.MERCHANT]: 'Loja',
  [DeliveryBy.MARKETPLACE]: 'Marketplace'
}

const OtherFeeTypeText: Record<IOtherFee['type'], string> = {
  DELIVERY_FEE: 'Taxa de entrega',
  SERVICE_FEE: 'Taxa de serviço',
  TIP: 'Gorjeta',
  OTHER: 'Outra taxa'
}

const DiscountTargetText: Record<IDiscount['target'], string> = {
  CART: 'Carrinho',
  DELIVERY_FEE: 'Taxa de entrega',
  ITEM: 'Item'
}

const formatCurrency = (value: number, currency = 'BRL') => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency
  }).format(value / 100)
}

const OpenDeliveryPDF = forwardRef<HTMLDivElement, NFeProps>(
  ({ order }, ref) => {
    const metadata = order.metadata as IOrderDetails | undefined

    const integrationName = useMemo(() => {
      return (order.metadata as any)?.integration?.name || 'Marketplace'
    }, [order.metadata])

    const renderStoreName = () => {
      return (
        <img
          src={logo}
          alt="Logo"
          className="mb-4 max-h-14 object-contain brightness-0"
        />
      )
    }

    const renderItemOptions = (options: IOrderItemOption[], level = 0) => {
      return options.map((option) => (
        <div
          key={option.id}
          className="flex flex-row justify-between"
          style={{ paddingLeft: `${(level + 1) * 8}px` }}
        >
          <p className="text-[10px]">
            + {option.quantity}x {option.name}
            {option.specialInstructions && (
              <span className="italic"> ({option.specialInstructions})</span>
            )}
          </p>
          {option.totalPrice?.value > 0 && (
            <p className="text-[10px]">
              {formatCurrency(
                option.totalPrice.value,
                option.totalPrice.currency
              )}
            </p>
          )}
        </div>
      ))
    }

    const renderItem = (item: IOrderItem) => {
      return (
        <div key={item.id} className="mb-2">
          <div className="flex flex-row justify-between">
            <p>
              <span className="text-[14px] font-bold">{item.quantity}x</span>{' '}
              {item.name}
            </p>
            <p className="font-bold">
              {formatCurrency(item.totalPrice.value, item.totalPrice.currency)}
            </p>
          </div>
          {item.specialInstructions && (
            <p className="text-[10px] italic">
              Obs: {item.specialInstructions}
            </p>
          )}
          {item.externalCode && (
            <p className="text-[10px] text-gray-600">
              SKU: {item.externalCode}
            </p>
          )}
          {item.options && item.options.length > 0 && (
            <div className="ml-2 border-l border-gray-400 pl-2">
              {renderItemOptions(item.options)}
            </div>
          )}
        </div>
      )
    }

    const renderFees = () => {
      const fees = metadata?.otherFees || (order.metadata?.fees as IOtherFee[])

      if (!fees || fees.length === 0) return null

      return (
        <>
          <hr className="my-2 border-dashed border-gray-400" />
          <p className="font-bold">Taxas</p>
          {fees.map((fee, index) => (
            <div key={index} className="flex flex-row justify-between">
              <p>{fee.name || OtherFeeTypeText[fee.type]}</p>
              <p>{formatCurrency(fee.price.value, fee.price.currency)}</p>
            </div>
          ))}
        </>
      )
    }

    const renderDiscounts = () => {
      const discounts =
        metadata?.discounts || (order.metadata?.discounts as IDiscount[])

      if (!discounts || discounts.length === 0) return null

      return (
        <>
          <hr className="my-2 border-dashed border-gray-400" />
          <p className="font-bold">Descontos</p>
          {discounts.map((discount, index) => (
            <div key={index}>
              <div className="flex flex-row justify-between">
                <p>Desconto ({DiscountTargetText[discount.target]})</p>
                <p className="text-green-700">
                  -
                  {formatCurrency(
                    discount.amount.value,
                    discount.amount.currency
                  )}
                </p>
              </div>
              {discount.sponsorshipValues?.map((sponsor, sIndex) => (
                <div
                  key={sIndex}
                  className="flex flex-row justify-between pl-4 text-[10px]"
                >
                  <p>
                    {sponsor.name}
                    {sponsor.discountCode && ` (${sponsor.discountCode})`}
                  </p>
                  <p>
                    -
                    {formatCurrency(
                      sponsor.amount.value,
                      sponsor.amount.currency
                    )}
                  </p>
                </div>
              ))}
            </div>
          ))}
        </>
      )
    }

    const renderPayments = () => {
      const payments = metadata?.payments?.methods

      if (!payments || payments.length === 0) {
        return (
          <p>
            Forma de pagamento: {order.payments.map((p) => p.method).join(', ')}
          </p>
        )
      }

      return (
        <>
          <p className="font-bold">Pagamento</p>
          {payments.map((payment, index) => (
            <div key={index} className="flex flex-row justify-between">
              <p>
                {PaymentMethodText[payment.method] || payment.method}
                {payment.brand && ` (${payment.brand})`}
                {' - '}
                {PaymentTypeText[payment.type]}
              </p>
              <p>{formatCurrency(payment.value * 100, payment.currency)}</p>
            </div>
          ))}
          {payments.some((p) => p.changeFor && p.changeFor > 0) && (
            <p className="text-[10px]">
              Troco para:{' '}
              {formatCurrency(
                (payments.find((p) => p.changeFor)?.changeFor || 0) * 100
              )}
            </p>
          )}
        </>
      )
    }

    const renderSchedule = () => {
      if (!metadata?.schedule) return null

      return (
        <div className="rounded border border-yellow-500 bg-yellow-50 p-2">
          <p className="font-bold text-yellow-700">PEDIDO AGENDADO</p>
          <p>
            Início:{' '}
            {formatDate(
              metadata.schedule.scheduledDateTimeStart,
              DateFormats.FULL_DATE_TIME
            )}
          </p>
          <p>
            Fim:{' '}
            {formatDate(
              metadata.schedule.scheduledDateTimeEnd,
              DateFormats.FULL_DATE_TIME
            )}
          </p>
        </div>
      )
    }

    const renderDeliveryInfo = () => {
      if (metadata?.type === OrderType.TAKEOUT && metadata.takeout) {
        return (
          <>
            <p className="font-bold">RETIRADA NO LOCAL</p>
            <p>
              Data/Hora:{' '}
              {formatDate(
                metadata.takeout.takeoutDateTime,
                DateFormats.FULL_DATE_TIME
              )}
            </p>
          </>
        )
      }

      if (metadata?.type === OrderType.INDOOR && metadata.indoor) {
        return (
          <>
            <p className="font-bold">CONSUMO NO LOCAL</p>
            {metadata.indoor.place && (
              <p>Mesa/Local: {metadata.indoor.place}</p>
            )}
            {metadata.indoor.tab && <p>Comanda: {metadata.indoor.tab}</p>}
            {metadata.indoor.seat && <p>Assento: {metadata.indoor.seat}</p>}
            {metadata.indoor.waiterCode && (
              <p>Garçom: {metadata.indoor.waiterCode}</p>
            )}
          </>
        )
      }

      // Delivery (default)
      return (
        <>
          <p className="font-bold">
            Endereço: {order.delivery_address}, {order.delivery_number}
            {order.delivery_complement && `, ${order.delivery_complement}`}
          </p>
          <p>
            {order.delivery_neighborhood} - {order.delivery_city}/
            {order.delivery_state}
          </p>
          <p>CEP: {order.delivery_postal_code}</p>
          {metadata?.delivery?.deliveryAddress?.reference && (
            <p>Referência: {metadata.delivery.deliveryAddress.reference}</p>
          )}
          {metadata?.delivery?.deliveredBy && (
            <p className="text-[10px]">
              Entrega por: {DeliveryByText[metadata.delivery.deliveredBy]}
            </p>
          )}
          {metadata?.delivery?.estimatedDeliveryDateTime && (
            <p className="text-[10px]">
              Previsão:{' '}
              {formatDate(
                metadata.delivery.estimatedDeliveryDateTime,
                DateFormats.FULL_DATE_TIME
              )}
            </p>
          )}
          {metadata?.delivery?.pickupCode && (
            <p className="font-bold">
              Código de retirada: {metadata.delivery.pickupCode}
            </p>
          )}
        </>
      )
    }

    const renderCustomerInfo = () => {
      const customer = metadata?.customer

      return (
        <>
          <p className="font-bold">
            Cliente: {order.client_name || customer?.name}
          </p>
          <p>Telefone: {order.contact_phone || customer?.phone?.number}</p>
          {(order.recipient_document || customer?.documentNumber) && (
            <p>
              Documento: {order.recipient_document || customer?.documentNumber}
            </p>
          )}
          {customer?.email && <p>E-mail: {customer.email}</p>}
          {customer?.ordersCountOnMerchant !== undefined && (
            <p className="text-[10px]">
              Pedidos anteriores: {customer.ordersCountOnMerchant}
            </p>
          )}
        </>
      )
    }

    const renderTotals = () => {
      const total = metadata?.total

      if (!total) {
        return (
          <>
            <div className="flex flex-row justify-between">
              <p>Subtotal:</p>
              <p>{order.subtotal}</p>
            </div>
            <div className="flex flex-row justify-between">
              <p>Frete:</p>
              <p>{order.delivery_fee || 'GRÁTIS'}</p>
            </div>
            {Number(order.discount) > 0 && (
              <div className="flex flex-row justify-between">
                <p>Desconto:</p>
                <p className="text-green-700">-{order.discount}</p>
              </div>
            )}
            <hr className="my-2 border-black" />
            <div className="flex flex-row justify-between text-lg font-bold">
              <p>TOTAL:</p>
              <p>{order.total}</p>
            </div>
          </>
        )
      }

      return (
        <>
          <div className="flex flex-row justify-between">
            <p>Subtotal (itens):</p>
            <p>
              {formatCurrency(
                total.itemsPrice.value,
                total.itemsPrice.currency
              )}
            </p>
          </div>
          {total.otherFees && total.otherFees.value > 0 && (
            <div className="flex flex-row justify-between">
              <p>Taxas:</p>
              <p>
                {formatCurrency(
                  total.otherFees.value,
                  total.otherFees.currency
                )}
              </p>
            </div>
          )}
          {total.discount && total.discount.value > 0 && (
            <div className="flex flex-row justify-between">
              <p>Descontos:</p>
              <p className="text-green-700">
                -{formatCurrency(total.discount.value, total.discount.currency)}
              </p>
            </div>
          )}
          <hr className="my-2 border-black" />
          <div className="flex flex-row justify-between text-lg font-bold">
            <p>TOTAL:</p>
            <p>
              {formatCurrency(
                total.orderAmount.value,
                total.orderAmount.currency
              )}
            </p>
          </div>
        </>
      )
    }

    const items = (metadata?.items as IOrderItem[]) || []

    return (
      <div className="hidden">
        <div
          ref={ref}
          className="flex flex-col px-4 py-8 text-xs font-normal text-black"
        >
          {/* Header */}
          {renderStoreName()}
          <hr className="my-3 border-1 border-t border-black" />
          <p className="text-center font-bold">
            RECIBO - {integrationName.toUpperCase()}
          </p>
          <hr className="my-3 border-1 border-t border-black" />

          {/* Order Info */}
          <div className="flex flex-row justify-between">
            <p className="font-bold">Pedido: #{order.display_id}</p>
            <p>{OrderTypeText[metadata?.type as OrderType] || 'Entrega'}</p>
          </div>
          <p>
            Localizador:{' '}
            {formatText(
              order.localizer || order?.metadata?.localizer || '',
              '#### ####'
            )}
          </p>
          <p>
            Data: {formatDate(order.created_at, DateFormats.FULL_DATE_TIME)}
          </p>
          {metadata?.orderTiming && (
            <p>Tipo: {OrderTimingText[metadata.orderTiming]}</p>
          )}
          {metadata?.displayId && metadata.displayId !== order.display_id && (
            <p>ID Marketplace: {metadata.displayId}</p>
          )}
          {metadata?.salesChannel && <p>Canal: {metadata.salesChannel}</p>}
          {metadata?.virtualBrand && <p>Marca: {metadata.virtualBrand}</p>}
          {metadata?.category && <p>Categoria: {metadata.category}</p>}
          {order.observation && (
            <p className="font-bold">Obs: {order.observation}</p>
          )}
          {metadata?.extraInfo && <p>Info extra: {metadata.extraInfo}</p>}

          {/* Schedule Alert */}
          {renderSchedule()}

          <hr className="my-3 border-1 border-t border-black" />

          {/* Delivery/Takeout/Indoor Info */}
          {renderDeliveryInfo()}

          <hr className="my-3 border-1 border-t border-black" />

          {/* Customer Info */}
          {renderCustomerInfo()}

          <hr className="my-3 border-1 border-t border-black" />

          {/* Items */}
          <p className="mb-2 font-bold">ITENS DO PEDIDO</p>
          {items.length > 0
            ? items.map((item) => renderItem(item))
            : order.lines.map((line) => (
                <div key={line.id} className="mb-2">
                  <div className="flex flex-row justify-between">
                    <p>
                      <span className="text-[14px] font-bold">
                        {line.quantity}x
                      </span>{' '}
                      {line.name}
                    </p>
                    <p className="font-bold">{line.total.toFixed(2)}</p>
                  </div>
                </div>
              ))}

          {/* Fees */}
          {renderFees()}

          {/* Discounts */}
          {renderDiscounts()}

          <hr className="my-3 border-1 border-t border-black" />

          {/* Totals */}
          {renderTotals()}

          <hr className="my-3 border-1 border-t border-black" />

          {/* Payment */}
          {renderPayments()}

          {/* Tax Invoice */}
          {metadata?.taxInvoice?.issued && (
            <>
              <hr className="my-3 border-1 border-t border-black" />
              <p className="font-bold">Nota Fiscal Emitida</p>
              {metadata.taxInvoice.taxInvoiceURL && (
                <p className="break-all text-[10px]">
                  {metadata.taxInvoice.taxInvoiceURL}
                </p>
              )}
            </>
          )}

          {/* Footer */}
          <hr className="my-3 border-1 border-t border-black" />
          <p className="text-center text-[10px]">
            Pedido recebido via {integrationName}
          </p>
          <p className="text-center text-[10px]">
            {formatDate(new Date().toISOString(), DateFormats.FULL_DATE_TIME)}
          </p>
        </div>
      </div>
    )
  }
)

OpenDeliveryPDF.displayName = 'OpenDeliveryPDF'

export { OpenDeliveryPDF }
