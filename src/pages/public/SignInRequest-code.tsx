import { Link, useNavigate } from 'react-router-dom'
import { useForm, Controller, SubmitHandler } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Fieldset, Legend } from '@headlessui/react'
import { toast } from 'react-toastify'

import { ArrowRightIcon } from '@heroicons/react/20/solid'

import { Input, Select } from 'components/Inputs'
import { Button } from 'components/Buttons'

import {
  SignInRequestCodeSchema,
  signInRequestCodeSchema,
  SignInRequestCode as RequestCode
} from 'services/api'

export function SignInRequestCode() {
  const {
    handleSubmit,
    control,
    formState: { errors }
  } = useForm<SignInRequestCodeSchema>({
    resolver: zodResolver(signInRequestCodeSchema)
  })

  const navigate = useNavigate()

  const onSubmit: SubmitHandler<SignInRequestCodeSchema> = async (data) => {
    const id = toast.loading('Solicitando códio...')

    console.log(data)

    const service = new RequestCode(data)

    const result = await service.execute()

    toast.dismiss(id)

    if (result.isRight()) {
      toast.success('Código solicitado com sucesso!')
      navigate('/codigo')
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
              name="mode"
              rules={{ required: 'Informe onde deseja receber o código' }}
              render={({ field: { onChange, name } }) => (
                <Select
                  name={name}
                  options={[
                    {
                      label: 'e-mail',
                      value: 'email'
                    },
                    {
                      label: 'telefone',
                      value: 'phone'
                    }
                  ]}
                  className="mt-5"
                  label="receber codigo via"
                  onChange={onChange}
                  error={errors[name]?.message}
                />
              )}
            />

            <span className="mt-5 text-xs font-semibold">
              fazer login com senha{' '}
              <Link to="/" className="font-bold underline">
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
