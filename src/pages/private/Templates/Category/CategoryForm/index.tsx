import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { Autocomplete, AutocompleteItem, Form } from '@heroui/react'

import { Category } from 'dtos'

import { Drawer, Input, TextArea } from 'components'

import {
  useDebounce,
  useEffectIgnoreFirst,
  useForm,
  useServiceList
} from 'hooks'

import {
  createCategorieschema,
  CreateCategory,
  CreateCategorieschema,
  UpdateCategory,
  updateCategorieschema,
  UpdateCategorieschema,
  GetCategories
} from 'services/api'
import { useInfiniteScroll } from '@heroui/use-infinite-scroll'

interface Props {
  category?: Category
  onClose: (category?: Category) => void
  isOpen: boolean
  onOpenChange: () => void
  hasNext?: boolean
  hasPrevious?: boolean
  onNext?: () => void
  onPrevious?: () => void
}

export function CategoryForm({
  category,
  isOpen,
  onClose,
  onOpenChange,
  hasNext,
  hasPrevious,
  onNext,
  onPrevious
}: Props) {
  const { errors, handleSubmit, onChange, setValue, values, reset } = useForm({
    schema: category ? updateCategorieschema : createCategorieschema,
    initialValues: {
      ...(category || {})
    }
  })

  const [text, setText] = useState('')

  const { data, hasMore, loading, onLoadMore, updateParams } = useServiceList({
    klass: GetCategories,
    params: { filter: { parent_id: null } }
  })

  const [, scrollerRef] = useInfiniteScroll({
    hasMore,
    isEnabled: isOpen,
    shouldUseLoader: true,
    onLoadMore
  })
  const textDebounce = useDebounce(text, 1000)

  const onSubmit = async (
    data: UpdateCategorieschema | CreateCategorieschema
  ) => {
    const id = toast.loading('Atualizando categoria...')

    let result

    if (category) {
      const service = new UpdateCategory({
        id: category.id,
        ...data
      })

      result = await service.execute()
    } else {
      const service = new CreateCategory(data as CreateCategorieschema)

      result = await service.execute()
    }

    toast.dismiss(id)

    if (result.isRight()) {
      toast.success('Categoria atualizada com sucesso!')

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
      filter: { name: textDebounce, parent_id: null }
    }))
  }, [textDebounce])

  useEffect(() => {
    reset(category || {})
  }, [category, reset])

  return (
    <Drawer
      title={category?.name || 'Nova Categoria'}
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
            value={values?.name}
            label="Nome"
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
          <Autocomplete
            name="parent_id"
            label="Categoria pai"
            scrollRef={scrollerRef}
            items={data}
            isLoading={loading}
            placeholder="Informe a qual categoria pertence"
            defaultSelectedKey={values?.parent_id || undefined}
            onInputChange={setText}
            aria-label="Pesquisar categorias"
            onSelectionChange={(key) => setValue('parent_id', key || null)}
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

        <p className="flex self-start">Detalhes</p>
        <div className="flex w-full">
          <TextArea
            name="description"
            label="Descrição"
            value={values?.description || ''}
            onChange={onChange('description')}
            description="Informe uma descrição para a categoria"
          />
        </div>

        <p className="flex self-start">Imagens</p>
        <div className="flex w-full flex-row justify-between">
          <Input
            name="image"
            label="Imagem"
            type="file"
            onChange={onChange('image')}
            description="Imagem da categoria padrão"
            className="mr-5"
          />

          <Input
            name="selected_image"
            label="Imagem selecionada"
            type="file"
            onChange={onChange('selected_image')}
            description="Imagem da categoria selecionada"
          />
        </div>
      </Form>
    </Drawer>
  )
}
