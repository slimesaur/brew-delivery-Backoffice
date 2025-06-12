import { useNavigate } from 'react-router-dom'
import { useCallback, useEffect } from 'react'
import { toast } from 'react-toastify'
import { Form } from '@heroui/react'
import { ArrowPathIcon } from '@heroicons/react/16/solid'

import { Button, Input } from 'components'

import { useForm } from 'hooks'
import { useData } from 'context/data'

import {
  updateCompanySchema,
  UpdateCompanySchema,
  UpdateCompany
} from 'services/api'
import { fetchPostalCode } from 'utils'

export function Settings() {
  const { company, setCompany } = useData()
  const navigate = useNavigate()

  const { errors, handleSubmit, onChange, values, reset, setValue } = useForm({
    schema: updateCompanySchema,
    initialValues: {
      ...(company || {})
    }
  })

  const onSubmit = async (data: UpdateCompanySchema) => {
    if (!company) {
      navigate('/perfil')
      toast.error(
        'Necessário estar vinculado a uma loja para alterar os dados!'
      )

      return
    }

    const id = toast.loading('Atualizando empresa...')

    const service = new UpdateCompany({
      id: company.id,
      ...data
    })

    const result = await service.execute()

    toast.dismiss(id)

    if (result.isRight()) {
      setCompany(result.value)
      toast.success('Empresa atualizada com sucesso!')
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

  useEffect(() => {
    if (!company) {
      navigate('/')
      toast.error(
        'Necessário estar vinculado a uma loja para acessar essa tela!'
      )
    } else {
      reset(company || {})
    }
  }, [company, navigate, reset])

  const loadPostalCode = useCallback(async () => {
    const result = await fetchPostalCode(values.postal_code)

    if (result) {
      setValue('address', result.address)
      setValue('neighborhood', result.neighborhood)
      setValue('city', result.city)
      setValue('state', result.state)
      setValue('country', result.country)
    }
  }, [setValue, values.postal_code])

  return (
    <Form
      validationBehavior="native"
      validationErrors={errors}
      onSubmit={handleSubmit(onSubmit)}
      className="mx-auto flex max-w-screen-lg items-center justify-center"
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
          name="cnpj"
          label="CNPJ"
          value={values?.cnpj}
          onChange={onChange('cnpj')}
          description="informe um CNPJ válido"
        />
      </div>

      <div className="flex w-full flex-row justify-between">
        <Input
          isRequired
          name="phone"
          label="telefone"
          value={values?.phone}
          onChange={onChange('phone')}
          description="informe um telefone válido"
          className="mr-5"
        />

        <Input
          isRequired
          name="email"
          label="email"
          value={values?.email}
          onChange={onChange('email')}
          description="informe um e-mail válido"
        />
      </div>

      <p className="flex self-start">Endereço</p>
      <div className="flex w-full flex-row justify-between">
        <div className="flex w-full flex-row">
          <Input
            isRequired
            name="postal_code"
            label="cep"
            value={values?.postal_code}
            onChange={onChange('postal_code')}
            description="informe o CEP"
          />
          <Button
            isIconOnly
            onPress={loadPostalCode}
            variant="light"
            aria-label="Carregar CEP"
            className="mx-2 mt-1"
          >
            <ArrowPathIcon className="size-4" />
          </Button>
        </div>

        <Input
          isRequired
          name="address"
          label="endereço"
          value={values?.address}
          onChange={onChange('address')}
          description="informe um endereço"
          className="mr-5"
        />

        <Input
          isRequired
          name="address_number"
          label="número"
          value={values?.address_number}
          onChange={onChange('address_number')}
          description="informe o número do endereço"
        />
      </div>

      <div className="flex w-full flex-row justify-between">
        <Input
          isRequired
          name="neighborhood"
          label="bairro"
          value={values?.neighborhood}
          onChange={onChange('neighborhood')}
          description="informe o bairro"
          className="mr-5"
        />

        <Input
          isRequired
          name="city"
          label="cidade"
          value={values?.city}
          onChange={onChange('city')}
          description="informe a cidade"
        />
      </div>

      <div className="flex w-full justify-between">
        <Input
          isRequired
          name="state"
          label="estado (sigla)"
          value={values?.state}
          onChange={onChange('state')}
          description="informe o estado"
          className="mr-5"
        />

        <Input
          isRequired
          name="country"
          label="país (sigla)"
          value={values?.country}
          onChange={onChange('country')}
          description="informe o páis"
        />
      </div>

      <div className="flex w-full justify-between">
        <Input
          isRequired
          type="number"
          name="latitude"
          label="latitude"
          value={String(values?.latitude)}
          onChange={onChange('latitude')}
          description="informe a latitude"
          className="mr-5"
        />

        <Input
          isRequired
          type="number"
          name="longitude"
          label="longitude"
          value={String(values?.longitude)}
          onChange={onChange('longitude')}
          description="informe a longitude"
        />
      </div>

      <p className="flex self-start">Informações do sistema</p>

      <div className="flex w-full justify-between">
        <Input
          name="tax"
          label="taxa (%)"
          type="number"
          value={String(values?.tax)}
          onChange={onChange('tax')}
          description="informe a taxa do sistema"
        />
      </div>

      <p className="flex self-start">Integrações</p>
      {/* <div className="flex w-full justify-between">
        <Input
          name="foody_token"
          label="foody token"
          value={values?.foody_token}
          onChange={onChange('foody_token')}
          description="informe o foody token"
        />
      </div> */}

      <Button className="flex self-end" type="submit">
        Salvar
      </Button>
    </Form>
  )
}
