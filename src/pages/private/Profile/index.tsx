import { toast } from 'react-toastify'
import { Form } from '@heroui/react'

import { Button, Input } from 'components'

import { useForm } from 'hooks'
import { useAuth } from 'context/auth'

import { updateAccountSchema, UpdateAccountSchema } from 'services/api'

import { formatPhone } from 'utils'

export function Profile() {
  const { user, update } = useAuth()

  const { errors, handleSubmit, onChange, values } = useForm({
    schema: updateAccountSchema,
    initialValues: {
      ...(user || {})
    }
  })

  const onSubmit = async (data: UpdateAccountSchema) => {
    const id = toast.loading('Atualizando perfil...')

    const result = await update({
      ...data
    })

    toast.dismiss(id)

    if (result.isRight()) {
      toast.success('Perfil atualizado com sucesso!')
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
    <Form
      validationBehavior="native"
      validationErrors={errors}
      onSubmit={handleSubmit(onSubmit)}
      className="mx-auto flex max-w-screen-lg items-center justify-center"
    >
      <p className="flex self-start">Dados gerais</p>
      <Input type="hidden" name="id" value={values.id} />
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

      <Button className="flex self-end" type="submit">
        Salvar
      </Button>
    </Form>
  )
}
