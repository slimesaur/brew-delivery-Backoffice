import { Link, useLocation } from 'react-router-dom'
import { toast } from 'react-toastify'
import { Form } from '@nextui-org/react'

import { ArrowRightIcon } from '@heroicons/react/20/solid'

import { Input, InputOtp, Button } from 'components'

import { useAuth } from 'context/auth'
import { useForm } from 'hooks/useForm'

import { SignInCodeSchema, signInCodeSchema } from 'services/api'

export function SignInCode() {
  const { signIn } = useAuth()

  const { state } = useLocation()

  const { errors, handleSubmit, onChange, values } = useForm({
    schema: signInCodeSchema,
    initialValues: {
      code: '',
      email: state?.email
    }
  })

  const onSubmit = async (data: SignInCodeSchema) => {
    const id = toast.loading('Fazendo login...')

    const result = await signIn(data)

    toast.dismiss(id)

    if (result.isRight()) {
      toast.success('Login efetuado com sucesso!')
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
      <Form
        className="flex w-1/2 items-center justify-center"
        validationBehavior="native"
        validationErrors={errors}
        onSubmit={handleSubmit(onSubmit)}
      >
        <div className="flex w-96 flex-col gap-4">
          <p className="text-lg font-bold">login</p>
          <div className="mt-8">
            <Input
              isRequired
              readOnly={Boolean(state?.email)}
              name="email"
              label="e-mail"
              value={values.email}
              onChange={onChange('email')}
              description="informe um e-mail válido"
            />

            <InputOtp
              isRequired
              length={6}
              name="code"
              label="código"
              value={values.code}
              onChange={onChange('code')}
              description="informe o código recebido"
            />

            <span className="mt-5 text-xs font-semibold">
              fazer login com senha{' '}
              <Link to="/" className="font-bold underline">
                clique aqui
              </Link>
              <br />
              <Link to="/solicitar-codigo" className="font-bold underline">
                clique aqui
              </Link>{' '}
              para solicitar um novo código
            </span>
          </div>

          <Button type="submit" size="md">
            avançar
            <ArrowRightIcon className="size-4" />
          </Button>
        </div>
      </Form>
      <div className="flex-1 bg-signin bg-cover bg-center bg-no-repeat" />
    </div>
  )
}
