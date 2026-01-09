import { AddressForm } from '../AddressForm'

interface AddressValues {
  delivery_address: string
  delivery_number: string
  delivery_neighborhood: string
  delivery_city: string
  delivery_state: string
  delivery_postal_code: string
  latitude: number
  longitude: number
}

interface DeliveryStepProps {
  addressValues: AddressValues
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  addressErrors: any
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onAddressChange: any
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onAddressSetValue: any
  onCoordinatesChange: (lat: number, lng: number) => void
}

export function DeliveryStep({
  addressValues,
  addressErrors,
  onAddressChange,
  onAddressSetValue,
  onCoordinatesChange
}: DeliveryStepProps) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="mb-1 text-lg font-semibold">Endereço de Entrega</h2>
        <p className="text-sm text-default-500">
          Informe o endereço para entrega do pedido
        </p>
      </div>

      <AddressForm
        values={addressValues}
        onChange={onAddressChange}
        setValue={onAddressSetValue}
        errors={addressErrors}
        onCoordinatesChange={onCoordinatesChange}
        isRequired={true}
      />
    </div>
  )
}
