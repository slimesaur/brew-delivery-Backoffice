import { Select as HeroSelect, SelectItem } from '@heroui/react'

type PaymentMethod = 'CREDIT_CARD' | 'PIX' | 'ON_DELIVERY' | ''

interface PaymentStepProps {
  paymentMethod: PaymentMethod
  onPaymentMethodChange: (method: PaymentMethod) => void
}

export function PaymentStep({
  paymentMethod,
  onPaymentMethodChange
}: PaymentStepProps) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="mb-1 text-lg font-semibold">Forma de Pagamento</h2>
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
    </div>
  )
}
