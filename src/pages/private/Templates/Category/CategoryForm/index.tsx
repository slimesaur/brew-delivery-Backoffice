import { useEffect } from 'react'
import { toast } from 'react-toastify'
import { Form } from '@heroui/react'

import { Category } from 'dtos'

import { Drawer, Input } from 'components'

import { useForm } from 'hooks'

import {
  createCategorieschema,
  CreateCategory,
  CreateCategorieschema,
  UpdateCategory,
  updateCategorieschema,
  UpdateCategorieschema
} from 'services/api'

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
  const { errors, handleSubmit, onChange, values, reset } = useForm({
    schema: category ? updateCategorieschema : createCategorieschema,
    initialValues: {
      ...(category || {})
    }
  })

  useEffect(() => {
    reset(category || {})
  }, [category, reset])

  const onSubmit = async (
    data: UpdateCategorieschema | CreateCategorieschema
  ) => {
    const id = toast.loading('Atualizando produto...')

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
            defaultValue={values?.name}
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
            defaultValue={String(values?.sequence)}
            onChange={onChange('sequence')}
            description="Informe a sequência"
          />
        </div>

        <p className="flex self-start">Detalhes</p>
        <div className="flex w-full">
          <Input
            name="description"
            label="Descrição"
            defaultValue={values?.description}
            onChange={onChange('description')}
            description="Informe uma descrição para a categoria"
          />
        </div>

        <p className="flex self-start">Imagens</p>
        <div className="flex w-full flex-row justify-between">
          <Input
            name="image_id"
            label="Imagem"
            type="file"
            onChange={onChange('image_id')}
            description="Imagem da categoria padrão"
            className="mr-5"
          />

          <Input
            name="selected_image_id"
            label="Imagem selecionada"
            type="file"
            onChange={onChange('selected_image_id')}
            description="Imagem da categoria selecionada"
          />
        </div>
      </Form>
    </Drawer>
  )
}
