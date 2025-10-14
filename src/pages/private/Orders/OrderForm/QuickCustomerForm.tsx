import { useEffect } from 'react'
import { toast } from 'react-toastify'
import {
  Form,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button
} from '@heroui/react'

import { Account } from 'dtos'
import { Input } from 'components'
import { useForm } from 'hooks'
import { formatPhone } from 'utils'

import {
  createAccountSchema,
  CreateAccount,
  CreateAccountSchema
} from 'services/api'

interface Props {
  isOpen: boolean
  onClose: (account?: Account) => void
  onOpenChange: () => void
}

export function QuickCustomerForm({ isOpen, onClose, onOpenChange }: Props) {
  const { errors, handleSubmit, onChange, values, reset } = useForm({
    schema: createAccountSchema,
    initialValues: {
      name: '',
      email: '',
      phone: '',
      document: '',
      password: 'cliente123',
      is_admin: false,
      is_blocked: false
    }
  })

  const onSubmit = async (data: CreateAccountSchema) => {
    const id = toast.loading('Criando cliente...')

    const service = new CreateAccount(data)
    const result = await service.execute()

    toast.dismiss(id)

    if (result.isRight()) {
      toast.success('Cliente criado com sucesso!')
      onClose(result.value)
      reset()
    } else if (result.isLeft()) {
      const [message, ...infos] = result.value.toFormattedToast()

      toast.error(message, {
        data: result.value,
        onClick: () => {
          navigator.clipboard.writeText(result.value.toFormattedJSON())
          toast.info('Erro copiado para a área de transferência')
        }
      })

      infos.forEach((info) => toast.error(info))
    }
  }

  useEffect(() => {
    if (!isOpen) {
      reset()
    }
  }, [isOpen, reset])

  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="2xl">
      <ModalContent>
        <ModalHeader>Cadastro Rápido de Cliente</ModalHeader>
        <ModalBody>
          <Form
            validationBehavior="native"
            validationErrors={errors}
            onSubmit={handleSubmit(onSubmit)}
          >
            <div className="flex w-full flex-col gap-4">
              <Input
                isRequired
                name="name"
                label="Nome"
                value={values.name}
                onChange={onChange('name')}
                description="Nome completo do cliente"
              />

              <div className="flex w-full flex-row gap-4">
                <Input
                  isRequired
                  name="phone"
                  label="Telefone"
                  value={values.phone}
                  onChange={onChange('phone', formatPhone)}
                  description="Telefone com DDD"
                  className="flex-1"
                />

                <Input
                  isRequired
                  name="document"
                  label="CPF/CNPJ"
                  value={values.document}
                  onChange={onChange('document')}
                  description="CPF ou CNPJ do cliente"
                  className="flex-1"
                />
              </div>

              <Input
                isRequired
                name="email"
                label="E-mail"
                value={values.email}
                onChange={onChange('email')}
                description="E-mail válido"
              />

              <p className="text-small text-default-500">
                Senha padrão: cliente123
              </p>
            </div>
          </Form>
        </ModalBody>
        <ModalFooter>
          <Button variant="light" onPress={() => onClose()}>
            Cancelar
          </Button>
          <Button color="primary" onPress={() => handleSubmit(onSubmit)()}>
            Criar Cliente
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  )
}
