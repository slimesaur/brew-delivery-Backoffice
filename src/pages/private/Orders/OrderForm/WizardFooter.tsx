import { Button, Spinner } from '@heroui/react'
import { PhoneIcon, UserIcon, XMarkIcon } from '@heroicons/react/24/outline'
import { Amount } from 'utils'
import { Account, DeliveryType } from 'dtos'
import { Input } from 'components'

interface WizardFooterProps {
  total: number
  itemCount: number
  canSubmit: boolean
  isSubmitting: boolean
  onSubmit: () => void
  // Customer fields
  deliveryType: DeliveryType
  selectedCustomer: Account | null
  phoneSearch: string
  searchingPhone: boolean
  onPhoneSearchChange: (value: string) => void
  onClearCustomer: () => void
  onOpenCustomerModal: () => void
  onUseManualCustomer: () => void
  isManualCustomer: boolean
  // CPF field
  recipientDocument: string
  onRecipientDocumentChange: (value: string) => void
}

export function WizardFooter({
  total,
  itemCount,
  canSubmit,
  isSubmitting,
  onSubmit,
  deliveryType,
  selectedCustomer,
  phoneSearch,
  searchingPhone,
  onPhoneSearchChange,
  onClearCustomer,
  onOpenCustomerModal,
  onUseManualCustomer,
  isManualCustomer,
  recipientDocument,
  onRecipientDocumentChange
}: WizardFooterProps) {
  const hasCustomer = selectedCustomer || isManualCustomer
  const isPhoneRequired = deliveryType === 'DELIVERY'

  return (
    <div className="flex flex-col gap-3">
      {/* Customer Selection Row */}
      <div className="flex items-center gap-2">
        {hasCustomer ? (
          <div className="flex flex-1 items-center justify-between rounded-lg border bg-default-50 px-3 py-2">
            <div className="flex items-center gap-2">
              <UserIcon className="size-5 text-default-500" />
              <div className="flex flex-col">
                <span className="text-sm font-medium">
                  {isManualCustomer
                    ? 'Consumidor Final'
                    : selectedCustomer?.name}
                </span>
                {selectedCustomer?.phone && (
                  <span className="text-xs text-default-400">
                    {selectedCustomer.phone}
                  </span>
                )}
              </div>
            </div>
            <Button
              isIconOnly
              size="sm"
              variant="light"
              onPress={onClearCustomer}
            >
              <XMarkIcon className="size-4" />
            </Button>
          </div>
        ) : (
          <>
            <Input
              className="flex-1"
              placeholder="Buscar por telefone..."
              value={phoneSearch}
              onChange={(e) => onPhoneSearchChange(e.target.value)}
              startContent={<PhoneIcon className="size-4 text-default-400" />}
              endContent={searchingPhone && <Spinner size="sm" />}
              isRequired={isPhoneRequired}
              description={
                !isPhoneRequired ? 'Opcional para retirada' : undefined
              }
            />
            <Button
              size="md"
              variant="flat"
              onPress={onUseManualCustomer}
              className="shrink-0"
            >
              Consumidor Final
            </Button>
            <Button
              size="md"
              variant="flat"
              onPress={onOpenCustomerModal}
              className="shrink-0"
            >
              Buscar
            </Button>
          </>
        )}
      </div>

      {/* CPF Field - shown when customer is selected */}
      {hasCustomer && (
        <Input
          label="CPF na Nota"
          placeholder="000.000.000-00"
          value={recipientDocument}
          onChange={(e) => onRecipientDocumentChange(e.target.value)}
          description="Opcional - CPF para emissão da nota fiscal"
        />
      )}

      {/* Order Summary Row */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col">
          <span className="text-sm text-default-500">
            {itemCount} {itemCount === 1 ? 'item' : 'itens'}
          </span>
          <span className="text-xl font-bold">
            {new Amount({ amount: total }).formatted}
          </span>
        </div>

        <Button
          color="primary"
          size="lg"
          onPress={onSubmit}
          isDisabled={!canSubmit}
          isLoading={isSubmitting}
        >
          Criar Pedido
        </Button>
      </div>
    </div>
  )
}
