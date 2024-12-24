import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import { Form } from '@nextui-org/react'

import { ArrowRightIcon } from '@heroicons/react/20/solid'

import { Input, Button } from 'components'

import { useAuth } from 'context/auth'
import { useForm } from 'hooks/useForm'

import { SignInPasswordSchema, signInPasswordSchema } from 'services/api'

export function SignInPassword() {
  const { signIn } = useAuth()

  const { errors, handleSubmit, onChange, values } = useForm({
    schema: signInPasswordSchema,
    initialValues: {
      password: '',
      email: ''
    }
  })

  const onSubmit = async (data: SignInPasswordSchema) => {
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
              name="email"
              label="e-mail"
              value={values.email}
              onChange={onChange('email')}
              description="informe um e-mail válido"
              fullWidth
            />

            <Input
              isRequired
              name="password"
              label="senha"
              type="password"
              value={values.password}
              onChange={onChange('password')}
              description="informe sua senha"
            />

            <span className="mt-5 text-xs font-semibold">
              fazer login sem senha{' '}
              <Link to="/solicitar-codigo" className="font-bold underline">
                clique aqui
              </Link>
              {/* <br />
              não tem uma conta ainda?{' '}
              <Link to="/" className="font-bold underline">
                faça aqui
              </Link> */}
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
