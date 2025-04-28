import {
  ModalProps,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button
} from '@heroui/react'

type Status = 'active' | 'inactive'

interface Props extends Omit<ModalProps, 'children'> {
  status: 'active' | 'inactive'
  name: string
  onConfirm: () => void
  customMessage?: string
}

const title: Record<Status, string> = {
  active: 'Tem certeza que deseja ativar?',
  inactive: 'Tem certeza que deseja desativar?'
}

export function ModalDelete({
  status,
  name,
  customMessage,
  onConfirm,
  ...props
}: Props) {
  return (
    <>
      <Modal {...props}>
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1">
                {title[status]}
              </ModalHeader>
              <ModalBody>
                <p>
                  {customMessage ||
                    `O item ${name} irá ser ${
                      status === 'active' ? 'ativado' : 'desativado'
                    }.`}
                </p>
              </ModalBody>
              <ModalFooter>
                <Button color="danger" variant="light" onPress={onClose}>
                  Cancelar
                </Button>
                <Button
                  color="primary"
                  onPress={() => {
                    onConfirm()
                    onClose()
                  }}
                >
                  Ok
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </>
  )
}
