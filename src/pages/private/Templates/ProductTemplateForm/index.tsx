import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { Autocomplete, AutocompleteItem, Form } from '@heroui/react'

import { ProductTemplate } from 'dtos'

import { Drawer, Input, TextArea } from 'components'

import {
  useDebounce,
  useEffectIgnoreFirst,
  useForm,
  useServiceList
} from 'hooks'

import {
  createProductTemplateSchema,
  CreateProductTemplate,
  CreateProductTemplateSchema,
  UpdateProductTemplate,
  updateProductTemplateSchema,
  UpdateProductTemplateSchema,
  GetCategories
} from 'services/api'
import { useInfiniteScroll } from '@heroui/use-infinite-scroll'

interface Props {
  productTemplate?: ProductTemplate
  onClose: (productTemplate?: ProductTemplate) => void
  isOpen: boolean
  onOpenChange: () => void
  hasNext?: boolean
  hasPrevious?: boolean
  onNext?: () => void
  onPrevious?: () => void
}

export function ProductTemplateForm({
  productTemplate,
  isOpen,
  onClose,
  onOpenChange,
  hasNext,
  hasPrevious,
  onNext,
  onPrevious
}: Props) {
  const { errors, handleSubmit, onChange, setValue, values, reset } = useForm({
    schema: productTemplate
      ? updateProductTemplateSchema
      : createProductTemplateSchema,
    initialValues: {
      ...(productTemplate || {})
    }
  })

  const [text, setText] = useState('')

  const { data, hasMore, loading, onLoadMore, updateParams } = useServiceList({
    klass: GetCategories
  })

  const [, scrollerRef] = useInfiniteScroll({
    hasMore,
    isEnabled: isOpen,
    shouldUseLoader: true,
    onLoadMore
  })
  const textDebounce = useDebounce(text, 1000)

  const onSubmit = async (
    data: UpdateProductTemplateSchema | CreateProductTemplateSchema
  ) => {
    const id = toast.loading('Atualizando produto...')

    let result

    if (productTemplate) {
      const service = new UpdateProductTemplate({
        id: productTemplate.id,
        ...data
      })

      result = await service.execute()
    } else {
      const service = new CreateProductTemplate(
        data as CreateProductTemplateSchema
      )

      result = await service.execute()
    }

    toast.dismiss(id)

    if (result.isRight()) {
      toast.success('Produto atualizado com sucesso!')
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

  useEffectIgnoreFirst(() => {
    updateParams((prev) => ({
      ...prev,
      filter: { name: textDebounce }
    }))
  }, [textDebounce])

  useEffect(() => {
    reset(productTemplate || {})
  }, [productTemplate, reset])

  return (
    <Drawer
      title={productTemplate?.name || 'Novo Produto'}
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
            label="Nome"
            value={values?.name}
            onChange={onChange('name')}
            description="Informe o nome"
            className="mr-5"
          />

          <Input
            isRequired
            name="sequence"
            label="Sequência"
            type="number"
            value={String(values?.sequence)}
            onChange={onChange('sequence')}
            description="Informe a sequência"
          />
        </div>

        <div className="flex w-full flex-row justify-between">
          <Input
            isRequired
            name="standard_price"
            label="Preço Padrão"
            type="number"
            value={String(values?.standard_price)}
            onChange={onChange('standard_price')}
            description="Informe o preço padrão"
            className="mr-5"
          />

          <Input
            name="sku"
            label="SKU"
            value={values?.sku}
            onChange={onChange('sku')}
            description="Informe o SKU do produto (opcional)"
          />
        </div>

        <div className="flex w-full flex-row justify-between">
          <Input
            name="ean"
            label="EAN (Código de Barras)"
            value={values?.ean}
            onChange={onChange('ean')}
            description="Informe o código de barras do produto (opcional)"
          />
        </div>

        <p className="flex self-start">Categoria</p>
        <div className="flex w-full flex-row justify-between">
          <Autocomplete
            name="category_id"
            label="Categoria"
            scrollRef={scrollerRef}
            items={data}
            isLoading={loading}
            placeholder="Informe a qual categoria pertence"
            defaultSelectedKey={values?.category_id || undefined}
            onInputChange={setText}
            aria-label="Pesquisar categorias"
            onSelectionChange={(key) => setValue('category_id', key || null)}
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

          <Input
            name="image"
            label="Imagem"
            type="file"
            onChange={onChange('image')}
            description="Imagem do produto padrão"
            className="ml-5"
          />
        </div>

        <p className="flex self-start">Detalhes</p>
        <div className="flex w-full">
          <TextArea
            name="description"
            label="Descrição"
            value={values?.description}
            onChange={onChange('description')}
            description="Informe uma descrição para o produto (opcional)"
          />
        </div>
      </Form>
    </Drawer>
  )
}
