import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { Autocomplete, AutocompleteItem, Form } from '@heroui/react'
import { useInfiniteScroll } from '@heroui/use-infinite-scroll'

import { Freight } from 'dtos'

import { Drawer, Input } from 'components'

import {
  useDebounce,
  useEffectIgnoreFirst,
  useForm,
  useServiceList
} from 'hooks'

import {
  createFreightSchema,
  CreateFreight,
  CreateFreightSchema,
  UpdateFreight,
  GetCompanies
} from 'services/api'

interface Props {
  freight?: Freight
  onClose: (freight?: Freight) => void
  isOpen: boolean
  onOpenChange: () => void
  hasNext?: boolean
  hasPrevious?: boolean
  onNext?: () => void
  onPrevious?: () => void
}

export function FreightForm({
  freight,
  isOpen,
  onClose,
  onOpenChange,
  hasNext,
  hasPrevious,
  onNext,
  onPrevious
}: Props) {
  const [text, setText] = useState('')

  const { data, hasMore, loading, onLoadMore, updateParams } = useServiceList({
    klass: GetCompanies
  })

  const [, scrollerRef] = useInfiniteScroll({
    hasMore,
    isEnabled: isOpen,
    shouldUseLoader: true,
    onLoadMore
  })
  const textDebounce = useDebounce(text, 1000)

  const { errors, handleSubmit, onChange, setValue, values, reset } = useForm({
    schema: createFreightSchema,
    initialValues: {
      ...(freight || { base_value: 0, max_distance: 0, per_km_value: 0 })
    }
  })

  const onSubmit = async (data: CreateFreightSchema) => {
    const id = toast.loading('Atualizando empresa...')

    let result

    if (freight) {
      const service = new UpdateFreight({
        id: freight.id,
        ...data
      })

      result = await service.execute()
    } else {
      const service = new CreateFreight(data)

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
    reset(freight || {})
  }, [freight, reset])

  useEffectIgnoreFirst(() => {
    updateParams((prev) => ({
      ...prev,
      filter: { cnpj: textDebounce, name: textDebounce }
    }))
  }, [textDebounce])

  return (
    <Drawer
      title={freight?.company_name || 'Global'}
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
          <Autocomplete
            name="company_id"
            label="Empresa"
            value={values?.company_id || undefined}
            scrollRef={scrollerRef}
            items={data}
            isLoading={loading}
            placeholder="Informe o nome ou CNPJ da empresa"
            inputValue={text}
            onInputChange={setText}
            aria-label="Pesquisar lojas"
            onSelectionChange={(key) =>
              setValue('company_id', key || undefined)
            }
          >
            {(item) => (
              <AutocompleteItem
                key={item.id}
                textValue={item.name}
                aria-label={item.name}
              >
                {item.name}
              </AutocompleteItem>
            )}
          </Autocomplete>
        </div>

        <div className="flex w-full flex-row justify-between">
          <Input
            isRequired
            name="base_value"
            label="Preço inicial"
            value={String(values?.base_value || 0)}
            onChange={onChange('base_value')}
            description="informa o preço inicial de taxa de entrega"
          />

          <Input
            isRequired
            name="per_km_value"
            label="Preço por KM"
            value={String(values?.per_km_value || 0)}
            onChange={onChange('per_km_value')}
            description="informa o preço por KM de taxa de entrega"
          />

          <Input
            isRequired
            name="max_distance"
            label="Distância máxima"
            value={String(values?.max_distance || 0)}
            onChange={onChange('max_distance')}
            description="informe até quantos KM aceita entregas"
            className="mr-5"
          />
        </div>

        <p className="flex self-start">Customizado</p>
      </Form>
    </Drawer>
  )
}
