import { useEffect } from 'react'
import { toast } from 'react-toastify'
import { Form } from '@heroui/react'

import { ProductProduct } from 'dtos'

import { Drawer, Input } from 'components'

import { useForm } from 'hooks'

import {
  UpdateProductProduct,
  updateProductProductSchema,
  UpdateProductProductSchema
} from 'services/api'

interface Props {
  productProduct: ProductProduct
  onClose: (productProduct?: ProductProduct) => void
  isOpen: boolean
  onOpenChange: () => void
  hasNext?: boolean
  hasPrevious?: boolean
  onNext?: () => void
  onPrevious?: () => void
}

export function ProductProductForm({
  productProduct,
  isOpen,
  onClose,
  onOpenChange,
  hasNext,
  hasPrevious,
  onNext,
  onPrevious
}: Props) {
  const { errors, handleSubmit, onChange, values, reset } = useForm({
    schema: updateProductProductSchema,
    initialValues: {
      ...(productProduct || {})
    }
  })

  const onSubmit = async (data: UpdateProductProductSchema) => {
    const id = toast.loading('Atualizando produto...')

    const service = new UpdateProductProduct({
      ...data,
      id: productProduct.id
    })

    const result = await service.execute()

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

  useEffect(() => {
    reset(productProduct || {})
  }, [productProduct, reset])

  return (
    <Drawer
      title={productProduct?.name || 'Novo Produto'}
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
            disabled
            name="default"
            label="Preço sugerido"
            value={String(productProduct.standard_price)}
            onChange={onChange('price')}
            description="preço sugerido de venda"
            className="mr-5"
          />

          <Input
            isRequired
            name="price"
            label="Nome"
            value={String(values?.price)}
            onChange={onChange('price')}
            description="Informe o preço desejado"
            className="mr-5"
          />
        </div>
      </Form>
    </Drawer>
  )
}
