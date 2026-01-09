import { Checkbox } from '@heroui/react'
import { Input } from 'components'
import { Amount } from 'utils'
import { DeliveryType } from 'dtos'

interface TotalsStepProps {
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
}

export function TotalsStep({
  deliveryType,
  deliveryFee,
  discount,
  subtotal,
  total,
  useCustomDeliveryFee,
  isQuoting,
  onDeliveryFeeChange,
  onDiscountChange,
  onCustomDeliveryFeeChange
}: TotalsStepProps) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold">Valores</h2>
          {isQuoting && (
            <span className="text-small text-default-400">
              Calculando frete...
            </span>
          )}
        </div>
        <p className="text-sm text-default-500">Confira os valores do pedido</p>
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

        {/* Summary */}
        <div className="mt-4 flex flex-col gap-2 rounded-lg border bg-default-50 p-4">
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
    </div>
  )
}
