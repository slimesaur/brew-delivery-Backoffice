import { useEffect } from 'react'
import { toast } from 'react-toastify'
import { Form } from '@heroui/react'

import { Drawer, Input } from 'components'
import { useForm } from 'hooks'

import { CreateOrder, createOrderSchema, CreateOrderSchema } from 'services/api'

interface Props {
  isOpen: boolean
  onClose: () => void
  onOpenChange: () => void
}

export function OrderForm({ isOpen, onClose, onOpenChange }: Props) {
  const { errors, handleSubmit, onChange, values, reset } = useForm({
    schema: createOrderSchema,
    initialValues: {
      provider: 'BACKOFFICE',
      latitude: 0,
      longitude: 0,
      delivery_address: '',
      delivery_number: '',
      delivery_neighborhood: '',
      delivery_city: '',
      delivery_state: '',
      delivery_country: '',
      delivery_postal_code: '',
      client_name: '',
      client_id: '',
      contact_phone: '',
      recipient_name: '',
      recipient_phone: '',
      recipient_document: '',
      delivery_fee: 0,
      discount: 0,
      subtotal: 0,
      total: 0,
      lines: [],
      coupons: []
    }
  })

  const onSubmit = async (data: CreateOrderSchema) => {
    const id = toast.loading('Criando pedido...')

    const service = new CreateOrder(data)
    const result = await service.execute()

    toast.dismiss(id)

    if (result.isRight()) {
      toast.success('Pedido criado com sucesso!')
      onClose()
    } else if (result.isLeft()) {
      const [message, ...infos] = result.value.toFormattedToast()

      toast.error(message, {
        data: result.value,
        onClick: () => {
          navigator.clipboard.writeText(result.value.toFormattedJSON())
          toast.info('Erro copiado para a área de transferência')
        }
      })

      infos.forEach((info) => toast.error(info))
    }
  }

  useEffect(() => {
    reset()
  }, [isOpen, reset])

  return (
    <Drawer
      title="Criar Novo Pedido"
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
        <p className="flex self-start">Dados do Cliente</p>
        <div className="flex w-full flex-row justify-between">
          <Input
            isRequired
            name="client_name"
            label="Nome do Cliente"
            value={values.client_name}
            onChange={onChange('client_name')}
            className="mr-5"
          />

          <Input
            isRequired
            name="contact_phone"
            label="Telefone"
            value={values.contact_phone}
            onChange={onChange('contact_phone')}
            className="mr-5"
          />
        </div>

        <p className="mt-4 flex self-start">Endereço de Entrega</p>
        <Input
          isRequired
          name="delivery_address"
          label="Endereço"
          value={values.delivery_address}
          onChange={onChange('delivery_address')}
          className="mb-4"
        />

        <div className="flex w-full flex-row justify-between">
          <Input
            isRequired
            name="delivery_number"
            label="Número"
            value={values.delivery_number}
            onChange={onChange('delivery_number')}
            className="mr-5"
          />

          <Input
            isRequired
            name="delivery_neighborhood"
            label="Bairro"
            value={values.delivery_neighborhood}
            onChange={onChange('delivery_neighborhood')}
          />
        </div>

        <div className="mt-4 flex w-full flex-row justify-between">
          <Input
            isRequired
            name="delivery_city"
            label="Cidade"
            value={values.delivery_city}
            onChange={onChange('delivery_city')}
            className="mr-5"
          />

          <Input
            isRequired
            name="delivery_state"
            label="Estado"
            value={values.delivery_state}
            onChange={onChange('delivery_state')}
          />
        </div>

        <p className="mt-4 flex self-start">Valores do Pedido</p>
        <div className="flex w-full flex-row justify-between">
          <Input
            isRequired
            name="subtotal"
            label="Subtotal"
            value={String(values.subtotal)}
            onChange={onChange('subtotal')}
            className="mr-5"
          />

          <Input
            name="discount"
            label="Desconto"
            value={String(values.discount)}
            onChange={onChange('discount')}
            className="mr-5"
          />

          <Input
            isRequired
            name="total"
            label="Total"
            value={String(values.total)}
            onChange={onChange('total')}
          />
        </div>
      </Form>
    </Drawer>
  )
}
