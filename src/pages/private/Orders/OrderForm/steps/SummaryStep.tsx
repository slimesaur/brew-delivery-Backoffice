import {
  Checkbox,
  Divider,
  Select as HeroSelect,
  SelectItem
} from '@heroui/react'
import { Input } from 'components'
import { Amount } from 'utils'
import { DeliveryType } from 'dtos'
import { CouponsList } from '../CouponsList'

type PaymentMethod = 'CREDIT_CARD' | 'PIX' | 'ON_DELIVERY' | ''

type CouponTypeEnum =
  | 'FREE_SHIPPING'
  | 'PERCENTAGE'
  | 'FIXED_AMOUNT'
  | 'PERCENT_SHIPPING'
  | 'FIXED_SHIPPING'

interface CouponLine {
  coupon_id: string
  code: string
  name: string
  type: CouponTypeEnum
  total?: number
}

interface SummaryStepProps {
  // Coupons
  companyId?: string
  coupons: CouponLine[]
  onCouponsChange: (coupons: CouponLine[]) => void
  // Totals
  deliveryType: DeliveryType
  deliveryFee: number
  discount: number
  subtotal: number
  total: number
  useCustomDeliveryFee: boolean
  isQuoting: boolean
  onDeliveryFeeChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  onDiscountChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  onCustomDeliveryFeeChange: (checked: boolean) => void
  // Payment
  paymentMethod: PaymentMethod
  onPaymentMethodChange: (method: PaymentMethod) => void
}

export function SummaryStep({
  // Coupons
  companyId,
  coupons,
  onCouponsChange,
  // Totals
  deliveryType,
  deliveryFee,
  discount,
  subtotal,
  total,
  useCustomDeliveryFee,
  isQuoting,
  onDeliveryFeeChange,
  onDiscountChange,
  onCustomDeliveryFeeChange,
  // Payment
  paymentMethod,
  onPaymentMethodChange
}: SummaryStepProps) {
  return (
    <div className="flex flex-col gap-6">
      {/* Seção 1: Cupons de Desconto */}
      <section>
        <div className="mb-3">
          <h3 className="text-base font-semibold">Cupons de Desconto</h3>
          <p className="text-sm text-default-500">
            Adicione cupons de desconto ao pedido (opcional)
          </p>
        </div>
        <CouponsList
          companyId={companyId}
          coupons={coupons}
          onChange={onCouponsChange}
        />
      </section>

      <Divider />

      {/* Seção 2: Valores do Pedido */}
      <section>
        <div className="mb-3">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-semibold">Valores do Pedido</h3>
            {isQuoting && (
              <span className="text-small text-default-400">
                Calculando frete...
              </span>
            )}
          </div>
          <p className="text-sm text-default-500">
            Confira e ajuste os valores do pedido
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex w-full flex-row gap-3">
            {deliveryType === 'DELIVERY' && (
              <div className="flex flex-1 flex-col gap-2">
                <Input
                  type="number"
                  name="delivery_fee"
                  label="Taxa de Entrega"
                  value={String(deliveryFee || 0)}
                  onChange={onDeliveryFeeChange}
                  startContent={<span className="text-small">R$</span>}
                  isDisabled={isQuoting || !useCustomDeliveryFee}
                />
                <Checkbox
                  isSelected={useCustomDeliveryFee}
                  onValueChange={onCustomDeliveryFeeChange}
                >
                  Editar frete manualmente
                </Checkbox>
              </div>
            )}

            <Input
              type="number"
              name="discount"
              label="Desconto"
              value={String(discount || 0)}
              onChange={onDiscountChange}
              startContent={<span className="text-small">R$</span>}
              className="flex-1"
            />
          </div>

          {/* Resumo de Valores */}
          <div className="mt-2 flex flex-col gap-2 rounded-lg border bg-default-50 p-4">
            <div className="flex items-center justify-between">
              <span className="text-default-500">Subtotal</span>
              <span>{new Amount({ amount: subtotal }).formatted}</span>
            </div>
            {deliveryType === 'DELIVERY' && (
              <div className="flex items-center justify-between">
                <span className="text-default-500">Taxa de entrega</span>
                <span>{new Amount({ amount: deliveryFee }).formatted}</span>
              </div>
            )}
            {discount > 0 && (
              <div className="flex items-center justify-between text-success">
                <span>Desconto</span>
                <span>-{new Amount({ amount: discount }).formatted}</span>
              </div>
            )}
            <div className="mt-2 flex items-center justify-between border-t pt-2">
              <span className="text-lg font-semibold">Total</span>
              <span className="text-xl font-bold">
                {new Amount({ amount: total }).formatted}
              </span>
            </div>
          </div>
        </div>
      </section>

      <Divider />

      {/* Seção 3: Forma de Pagamento */}
      <section>
        <div className="mb-3">
          <h3 className="text-base font-semibold">Forma de Pagamento</h3>
          <p className="text-sm text-default-500">
            Selecione como o cliente irá pagar
          </p>
        </div>

        <HeroSelect
          isRequired
          label="Método de Pagamento"
          placeholder="Selecione o método"
          selectedKeys={paymentMethod ? [paymentMethod] : []}
          onSelectionChange={(keys) => {
            const selected = Array.from(keys)[0] as PaymentMethod
            onPaymentMethodChange(selected)
          }}
        >
          <SelectItem key="CREDIT_CARD" value="CREDIT_CARD">
            Cartão de Crédito
          </SelectItem>
          <SelectItem key="PIX" value="PIX">
            PIX
          </SelectItem>
          <SelectItem key="ON_DELIVERY" value="ON_DELIVERY">
            Pagar na Entrega
          </SelectItem>
        </HeroSelect>
      </section>
    </div>
  )
}
