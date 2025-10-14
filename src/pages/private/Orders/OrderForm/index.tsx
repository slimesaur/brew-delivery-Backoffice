import { useEffect, useMemo, useState, useCallback } from 'react'
import { toast } from 'react-toastify'
import {
  Form,
  useDisclosure,
  Button,
  Divider,
  Select as HeroSelect,
  SelectItem
} from '@heroui/react'
import { useNavigate } from 'react-router-dom'

import { Drawer, Input, Checkbox } from 'components'
import { useForm, useDebounce } from 'hooks'
import { Account, Company } from 'dtos'
import { Amount } from 'utils'
import { useData } from 'context/data'

import {
  CreateOrder,
  QuoteOrder,
  createOrderSchema,
  CreateOrderSchema,
  GetCompanies,
  GetAccounts
} from 'services/api'

import { CustomerSearchModal } from './CustomerSearchModal'
import { ProductLinesList } from './ProductLinesList'
import { AddressForm } from './AddressForm'

interface Props {
  isOpen: boolean
  onClose: () => void
  onOpenChange: () => void
}

interface OrderLine {
  product_id: string
  name: string
  sku: string
  quantity: number
  unit_price: number
  subtotal: number
}

type CreateOrderPaymentMethod = 'CREDIT_CARD' | 'PIX' | 'ON_DELIVERY'

