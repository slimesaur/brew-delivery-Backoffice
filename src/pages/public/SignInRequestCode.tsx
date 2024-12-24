import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { Form } from '@nextui-org/react'

import { ArrowRightIcon } from '@heroicons/react/20/solid'

import { Button, Input, Select } from 'components'

import { useForm } from 'hooks/useForm'

import {
  SignInRequestCodeSchema,
  signInRequestCodeSchema,
  SignInRequestCode as RequestCode
} from 'services/api'

export function SignInRequestCode() {
  const { errors, handleSubmit, onChange, setValue, values } =
    useForm<SignInRequestCodeSchema>({
      schema: signInRequestCodeSchema,
      initialValues: {
        mode: '' as SignInRequestCodeSchema['mode'],
        email: ''
      }
    })

  const navigate = useNavigate()

  const onSubmit = async (data: SignInRequestCodeSchema) => {
    const id = toast.loading('Solicitando códio...')

    const service = new RequestCode(data)

    const result = await service.execute()

    toast.dismiss(id)

    if (result.isRight()) {
      toast.success('Código solicitado com sucesso!')
      navigate('/codigo', {
        state: {
          email: data.email
        }
      })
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
    <div className="flex h-full flex-1 justify-between overflow-hidden">
      <div className="flex-1 bg-signin bg-cover bg-center bg-no-repeat" />

      <Form
        className="flex w-1/2 items-center justify-center"
        validationBehavior="native"
        validationErrors={errors}
        onSubmit={handleSubmit(onSubmit)}
      >
        <div className="flex w-96 flex-col gap-4">
          <p className="text-lg font-bold">solicitar código de acesso</p>
          <div className="mt-8">
            <Input
              isRequired
              name="email"
              label="e-mail"
              value={values.email}
              onChange={onChange('email')}
              description="informe um e-mail válido"
              fullWidth
            />

            <Select
              isRequired
              name="mode"
              options={[
                {
                  label: 'e-mail',
                  key: 'email'
                },
                {
                  label: 'telefone',
                  key: 'sms'
                }
              ]}
              label="receber codigo via"
              description="informe onde deseja receber o código"
              onSelectionChange={(key) => setValue('mode', String(key || ''))}
            />

            <span className="mt-5 text-xs font-semibold">
              fazer login com senha{' '}
              <Link to="/" className="font-bold underline">
                clique aqui
              </Link>
              <br />
              <Link to="/codigo" className="font-bold underline">
                clique aqui
              </Link>{' '}
              caso já possua um código válido.
            </span>
          </div>

          <Button type="submit" size="md">
            avançar
            <ArrowRightIcon className="size-4" />
          </Button>
        </div>
      </Form>
    </div>
  )
}
