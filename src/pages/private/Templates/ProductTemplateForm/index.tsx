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
    const id = toast.loading('Atualizando conta...')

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
      toast.success('Conta atualizada com sucesso!')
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
      title={productTemplate?.name || 'Novo'}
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
        </div>
      </Form>
    </Drawer>
  )
}