export function OrderForm({ isOpen, onClose, onOpenChange }: Props) {
  const {
    company,
    orders: { updateItem }
  } = useData()

  const navigate = useNavigate()

  const {
    isOpen: isCustomerModalOpen,
    onOpen: onCustomerModalOpen,
    onClose: onCustomerModalClose,
    onOpenChange: onCustomerModalOpenChange
  } = useDisclosure()

  const { errors, handleSubmit, onChange, values, reset, setValue } = useForm({
    schema: createOrderSchema,
    initialValues: {
      company_id: '',
      provider: 'BACKOFFICE',
      latitude: 0,
      longitude: 0,
      delivery_address: '',
      delivery_number: '',
      delivery_neighborhood: '',
      delivery_city: '',
      delivery_state: '',
      delivery_country: 'Brasil',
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
      use_custom_delivery_fee: false,
      lines: [],
      coupons: [],
      payments: []
    }
  })

  const [selectedCustomer, setSelectedCustomer] = useState<Account | null>(null)
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null)
  const [companies, setCompanies] = useState<Company[]>([])

  const [phoneSearch, setPhoneSearch] = useState('')
  const [searchingPhone, setSearchingPhone] = useState(false)
  const [phoneResults, setPhoneResults] = useState<Account[]>([])

  const [paymentMethod, setPaymentMethod] = useState<
    CreateOrderPaymentMethod | ''
  >('')
  const [isQuoting, setIsQuoting] = useState(false)
  const [useCustomDeliveryFee, setUseCustomDeliveryFee] = useState(false)

  const debouncedPhone = useDebounce(phoneSearch, 500)

  // Debounce para cotação automática
  const debouncedQuoteData = useDebounce(
    JSON.stringify({
      latitude: values.latitude,
      longitude: values.longitude,
      lines: values.lines,
      company_id: values.company_id
    }),
    500
  )

  const handleSelectCustomer = useCallback(
    (customer: Account) => {
      setSelectedCustomer(customer)
      setValue('client_id', customer.id)
      setValue('client_name', customer.name)
      setValue('contact_phone', customer.phone)
      setValue('recipient_name', customer.name)
      setValue('recipient_phone', customer.phone)
      setValue('recipient_document', customer.document)
      onCustomerModalClose()
    },
    [setValue, onCustomerModalClose]
  )

  const searchByPhone = useCallback(
    async (phone: string) => {
      setSearchingPhone(true)
      try {
        const service = new GetAccounts({
          filter: { phone, role: 'customer' },
          limit: 10
        })

        const result = await service.execute()

        if (result.isRight()) {
          const customers = result.value.data
          setPhoneResults(customers)

          // Se encontrou exatamente 1, seleciona automaticamente
          if (customers.length === 1) {
            handleSelectCustomer(customers[0])
          }
          // Se encontrou mais de 1, abre modal
          else if (customers.length > 1) {
            onCustomerModalOpen()
          }
        }
      } finally {
        setSearchingPhone(false)
      }
    },
    [onCustomerModalOpen, handleSelectCustomer]
  )

  const loadCompanies = useCallback(async (search?: string) => {
    const service = new GetCompanies({
      filter: { name: search },
      limit: 50
    })

    const result = await service.execute()

    if (result.isRight()) {
      setCompanies(result.value.data)
    }
  }, [])

  useEffect(() => {
    if (isOpen) {
      loadCompanies()
    }
  }, [isOpen, loadCompanies])

  useEffect(() => {
    if (company && isOpen) {
      setSelectedCompany(company)
      setValue('company_id', company.id)
    }
  }, [company, isOpen, setValue])

  useEffect(() => {
    if (!debouncedPhone || debouncedPhone.length < 8) {
      setPhoneResults([])

      return
    }

    searchByPhone(debouncedPhone)
  }, [debouncedPhone, searchByPhone])

  const quoteOrder = useCallback(async () => {
    if (
      !values.company_id ||
      !values.latitude ||
      !values.longitude ||
      values.lines.length === 0
    ) {
      return
    }

    setIsQuoting(true)
    try {
      const service = new QuoteOrder({
        company_id: values.company_id,
        provider: (values.provider || 'BACKOFFICE') as
          | 'APP'
          | 'BACKOFFICE'
          | 'IFOOD'
          | 'UBER_EATS'
          | 'RAPPI'
          | 'DELIVERY_CENTER'
          | 'OTHER',
        latitude: values.latitude,
        longitude: values.longitude,
        delivery_address: values.delivery_address,
        delivery_number: values.delivery_number,
        delivery_neighborhood: values.delivery_neighborhood,
        delivery_city: values.delivery_city,
        delivery_state: values.delivery_state,
        delivery_country: values.delivery_country,
        delivery_postal_code: values.delivery_postal_code,
        client_id: values.client_id || 'temp',
        client_name: values.client_name || 'temp',
        contact_phone: values.contact_phone || 'temp',
        recipient_name: values.recipient_name || 'temp',
        recipient_phone: values.recipient_phone || 'temp',
        recipient_document: values.recipient_document || 'temp',
        delivery_fee: values.delivery_fee,
        discount: values.discount,
        subtotal: values.subtotal,
        total: values.total,
        use_custom_delivery_fee: useCustomDeliveryFee,
        lines: values.lines,
        coupons: values.coupons || [],
        payments: []
      })

      const result = await service.execute()

      if (result.isRight()) {
        const quote = result.value

        setValue('delivery_fee', quote.delivery_fee, true)
        setValue('discount', quote.discount || 0, true)
        setValue('subtotal', quote.subtotal, true)
        setValue('total', quote.total, true)

        toast.success(
          `Frete calculado: ${
            new Amount({ amount: quote.delivery_fee }).formatted
          }`,
          {
            autoClose: 2000
          }
        )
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
    } catch (error) {
      console.error('Error quoting order:', error)
    } finally {
      setIsQuoting(false)
    }
  }, [values, setValue, useCustomDeliveryFee])

  // Auto-quote quando latitude/longitude/lines mudarem
  useEffect(() => {
    if (debouncedQuoteData && isOpen) {
      quoteOrder()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQuoteData, isOpen])

  const handleLinesChange = (lines: OrderLine[]) => {
    const formattedLines = lines.map((line) => ({
      product_id: line.product_id,
      name: line.name,
      sku: line.sku,
      quantity: line.quantity,
      unit_price: new Amount({ amount: line.unit_price }).float,
      subtotal: new Amount({ amount: line.subtotal }).float
    }))

    setValue('lines', formattedLines as any)

    const subtotal = lines.reduce((acc, line) => acc + line.subtotal, 0)
    setValue('subtotal', new Amount({ amount: subtotal }).float, true)

    const total = subtotal + (values.delivery_fee || 0) - (values.discount || 0)
    setValue('total', new Amount({ amount: total }).float, true)
  }

  const calculatedTotal = useMemo(() => {
    const subtotal = new Amount({
      amount: values.subtotal || 0,
      isInteger: true
    })
    const deliveryFee = new Amount({ amount: values.delivery_fee || 0 })
    const discount = new Amount({ amount: values.discount || 0 })

    return subtotal.add(deliveryFee).sub(discount).float
  }, [values.subtotal, values.delivery_fee, values.discount])

  useEffect(() => {
    const total = calculatedTotal
    setValue('total', new Amount({ amount: total }).float, true)
  }, [calculatedTotal, setValue])

  const onSubmit = async (data: CreateOrderSchema) => {
    if (!selectedCompany) {
      toast.error('Selecione uma loja para o pedido')

      return
    }

    if (!selectedCustomer) {
      toast.error('Selecione um cliente')

      return
    }

    if (data.lines.length === 0) {
      toast.error('Adicione pelo menos um produto')

      return
    }

    if (!paymentMethod) {
      toast.error('Selecione uma forma de pagamento')

      return
    }

    const payments = [
      {
        method: paymentMethod,
        amount: new Amount({ amount: calculatedTotal }).float,
        metadata: {}
      }
    ]

    const id = toast.loading('Criando pedido...')

    const service = new CreateOrder({
      ...data,
      use_custom_delivery_fee: useCustomDeliveryFee,
      payments
    })

    const result = await service.execute()

    toast.dismiss(id)

    if (result.isRight()) {
      toast.success('Pedido criado com sucesso!')
      reset()
      onClose()
      setSelectedCustomer(null)
      setPaymentMethod('')
      updateItem(result.value)
      navigate(`/?order=${result.value.id}`)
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
    if (!isOpen) {
      reset()
      setSelectedCustomer(null)
      setSelectedCompany(null)
      setPhoneSearch('')
      setPhoneResults([])
      setPaymentMethod('')
      setUseCustomDeliveryFee(false)
    }
  }, [isOpen, reset])

  return (
    <>
      <Drawer
        title="Criar Novo Pedido"
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        onClose={onClose}
        onSubmit={handleSubmit(onSubmit)}
      >
        <Form
          className="size-full"
          validationBehavior="native"
          validationErrors={errors}
          onSubmit={handleSubmit(onSubmit)}
        >
          <div className="flex w-full flex-col gap-6">
            {/* Seção Loja */}
            <div>
              <p className="mb-3 flex self-start font-semibold">Loja</p>
              {selectedCompany ? (
                <div className="flex items-center justify-between rounded-lg border bg-default-50 p-4">
                  <div>
                    <p className="font-semibold">{selectedCompany.name}</p>
                    <p className="text-small text-default-500">
                      {selectedCompany.cnpj}
                    </p>
                    <p className="text-small text-default-400">
                      {selectedCompany.address},{' '}
                      {selectedCompany.address_number}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="flat"
                    onPress={() => setSelectedCompany(null)}
                  >
                    Alterar
                  </Button>
                </div>
              ) : (
                <HeroSelect
                  label="Selecione a loja"
                  placeholder="Digite o nome da loja"
                  selectedKeys={[]}
                  onSelectionChange={(keys) => {
                    const key = Array.from(keys)[0] as string
                    const selected = companies.find((c) => c.id === key)

                    if (selected) {
                      setSelectedCompany(selected)
                      setValue('company_id', selected.id)
                    }
                  }}
                >
                  {companies.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name} - {c.cnpj}
                    </SelectItem>
                  ))}
                </HeroSelect>
              )}
            </div>

            <Divider />

            {/* Seção Cliente */}
            <div>
              <p className="mb-3 flex self-start font-semibold">Cliente</p>
              {!selectedCustomer ? (
                <div className="flex flex-col gap-3">
                  <div className="flex gap-2">
                    <Input
                      className="flex-1"
                      label="Telefone do Cliente"
                      placeholder="Digite o telefone"
                      value={phoneSearch}
                      onChange={(e) => setPhoneSearch(e.target.value)}
                      description="Digite o telefone para buscar o cliente"
                      endContent={
                        searchingPhone && (
                          <div className="pointer-events-none flex items-center">
                            <span className="text-small text-default-400">
                              Buscando...
                            </span>
                          </div>
                        )
                      }
                    />
                    <Button
                      variant="flat"
                      onPress={onCustomerModalOpen}
                      className="mt-1"
                    >
                      Busca Avançada
                    </Button>
                  </div>

                  {phoneSearch &&
                    !searchingPhone &&
                    phoneResults.length === 0 &&
                    debouncedPhone.length >= 8 && (
                      <p className="text-small text-default-500">
                        Nenhum cliente encontrado com este telefone
                      </p>
                    )}
                </div>
              ) : (
                <div className="flex items-center justify-between rounded-lg border bg-default-50 p-4">
                  <div>
                    <p className="text-lg font-semibold">
                      {selectedCustomer.name}
                    </p>
                    <p className="text-small text-default-500">
                      Telefone: {selectedCustomer.phone}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="flat"
                    onPress={() => {
                      setSelectedCustomer(null)
                      setPhoneSearch('')
                      setPhoneResults([])
                    }}
                  >
                    Alterar
                  </Button>
                </div>
              )}
            </div>

            <Divider />

            {/* Seção Produtos */}
            <div>
              <p className="mb-3 flex self-start font-semibold">Produtos</p>
              <ProductLinesList
                companyId={selectedCompany?.id}
                lines={values.lines.map((l: any) => ({
                  product_id: l.product_id,
                  name: l.name || '',
                  sku: l.sku || '',
                  quantity: l.quantity,
                  unit_price: new Amount({
                    amount: l.unit_price,
                    isInteger: true
                  }).float,
                  subtotal: new Amount({ amount: l.subtotal, isInteger: true })
                    .float
                }))}
                onChange={handleLinesChange}
              />
            </div>

            <Divider />

            {/* Seção Endereço de Entrega */}
            <div>
              <p className="mb-3 flex self-start font-semibold">
                Endereço de Entrega
              </p>
              <AddressForm
                values={{
                  delivery_address: values.delivery_address,
                  delivery_number: values.delivery_number,
                  delivery_neighborhood: values.delivery_neighborhood,
                  delivery_city: values.delivery_city,
                  delivery_state: values.delivery_state,
                  delivery_postal_code: values.delivery_postal_code,
                  latitude: values.latitude,
                  longitude: values.longitude
                }}
                onChange={onChange}
                setValue={setValue}
                errors={errors}
                onCoordinatesChange={(lat, lng) => {
                  setValue('latitude', lat, true)
                  setValue('longitude', lng, true)
                }}
              />
            </div>

            <Divider />

            {/* Seção Valores */}
            <div>
              <div className="mb-3 flex items-center gap-2">
                <p className="flex self-start font-semibold">Valores</p>
                {isQuoting && (
                  <span className="text-small text-default-400">
                    Calculando frete...
                  </span>
                )}
              </div>
              <div className="flex flex-col gap-3">
                <div className="flex w-full flex-row gap-3">
                  <div className="flex flex-1 flex-col gap-2">
                    <Input
                      type="number"
                      name="delivery_fee"
                      label="Taxa de Entrega"
                      value={String(values.delivery_fee || 0)}
                      onChange={onChange('delivery_fee')}
                      startContent={<span className="text-small">R$</span>}
                      isDisabled={isQuoting}
                    />
                    <Checkbox
                      isSelected={useCustomDeliveryFee}
                      onValueChange={(checked) => {
                        setUseCustomDeliveryFee(checked)
                        setValue('use_custom_delivery_fee', checked)
                      }}
                    >
                      Editar frete manualmente
                    </Checkbox>
                  </div>

                  <Input
                    type="number"
                    name="discount"
                    label="Desconto"
                    value={String(values.discount || 0)}
                    onChange={onChange('discount')}
                    startContent={<span className="text-small">R$</span>}
                    className="flex-1"
                  />
                </div>

                <div className="flex items-center justify-between rounded-lg border bg-default-50 p-4">
                  <span className="font-semibold">Total</span>
                  <span className="text-xl font-bold">
                    {new Amount({ amount: calculatedTotal }).formatted}
                  </span>
                </div>
              </div>
            </div>

            <Divider />

            {/* Seção Pagamento */}
            <div>
              <p className="mb-3 flex self-start font-semibold">
                Forma de Pagamento
              </p>
              <HeroSelect
                isRequired
                label="Método de Pagamento"
                placeholder="Selecione o método"
                selectedKeys={paymentMethod ? [paymentMethod] : []}
                onSelectionChange={(keys) => {
                  const selected = Array.from(
                    keys
                  )[0] as CreateOrderPaymentMethod
                  setPaymentMethod(selected)
                }}
              >
                <SelectItem key="CREDIT_CARD" value="CREDIT_CARD">
                  Cartão de Crédito
                </SelectItem>
                <SelectItem key="PIX" value="PIX">
                  PIX
                </SelectItem>
                <SelectItem key="ON_DELIVERY" value="ON_DELIVERY">
                  Pagar na Entrega
                </SelectItem>
              </HeroSelect>
            </div>
          </div>
        </Form>
      </Drawer>

      <CustomerSearchModal
        isOpen={isCustomerModalOpen}
        onClose={onCustomerModalClose}
        onOpenChange={onCustomerModalOpenChange}
        onSelectCustomer={handleSelectCustomer}
        initialResults={phoneResults}
        initialSearchTerm={phoneSearch}
      />
    </>
  )
}
