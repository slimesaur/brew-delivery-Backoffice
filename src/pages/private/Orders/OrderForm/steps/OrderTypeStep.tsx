import { RadioGroup, Radio } from '@heroui/react'
import { DeliveryType } from 'dtos'

interface OrderTypeStepProps {
  deliveryType: DeliveryType
  onDeliveryTypeChange: (type: DeliveryType) => void
}

export function OrderTypeStep({
  deliveryType,
  onDeliveryTypeChange
}: OrderTypeStepProps) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="mb-1 text-lg font-semibold">Tipo de Pedido</h2>
        <p className="text-sm text-default-500">
          Escolha como o pedido será entregue
        </p>
      </div>

      <RadioGroup
        value={deliveryType}
        onValueChange={(value) => onDeliveryTypeChange(value as DeliveryType)}
      >
        <Radio value="DELIVERY">
          <div>
            <p className="font-semibold">Delivery (Entrega)</p>
            <p className="text-small text-default-500">
              Pedido será entregue no endereço do cliente
            </p>
          </div>
        </Radio>
        <Radio value="TAKEOUT">
          <div>
            <p className="font-semibold">Takeout (Retirada)</p>
            <p className="text-small text-default-500">
              Cliente retira o pedido na loja
            </p>
          </div>
        </Radio>
      </RadioGroup>
    </div>
  )
}
