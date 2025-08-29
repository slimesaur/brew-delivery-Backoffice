import { forwardRef } from 'react'
import { Order } from 'dtos'
import { formatDate, formatText } from 'utils'

import logo from 'assets/logo.png'

interface NFeProps extends React.HTMLAttributes<HTMLDivElement> {
  order: Order
}

const IfoodPDF = forwardRef<HTMLDivElement, NFeProps>(({ order }, ref) => {
  const renderStoreName = () => {
    const customName = ''

    if (customName) {
      return <p>{customName}</p>
    }

    return (
      <img
        src={logo}
        alt="Logo"
        className="mb-4 max-h-14 object-contain brightness-0"
      />
    )
  }

  return (
    <div className="hidden">
      <div
        ref={ref}
        className="flex flex-col px-4 py-8 text-xs font-normal text-black"
      >
        {renderStoreName()}
        <hr className="my-3 border-1 border-t border-black" />
        <p className="text-center">RECIBO</p>
        <hr className="my-3 border-1 border-t border-black" />

        {/* Pedido Info */}
        <p className="font-bold">
          Pedido: {order.display_id?.replace('IF', '')}
        </p>
        <p>
          Localizador:{' '}
          {formatText(
            order.localizer || order?.metadata?.localizer || '',
            '#### ####'
          )}
        </p>
        <p>data: {formatDate(order.updated_at)}</p>
        <hr className="my-3 border-1 border-t border-black" />

        {/* Cliente Info */}
        <p className="font-bold">
          Endereço: {order.delivery_address}, {order.delivery_number},{' '}
          {order.delivery_neighborhood} - {order.delivery_postal_code}
        </p>
        {order.delivery_complement && (
          <p>Complemento: {order.delivery_complement}</p>
        )}
        <hr className="my-3 border-1 border-t border-black" />

        <p className="font-bold">nome: {order.client_name || ''}</p>
        <p>telefone: {order.contact_phone || ''}</p>
        <p>documento: {order.recipient_document || ''}</p>
        <p>observações: {order.observation || ''}</p>
        <hr className="my-3 border-1 border-t border-black" />

        {/* Valores */}
        <p className="font-bold">TOTAL: {order.total}</p>
        <hr className="my-3 border-1 border-t border-black" />
        <p>subtotal: {order.subtotal}</p>
        <p>frete: {order.delivery_fee ? order.delivery_fee : 'GRÁTIS'}</p>
        <p>desconto: {Number(order.discount) ? `-${order.discount}` : 0}</p>
        <p>
          cupom de desconto:{' '}
          {order.coupons.map((c) => c.coupon_code).join(', ')}
        </p>
        <p>
          forma de pagamento: {order.payments.map((p) => p.method).join(', ')}
        </p>

        <hr className="my-3 border-1 border-t border-black" />
        <p className="font-bold">itens do pedido</p>

        {/* Tabela de Itens */}
        <div className="mb-2 grid grid-cols-[0.5fr_1.5fr_1fr] gap-x-2">
          <p className="font-bold">qtd</p>
          <p className="font-bold">itens</p>
          <p className="font-bold">preço</p>
        </div>

        {order.lines.map((product) => (
          <div
            key={product.id}
            className="mb-2 grid grid-cols-[0.5fr_1.5fr_1fr] gap-x-2"
          >
            <p className="text-[18px]">{product.quantity}</p>
            <p>{product.name}</p>
            <p>{product.total.toFixed(2)}</p>
          </div>
        ))}
      </div>
    </div>
  )
})

IfoodPDF.displayName = 'IfoodPDF'

export { IfoodPDF }
