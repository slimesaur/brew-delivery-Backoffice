import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { Autocomplete, AutocompleteItem, Form } from '@heroui/react'
import { useInfiniteScroll } from '@heroui/use-infinite-scroll'

import { Freight } from 'dtos'

import { Drawer, Input, Button } from 'components'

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

  const [otherValues, setOtherValues] = useState<
    { km: number; value: number }[]
  >([])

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

  useEffect(() => {
    reset(freight || {})
    setOtherValues(
      freight?.other_values
        ? Object.entries(freight.other_values).map(([km, value]) => ({
            km: Number(km),
            value: Number(value)
          }))
        : []
    )
  }, [freight, reset])

  useEffectIgnoreFirst(() => {
    updateParams((prev) => ({
      ...prev,
      filter: { cnpj: textDebounce, name: textDebounce }
    }))
  }, [textDebounce])

  const addOtherValue = () => {
    setOtherValues([...otherValues, { km: 0, value: 0 }])
  }

  const updateOtherValue = (
    index: number,
    field: 'km' | 'value',
    newValue: number
  ) => {
    const updatedValues = otherValues.map((item, i) =>
      i === index ? { ...item, [field]: newValue } : item
    )
    setOtherValues(updatedValues)
  }

  const removeOtherValue = (index: number) => {
    setOtherValues(otherValues.filter((_, i) => i !== index))
  }

  const onSubmit = async (data: CreateFreightSchema) => {
    const id = toast.loading('Atualizando taxa de entrega...')

    let result

    const formattedOtherValues = otherValues.reduce(
      (acc, { km, value }) => {
        if (km > 0 && value > 0) acc[km] = value

        return acc
      },
      {} as Record<number, number>
    )

    const payload = { ...data, other_values: formattedOtherValues }

    if (freight) {
      const service = new UpdateFreight({
        id: freight.id,
        ...payload
      })

      result = await service.execute()
    } else {
      const service = new CreateFreight(payload)

      result = await service.execute()
    }

    toast.dismiss(id)

    if (result.isRight()) {
      toast.success('Taxa de entrega atualizada com sucesso!')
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
            label="Taxa de entrega"
            value={values?.company_id || undefined}
            scrollRef={scrollerRef}
            items={data}
            isLoading={loading}
            placeholder="Informe o nome ou CNPJ da taxa de entrega"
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
            className="mx-5"
          />

          <Input
            isRequired
            name="max_distance"
            label="Distância máxima"
            value={String(values?.max_distance || 0)}
            onChange={onChange('max_distance')}
            description="informe até quantos KM aceita entregas"
          />
        </div>

        <p className="flex self-start">Customizado</p>

        {otherValues.map((item, index) => (
          <div key={index} className="flex w-full flex-row justify-between">
            <Input
              label="KM"
              type="number"
              value={String(item.km)}
              onChange={(e) =>
                updateOtherValue(index, 'km', Number(e.target.value))
              }
              className="mr-5"
            />
            <Input
              label="Valor"
              type="number"
              value={String(item.value)}
              onChange={(e) =>
                updateOtherValue(index, 'value', Number(e.target.value))
              }
              className="mr-5"
            />
            <Button
              className="mt-2"
              onPress={() => removeOtherValue(index)}
              size="sm"
              color="danger"
            >
              Remover
            </Button>
          </div>
        ))}

        <Button type="button" onPress={addOtherValue} className="mt-4">
          Adicionar Mais
        </Button>
      </Form>
    </Drawer>
  )
}
