import { toast } from 'react-toastify'
import { Form } from '@heroui/react'

import { Company } from 'dtos'

import { Drawer, Input } from 'components'

import { useForm } from 'hooks'

import {
  createCompanySchema,
  CreateCompany,
  CreateCompanySchema,
  UpdateCompany
} from 'services/api'
import { useEffect } from 'react'

interface Props {
  company?: Company
  onClose: (company?: Company) => void
  isOpen: boolean
  onOpenChange: () => void
  hasNext?: boolean
  hasPrevious?: boolean
  onNext?: () => void
  onPrevious?: () => void
}

export function StoreForm({
  company,
  isOpen,
  onClose,
  onOpenChange,
  hasNext,
  hasPrevious,
  onNext,
  onPrevious
}: Props) {
  const { errors, handleSubmit, onChange, values, reset } = useForm({
    schema: createCompanySchema,
    initialValues: {
      ...(company || {})
    }
  })

  const onSubmit = async (data: CreateCompanySchema) => {
    const id = toast.loading('Atualizando empresa...')

    let result

    if (company) {
      const service = new UpdateCompany({
        id: company.id,
        ...data
      })

      result = await service.execute()
    } else {
      const service = new CreateCompany(data)

      result = await service.execute()
    }

    toast.dismiss(id)

    if (result.isRight()) {
      toast.success('Empresa atualizada com sucesso!')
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
  useEffect(() => {
    reset(company || {})
  }, [company, reset])

  return (
    <Drawer
      title={company?.name || 'Nova empresa'}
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
        <Input
          isRequired
          name="name"
          label="nome"
          value={values?.name}
          onChange={onChange('name')}
          description="informe o nome"
        />

        <Input
          isRequired
          name="cnpj"
          label="CNPJ"
          value={values?.cnpj}
          onChange={onChange('cnpj')}
          description="informe um CNPJ válido"
        />

        <Input
          isRequired
          name="phone"
          label="telefone"
          value={values?.phone}
          onChange={onChange('phone')}
          description="informe um telefone válido"
        />

        <Input
          isRequired
          name="email"
          label="email"
          value={values?.email}
          onChange={onChange('email')}
          description="informe um e-mail válido"
        />

        <Input
          isRequired
          name="address"
          label="endereço"
          value={values?.address}
          onChange={onChange('address')}
          description="informe um endereço"
        />

        <Input
          isRequired
          name="address_number"
          label="número"
          value={values?.address_number}
          onChange={onChange('address_number')}
          description="informe o número do endereço"
        />

        <Input
          isRequired
          name="neighborhood"
          label="bairro"
          value={values?.neighborhood}
          onChange={onChange('neighborhood')}
          description="informe o bairro"
        />

        <Input
          isRequired
          name="city"
          label="cidade"
          value={values?.city}
          onChange={onChange('city')}
          description="informe a cidade"
        />

        <Input
          isRequired
          name="state"
          label="estado (sigla)"
          value={values?.state}
          onChange={onChange('state')}
          description="informe o estado"
        />

        <Input
          isRequired
          name="country"
          label="país (sigla)"
          value={values?.country}
          onChange={onChange('country')}
          description="informe o páis"
        />

        <Input
          isRequired
          name="postal_code"
          label="cep"
          value={values?.postal_code}
          onChange={onChange('postal_code')}
          description="informe o CEP"
        />

        <Input
          isRequired
          type="number"
          name="latitude"
          label="latitude"
          value={String(values?.latitude)}
          onChange={onChange('latitude')}
          description="informe a latitude"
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

        <Input
          name="tax"
          label="tax"
          type="number"
          value={String(values?.tax)}
          onChange={onChange('tax')}
          description="informe a taxa do sistema"
        />

        <Input
          name="foody_token"
          label="foody token"
          value={values?.foody_token}
          onChange={onChange('foody_token')}
          description="informe o foody token"
        />
      </Form>
    </Drawer>
  )
}
