import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  Card,
  CardBody
} from '@heroui/react'

import { getAllIntegrations } from 'dtos/models/integrations/registry'

interface NewIntegrationModalProps {
  isOpen: boolean
  onClose: () => void
  onSelect: (type: string) => void
}

export function NewIntegrationModal({
  isOpen,
  onClose,
  onSelect
}: NewIntegrationModalProps) {
  const availableTypes = getAllIntegrations()

  const handleSelect = (type: string) => {
    onSelect(type)
    onClose()
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="2xl">
      <ModalContent>
        <ModalHeader className="flex flex-col gap-1">
          <h2 className="text-xl font-semibold">Nova Integração</h2>
          <p className="text-small font-normal text-default-500">
            Selecione o tipo de integração que deseja configurar
          </p>
        </ModalHeader>
        <ModalBody className="pb-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {availableTypes.map((type) => (
              <Card
                key={type.type}
                isPressable
                onPress={() => handleSelect(type.type)}
                className="transition-transform hover:scale-[1.02]"
              >
                <CardBody className="flex flex-row items-center gap-4">
                  <span className="text-3xl">{type.icon}</span>
                  <div className="flex-1">
                    <p className="font-medium">{type.name}</p>
                    <p className="text-small text-default-500">
                      {type.description}
                    </p>
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>
        </ModalBody>
      </ModalContent>
    </Modal>
  )
}
