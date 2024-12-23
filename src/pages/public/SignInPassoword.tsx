import { Link } from 'react-router-dom'
import { useForm, Controller, SubmitHandler } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Fieldset, Legend } from '@headlessui/react'
import { toast } from 'react-toastify'

import { ArrowRightIcon } from '@heroicons/react/20/solid'

import { Input } from 'components/Inputs'
import { Button } from 'components/Buttons'

import { useAuth } from 'context/auth'

import { SignInPasswordSchema, signInPasswordSchema } from 'services/api'

export function SignInPassword() {
  const {
    handleSubmit,
    control,
    formState: { errors }
  } = useForm<SignInPasswordSchema>({
    resolver: zodResolver(signInPasswordSchema)
  })

  const { signIn } = useAuth()

  const onSubmit: SubmitHandler<SignInPasswordSchema> = async (data) => {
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
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex w-1/2 justify-center align-middle"
      >
        <Fieldset className="mt-32">
          <Legend className="text-lg font-bold">login</Legend>
          <div className="mt-8">
            <Controller
              control={control}
              name="email"
              rules={{ required: 'Informe o e-mail' }}
              render={({ field: { onChange, name } }) => (
                <Input
                  name={name}
                  label="e-mail"
                  placeholder="example@ex.com"
                  autoCapitalize="none"
                  onChange={onChange}
                  error={errors[name]?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="password"
              rules={{ required: 'Informe a senha' }}
              render={({ field: { onChange, name } }) => (
                <Input
                  name={name}
                  className="mt-5"
                  label="senha"
                  type="password"
                  placeholder="*******"
                  autoCapitalize="none"
                  onChange={onChange}
                  error={errors[name]?.message}
                />
              )}
            />

            <span className="mt-5 text-xs font-semibold">
              fazer login sem senha{' '}
              <Link to="/solicitar-codigo" className="font-bold underline">
                clique aqui
              </Link>
              <br />
              não tem uma conta ainda?{' '}
              <Link to="/" className="font-bold underline">
                faça aqui
              </Link>
            </span>
          </div>

          <Button
            type="submit"
            className="mt-20 flex h-16 w-full items-center justify-center text-lg font-bold"
          >
            avançar
            <ArrowRightIcon className="size-4" />
          </Button>
        </Fieldset>
      </form>
      <div className="flex-1 bg-signin bg-cover bg-center bg-no-repeat" />
    </div>
  )
}
