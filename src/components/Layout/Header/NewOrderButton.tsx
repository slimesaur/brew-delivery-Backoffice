import { useDisclosure } from '@heroui/react'
import { PlusIcon } from '@heroicons/react/24/solid'

import { OrderForm } from 'pages/private/Orders/OrderForm'

export function NewOrderButton() {
  const { isOpen, onOpen, onClose, onOpenChange } = useDisclosure()

  return (
    <>
      <button
        onClick={onOpen}
        className="flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary/90"
      >
        <PlusIcon className="size-4" />
        Novo Pedido
      </button>

      <OrderForm
        isOpen={isOpen}
        onClose={onClose}
        onOpenChange={onOpenChange}
      />
    </>
  )
}
