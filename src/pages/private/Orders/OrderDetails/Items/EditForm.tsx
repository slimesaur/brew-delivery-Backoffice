import { useEffect } from 'react'
import { toast } from 'react-toastify'
import { Form } from '@heroui/react'

import { OrderLine } from 'dtos'

import { Drawer, Input } from 'components'

import { useForm } from 'hooks'

import { editItemSchema, EditItem, EditItemSchema } from 'services/api'

interface Props {
  line: OrderLine
  onClose: (line?: OrderLine) => void
  isOpen: boolean
  onOpenChange: () => void
}

export function EditForm({ line, isOpen, onClose, onOpenChange }: Props) {
  const { errors, handleSubmit, onChange, values, reset } = useForm({
    schema: editItemSchema,
    initialValues: {
      line_id: line.id,
      order_id: line.order_id,
      quantity: line.quantity
    }
  })

  const onSubmit = async (data: EditItemSchema) => {
    const id = toast.loading('Atualizando linha do produto...')

    const service = new EditItem({
      line_id: line.id,
      order_id: line.order_id,
      quantity: data.quantity
    })

    const result = await service.execute()

    toast.dismiss(id)

    if (result.isRight()) {
      toast.success('Produto atualizado com sucesso!')
      onClose({
        ...line,
        ...data
      })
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
    reset(line || {})
  }, [line, reset])

  return (
    <Drawer
      title={`${line.quantity} - ${line.name}`}
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      onClose={onClose}
      onSubmit={handleSubmit(onSubmit)}
    >
      <Form
        validationBehavior="native"
        validationErrors={errors}
        onSubmit={handleSubmit(onSubmit)}
      >
        <p className="flex self-start">Informe a nova quantidade</p>
        <div className="flex w-full flex-row justify-between">
          <Input
            isRequired
            type="number"
            name="quantity"
            label="quantidade"
            value={String(values?.quantity)}
            onChange={onChange('quantity')}
            description={`informe a nova quantidade, valor original ${
              line.metadata?.originalQuantity || 0
            }`}
            className="mr-5"
          />
        </div>
      </Form>
    </Drawer>
  )
}
