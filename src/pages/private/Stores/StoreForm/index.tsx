import { useCallback, useEffect } from 'react'
import { toast } from 'react-toastify'
import { Form } from '@heroui/react'
import {
  ArrowPathIcon,
  ArrowTopRightOnSquareIcon
} from '@heroicons/react/16/solid'

import { Company } from 'dtos'

import { Button, Checkbox, Drawer, Input } from 'components'

import { useForm } from 'hooks'

import {
  createCompanySchema,
  CreateCompany,
  CreateCompanySchema,
  UpdateCompany
} from 'services/api'
import { fetchPostalCode, formatDocument, formatPhone } from 'utils'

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
  const { errors, handleSubmit, onChange, values, reset, setValue } = useForm({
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

  const handleOnViewMaps = useCallback(() => {
    window.open(
      `https://www.google.com/maps/search/?api=1&query=${values.latitude},${values.longitude}`,
      '_blank'
    )
  }, [values.longitude, values.latitude])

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
            name="short_name"
            label="apelido"
            value={values?.short_name}
            onChange={onChange('short_name')}
            description="informe o apelido"
            className="mr-5"
          />

          <Input
            isRequired
            name="cnpj"
            label="CNPJ"
            value={values?.cnpj}
            onChange={onChange('cnpj', formatDocument)}
            description="informe um CNPJ válido"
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
            className="mx-5"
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

          <Button
            isIconOnly
            onPress={handleOnViewMaps}
            variant="light"
            aria-label="Ver no mapa"
            className="mx-2 mt-1"
          >
            <ArrowTopRightOnSquareIcon className="size-4" />
          </Button>
        </div>

        <p className="flex self-start">Informações do sistema</p>

        <div className="flex w-full justify-between">
          <Input
            isRequired
            name="tax"
            label="taxa (%)"
            type="number"
            value={String(values?.tax)}
            onChange={onChange('tax')}
            description="informe a taxa do sistema"
          />
        </div>

        <p className="flex self-start">Integrações</p>
        <div className="flex w-full justify-between">
          <Input
            name="ifood_id"
            label="id da loja no ifood"
            value={values?.ifood_id}
            onChange={onChange('ifood_id')}
            description="informe o merchant id cadastrado no ifood"
          />
          <Checkbox
            type="checkbox"
            name="ifood_use_delivery"
            isSelected={values?.ifood_use_delivery}
            onChange={onChange('ifood_use_delivery')}
          >
            usar sistema de entrega do ifood
          </Checkbox>
        </div>
      </Form>
    </Drawer>
  )
}
