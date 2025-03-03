import { useEffect } from 'react'
import { toast } from 'react-toastify'
import { Form } from '@heroui/react'

import { ProductTemplate } from 'dtos'

import { Drawer, Input } from 'components'

import { useForm } from 'hooks'

import {
  createProductTemplateSchema,
  CreateProductTemplate,
  CreateProductTemplateSchema,
  UpdateProductTemplate,
  updateProductTemplateSchema,
  UpdateProductTemplateSchema
} from 'services/api'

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
  const { errors, handleSubmit, onChange, values, reset } = useForm({
    schema: productTemplate
      ? updateProductTemplateSchema
      : createProductTemplateSchema,
    initialValues: {
      ...(productTemplate || {})
    }
  })

  useEffect(() => {
    reset(productTemplate || {})
  }, [productTemplate, reset])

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

        <p className="flex self-start">Categoria</p>
        <div className="flex w-full flex-row justify-between">
          <Input
            name="category_id"
            label="ID da Categoria"
            value={values?.category_id}
            onChange={onChange('category_id')}
            description="Informe o ID da categoria (opcional)"
            className="mr-5"
          />

          <Input
            name="sub_category_id"
            label="ID da Subcategoria"
            value={values?.sub_category_id}
            onChange={onChange('sub_category_id')}
            description="Informe o ID da subcategoria (opcional)"
          />
        </div>

        <p className="flex self-start">Detalhes</p>
        <div className="flex w-full">
          <Input
            name="description"
            label="Descrição"
            value={values?.description}
            onChange={onChange('description')}
            description="Informe uma descrição para o produto (opcional)"
          />
        </div>

        <p className="flex self-start">Metadados</p>
        <div className="flex w-full">
          <Input
            name="metadata"
            label="Metadados"
            value={JSON.stringify(values?.metadata || {}, null, 2)}
            onChange={(e) => onChange('metadata')(JSON.parse(e.target.value))}
            description="Informe os metadados em formato JSON (opcional)"
          />
        </div>
      </Form>
    </Drawer>
  )
}
