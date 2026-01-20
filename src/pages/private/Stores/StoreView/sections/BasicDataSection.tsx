import { useCallback } from 'react'
import { Card, CardBody, CardHeader, Form } from '@heroui/react'
import {
  ArrowPathIcon,
  ArrowTopRightOnSquareIcon
} from '@heroicons/react/16/solid'
import { toast } from 'react-toastify'

import { Company } from 'dtos'
import { Button, Input } from 'components'
import { useForm } from 'hooks'
import {
  createCompanySchema,
  CreateCompanySchema,
  UpdateCompany
} from 'services/api'
import { fetchPostalCode, formatDocument, formatPhone } from 'utils'

interface BasicDataSectionProps {
  company: Company
  onUpdate: (company: Company) => void
}

export function BasicDataSection({ company, onUpdate }: BasicDataSectionProps) {
  const { errors, handleSubmit, onChange, values, setValue } = useForm({
    schema: createCompanySchema,
    initialValues: { ...company }
  })

  const onSubmit = async (data: CreateCompanySchema) => {
    const id = toast.loading('Atualizando empresa...')

    const service = new UpdateCompany({
      id: company.id,
      ...data
    })

    const result = await service.execute()

    toast.dismiss(id)

    if (result.isRight()) {
      toast.success('Empresa atualizada com sucesso!')
      onUpdate(result.value)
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

  return (
    <Card>
      <CardHeader className="flex justify-between">
        <h2 className="text-lg font-semibold">Dados Básicos</h2>
        <Button size="sm" onPress={() => handleSubmit(onSubmit)()}>
          Salvar
        </Button>
      </CardHeader>
      <CardBody>
        <Form
          validationBehavior="native"
          validationErrors={errors}
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-6"
        >
          <div>
            <p className="mb-3 text-sm font-medium text-default-600">
              Dados gerais
            </p>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Input
                isRequired
                name="name"
                label="Nome"
                value={values?.name}
                onChange={onChange('name')}
                description="Nome da empresa"
              />

              <Input
                name="short_name"
                label="Apelido"
                value={values?.short_name}
                onChange={onChange('short_name')}
                description="Apelido da empresa"
              />

              <Input
                isRequired
                name="cnpj"
                label="CNPJ"
                value={values?.cnpj}
                onChange={onChange('cnpj', formatDocument)}
                description="CNPJ válido"
              />

              <Input
                isRequired
                name="phone"
                label="Telefone"
                value={values?.phone}
                onChange={onChange('phone', formatPhone)}
                description="Telefone de contato"
              />
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Input
                isRequired
                name="email"
                label="Email"
                value={values?.email}
                onChange={onChange('email')}
                description="Email de contato"
              />
            </div>
          </div>

          <div>
            <p className="mb-3 text-sm font-medium text-default-600">
              Endereço
            </p>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div className="flex items-start gap-2">
                <Input
                  isRequired
                  name="postal_code"
                  label="CEP"
                  value={values?.postal_code}
                  onChange={onChange('postal_code')}
                  description="CEP do endereço"
                  className="flex-1"
                />
                <Button
                  isIconOnly
                  onPress={loadPostalCode}
                  variant="light"
                  aria-label="Carregar CEP"
                  className="mt-1"
                >
                  <ArrowPathIcon className="size-4" />
                </Button>
              </div>

              <Input
                isRequired
                name="address"
                label="Endereço"
                value={values?.address}
                onChange={onChange('address')}
                description="Rua/Avenida"
              />

              <Input
                isRequired
                name="address_number"
                label="Número"
                value={values?.address_number}
                onChange={onChange('address_number')}
                description="Número do endereço"
              />

              <Input
                isRequired
                name="neighborhood"
                label="Bairro"
                value={values?.neighborhood}
                onChange={onChange('neighborhood')}
                description="Bairro"
              />
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Input
                isRequired
                name="city"
                label="Cidade"
                value={values?.city}
                onChange={onChange('city')}
                description="Cidade"
              />

              <Input
                isRequired
                name="state"
                label="Estado (sigla)"
                value={values?.state}
                onChange={onChange('state')}
                description="UF"
              />

              <Input
                isRequired
                name="country"
                label="País (sigla)"
                value={values?.country}
                onChange={onChange('country')}
                description="País"
              />
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Input
                isRequired
                type="number"
                name="latitude"
                label="Latitude"
                value={String(values?.latitude)}
                onChange={onChange('latitude')}
                description="Coordenada latitude"
              />

              <div className="flex items-start gap-2">
                <Input
                  isRequired
                  type="number"
                  name="longitude"
                  label="Longitude"
                  value={String(values?.longitude)}
                  onChange={onChange('longitude')}
                  description="Coordenada longitude"
                  className="flex-1"
                />
                <Button
                  isIconOnly
                  onPress={handleOnViewMaps}
                  variant="light"
                  aria-label="Ver no mapa"
                  className="mt-1"
                >
                  <ArrowTopRightOnSquareIcon className="size-4" />
                </Button>
              </div>
            </div>
          </div>

          <div>
            <p className="mb-3 text-sm font-medium text-default-600">
              Informações do sistema
            </p>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Input
                isRequired
                name="tax"
                label="Taxa (%)"
                type="number"
                value={String(values?.tax)}
                onChange={onChange('tax')}
                description="Taxa do sistema"
              />
            </div>
          </div>
        </Form>
      </CardBody>
    </Card>
  )
}
