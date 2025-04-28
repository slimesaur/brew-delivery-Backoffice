import { useEffect } from 'react'
import { toast } from 'react-toastify'
import { Form } from '@heroui/react'

import { Account } from 'dtos'

import { Checkbox, Drawer, Input } from 'components'

import { useForm } from 'hooks'

import {
  createAccountSchema,
  CreateAccount,
  CreateAccountSchema,
  UpdateAccount,
  updateAccountSchema,
  UpdateAccountSchema
} from 'services/api'
import { formatPhone } from 'utils'

interface Props {
  account?: Account
  onClose: (account?: Account) => void
  isOpen: boolean
  onOpenChange: () => void
  hasNext?: boolean
  hasPrevious?: boolean
  onNext?: () => void
  onPrevious?: () => void
}

export function AccountForm({
  account,
  isOpen,
  onClose,
  onOpenChange,
  hasNext,
  hasPrevious,
  onNext,
  onPrevious
}: Props) {
  const { errors, handleSubmit, onChange, values, reset } = useForm({
    schema: account ? updateAccountSchema : createAccountSchema,
    initialValues: {
      ...(account || {})
    }
  })

  useEffect(() => {
    reset(account || {})
  }, [account, reset])

  const onSubmit = async (data: UpdateAccountSchema | CreateAccountSchema) => {
    const id = toast.loading('Atualizando conta...')

    let result

    if (account) {
      const service = new UpdateAccount({
        id: account.id,
        ...data
      })

      result = await service.execute()
    } else {
      const service = new CreateAccount(data as CreateAccountSchema)

      result = await service.execute()
    }

    toast.dismiss(id)

    if (result.isRight()) {
      toast.success('Conta atualizada com sucesso!')
      onClose(result.value)
    } else if (result.isLeft()) {
      const [message, ...infos] = result.value.toFormattedToast()

      toast.error(message, {
        data: result.value,
        onClick: () => {
          navigator.clipboard.writeText(result.value.toFormattedJSON())
          toast.info('Erro copiado para a área de transferência')
        }
      })

      infos.forEach((info) => {
        toast.error(info)
      })
    }
  }

  return (
    <Drawer
      title={account?.name || 'Novo'}
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      onClose={onClose}
      hasNext={hasNext}
      hasPrevious={hasPrevious}
      onNext={onNext}
      onPrevious={onPrevious}
      onSubmit={handleSubmit(onSubmit)}
    >
      <Form
        validationBehavior="native"
        validationErrors={errors}
        onSubmit={handleSubmit(onSubmit)}
      >
        <p className="flex self-start">Dados gerais</p>
        <div className="flex w-full flex-row justify-between">
          <Input
            isRequired
            name="name"
            label="nome"
            value={values?.name}
            onChange={onChange('name')}
            description="informe o nome"
            className="mr-5"
          />

          <Input
            isRequired
            name="document"
            label="Documento"
            value={values?.document}
            onChange={onChange('document')}
            description="informe um CPF/CNPJ válido"
          />
        </div>

        <div className="flex w-full flex-row justify-between">
          <Input
            isRequired
            name="phone"
            label="telefone"
            value={values?.phone}
            onChange={onChange('phone', formatPhone)}
            description="informe um telefone válido"
          />

          <Input
            isRequired
            name="email"
            label="email"
            value={values?.email}
            onChange={onChange('email')}
            description="informe um e-mail válido"
            className="mx-5"
          />

          <Input
            type="password"
            name="password"
            label="senha"
            value={values?.password}
            onChange={onChange('password')}
            description="informe uma senha segura"
          />
        </div>
        <div className="flex w-full flex-row justify-between">
          <Checkbox
            name="is_blocked"
            value={values?.is_blocked}
            onChange={onChange('is_blocked')}
          >
            Usuário bloqueado?
          </Checkbox>
        </div>
      </Form>
    </Drawer>
  )
}
