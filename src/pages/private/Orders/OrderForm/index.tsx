import { useEffect, useState, useCallback, useMemo } from 'react'
import { toast } from 'react-toastify'
import { Form, useDisclosure, Button } from '@heroui/react'
import { useNavigate } from 'react-router-dom'

import { Drawer, CustomerSearchModal } from 'components'
import { useForm, useDebounce } from 'hooks'
import { Account, Company, DeliveryType } from 'dtos'
import { Amount } from 'utils'
import { useData } from 'context/data'

import {
  CreateOrder,
  QuoteOrder,
  createOrderSchema,
  CreateOrderSchema,
  GetCompanies,
  GetAccounts,
  ToggleProductProduct
} from 'services/api'
import { AppError } from 'errors'

import { useOrderWizard } from './useOrderWizard'
import { StepProgressBar } from './StepProgressBar'
import { WizardFooter } from './WizardFooter'
import { StepSection } from './StepSection'
import {
  StoreStep,
  OrderTypeStep,
  DeliveryStep,
  ProductsStep,
  SummaryStep
} from './steps'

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

interface OrderErrorDetails {
  code: 'PRODUCT_NOT_FOUND' | 'PRODUCT_DEACTIVATED' | 'OUT_OF_DELIVERY_RANGE'
  lineId?: string
  productId?: string
  productName?: string
  latitude?: number
  longitude?: number
}

const handleOrderError = async (error: AppError): Promise<boolean> => {
  const details = error.metadata as OrderErrorDetails | undefined

  if (!details?.code) {
    return false
  }

  switch (details.code) {
    case 'PRODUCT_DEACTIVATED':
      toast.error(
        `O produto "${details.productName}" está desativado para esta loja.`,
        {
          autoClose: false,
          closeOnClick: false
        }
      )

      toast(
        ({ closeToast }) => (
          <div className="flex flex-col gap-2">
            <span>Deseja ativar o produto?</span>
            <Button
              size="sm"
              color="primary"
              onPress={async () => {
                const loadingId = toast.loading('Ativando produto...')

                const service = new ToggleProductProduct({
                  product_product_id: details.productId!
                })

                const result = await service.execute()

                toast.dismiss(loadingId)

                if (result.isRight()) {
                  toast.success(
                    'Produto ativado! Tente criar o pedido novamente.'
                  )
                  closeToast?.()
                } else {
                  toast.error('Erro ao ativar produto')
                }
              }}
            >
              Ativar Produto
            </Button>
          </div>
        ),
        { autoClose: false, type: 'info' }
      )

      return true

    case 'PRODUCT_NOT_FOUND':
      toast.error(
        `O produto "${details.productName}" não foi encontrado. Pode ter sido removido do catálogo.`
      )

      return true

    case 'OUT_OF_DELIVERY_RANGE':
      toast.error(
        'O endereço informado está fora da área de entrega desta loja.'
      )

      return true

    default:
      return false
  }
}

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
      delivery_type: 'DELIVERY',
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
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [useCustomDeliveryFee, setUseCustomDeliveryFee] = useState(false)
  const [deliveryType, setDeliveryType] = useState<DeliveryType>('DELIVERY')
  const [isManualCustomer, setIsManualCustomer] = useState(false)

  // Wizard hook
  const wizardContext = useMemo(
    () => ({
      selectedCompany,
      hasCompanyContext: !!company,
      deliveryType,
      linesCount: values.lines.length,
      hasCoordinates: !!(values.latitude && values.longitude),
      paymentMethod
    }),
    [
      selectedCompany,
      company,
      deliveryType,
      values.lines.length,
      values.latitude,
      values.longitude,
      paymentMethod
    ]
  )

  const { visibleSteps, completedSteps, isStepAccessible, isStepComplete } =
    useOrderWizard(wizardContext)

  const debouncedPhone = useDebounce(phoneSearch, 500)

  const debouncedQuoteData = useDebounce(
    JSON.stringify({
      latitude: values.latitude,
      longitude: values.longitude,
      lines: values.lines,
      coupons: values.coupons,
      company_id: values.company_id
    }),
    500
  )

  // Scroll to step when clicking on progress bar
  const handleStepClick = useCallback((stepId: string) => {
    const element = document.getElementById(stepId)

    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [])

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
          filter: { search: phone, role: 'customer' },
          limit: 10
        })

        const result = await service.execute()

        if (result.isRight()) {
          const customers = result.value.data
          setPhoneResults(customers)

          if (customers.length === 1) {
            handleSelectCustomer(customers[0])
          } else if (customers.length > 1) {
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
    if (deliveryType === 'DELIVERY') {
      if (
        !values.company_id ||
        !values.latitude ||
        !values.longitude ||
        values.lines.length === 0
      ) {
        return
      }
    } else {
      if (!values.company_id || values.lines.length === 0) {
        return
      }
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
        delivery_type: deliveryType,
        latitude: values.latitude,
        longitude: values.longitude,
        delivery_address: values.delivery_address,
        delivery_number: values.delivery_number,
        delivery_neighborhood: values.delivery_neighborhood,
        delivery_city: values.delivery_city,
        delivery_state: values.delivery_state,
        delivery_country: values.delivery_country,
        delivery_postal_code: values.delivery_postal_code,
        client_id: values.client_id,
        client_name: values.client_name || 'Consuimidor não identificado',
        recipient_name: values.recipient_name || 'Consuimidor não identificado',
        recipient_phone: values.recipient_phone,
        recipient_document: values.recipient_document,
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

        const quotedLines = quote.lines.map((line) => ({
          product_id: line.product_id,
          name: line.name || '',
          sku: line.sku || '',
          quantity: line.quantity,
          unit_price: new Amount({ amount: line.unit_price }).float,
          subtotal: new Amount({ amount: line.subtotal }).float
        }))
        setValue('lines', quotedLines as any, true)
      } else if (result.isLeft()) {
        const handled = await handleOrderError(result.value)

        if (!handled) {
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
    } catch (error) {
      console.error('Error quoting order:', error)
    } finally {
      setIsQuoting(false)
    }
  }, [values, setValue, useCustomDeliveryFee, deliveryType])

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
  }

  const handleCouponsChange = (
    coupons: Array<{
      coupon_id: string
      code: string
      name: string
      type: string
      total?: number
    }>
  ) => {
    setValue('coupons', coupons as any)
  }

  const onSubmit = async (data: CreateOrderSchema) => {
    if (!selectedCompany) {
      toast.error('Selecione uma loja para o pedido')

      return
    }

    if (deliveryType === 'DELIVERY' && !selectedCustomer && !isManualCustomer) {
      toast.error('Selecione um cliente ou use "Consumidor Final"')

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
        amount: new Amount({ amount: values.total }).float,
        metadata: {}
      }
    ]

    setIsSubmitting(true)
    const id = toast.loading('Criando pedido...')

    const service = new CreateOrder({
      ...data,
      use_custom_delivery_fee: useCustomDeliveryFee,
      payments
    })

    const result = await service.execute()

    toast.dismiss(id)
    setIsSubmitting(false)

    if (result.isRight()) {
      toast.success('Pedido criado com sucesso!')
      reset()
      onClose()
      setSelectedCustomer(null)
      setPaymentMethod('')
      updateItem(result.value)
      navigate(`/?order=${result.value.id}`)
    } else if (result.isLeft()) {
      const handled = await handleOrderError(result.value)

      if (!handled) {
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
      setDeliveryType('DELIVERY')
      setIsManualCustomer(false)
    }
  }, [isOpen, reset])

  // Handle delivery type change
  const handleDeliveryTypeChange = (newType: DeliveryType) => {
    setDeliveryType(newType)
    setValue('delivery_type', newType)

    if (newType !== 'DELIVERY' && deliveryType === 'DELIVERY') {
      setValue('delivery_address', '')
      setValue('delivery_number', '')
      setValue('delivery_neighborhood', '')
      setValue('delivery_city', '')
      setValue('delivery_state', '')
      setValue('delivery_postal_code', '')
      setValue('latitude', 0)
      setValue('longitude', 0)
    }
  }

  // Check if all steps are complete for submit
  const canSubmit = useMemo(() => {
    return visibleSteps.every((step) => isStepComplete(step.id))
  }, [visibleSteps, isStepComplete])

  // Get step number for visible steps
  const getStepNumber = (stepId: string) => {
    const index = visibleSteps.findIndex((s) => s.id === stepId)

    return index + 1
  }

  return (
    <>
      <Drawer
        title="Criar Novo Pedido"
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        onClose={onClose}
        footer={
          <WizardFooter
            total={values.total}
            itemCount={values.lines.length}
            canSubmit={canSubmit}
            isSubmitting={isSubmitting}
            onSubmit={handleSubmit(onSubmit)}
            deliveryType={deliveryType}
            selectedCustomer={selectedCustomer}
            phoneSearch={phoneSearch}
            searchingPhone={searchingPhone}
            onPhoneSearchChange={setPhoneSearch}
            onClearCustomer={() => {
              if (isManualCustomer) {
                setIsManualCustomer(false)
                setValue('client_name', '')
                setValue('client_id', '')
                setValue('contact_phone', '')
                setValue('recipient_name', '')
                setValue('recipient_phone', '')
                setValue('recipient_document', '')
              } else {
                setSelectedCustomer(null)
                setPhoneSearch('')
                setPhoneResults([])
              }
            }}
            onOpenCustomerModal={onCustomerModalOpen}
            onUseManualCustomer={() => {
              setIsManualCustomer(true)
              setValue('client_name', 'Consumidor Final')
              setValue('client_id', '')
              setValue('contact_phone', '00000000000')
              setValue('recipient_name', 'Consumidor Final')
              setValue('recipient_phone', '00000000000')
            }}
            isManualCustomer={isManualCustomer}
            recipientDocument={values.recipient_document}
            onRecipientDocumentChange={(value) =>
              setValue('recipient_document', value)
            }
          />
        }
      >
        <Form
          className="flex size-full flex-col items-center"
          validationBehavior="native"
          validationErrors={errors}
        >
          {/* Step Progress Bar - Fixed */}
          <div className="sticky top-0 z-20 -mx-4 border-b bg-content1">
            <StepProgressBar
              steps={visibleSteps}
              currentStepId={
                visibleSteps.find((s) => !completedSteps.has(s.id))?.id ||
                visibleSteps[visibleSteps.length - 1]?.id
              }
              completedSteps={completedSteps}
              isStepAccessible={isStepAccessible}
              onStepClick={handleStepClick}
            />
          </div>

          {/* All Steps in Vertical Scroll */}
          <div className="flex w-full flex-1 flex-col gap-4 py-4">
            {/* Step 1: Store Selection */}
            {visibleSteps.some((s) => s.id === 'store') && (
              <StepSection
                stepId="store"
                title="Seleção de Loja"
                stepNumber={getStepNumber('store')}
                isComplete={isStepComplete('store')}
                isAccessible={isStepAccessible('store')}
              >
                <StoreStep
                  selectedCompany={selectedCompany}
                  companies={companies}
                  onSelectCompany={(comp) => {
                    setSelectedCompany(comp)
                    setValue('company_id', comp.id)
                  }}
                  onClearCompany={() => setSelectedCompany(null)}
                />
              </StepSection>
            )}

            {/* Step 2: Order Type */}
            {visibleSteps.some((s) => s.id === 'type') && (
              <StepSection
                stepId="type"
                title="Tipo de Pedido"
                stepNumber={getStepNumber('type')}
                isComplete={isStepComplete('type')}
                isAccessible={isStepAccessible('type')}
              >
                <OrderTypeStep
                  deliveryType={deliveryType}
                  onDeliveryTypeChange={handleDeliveryTypeChange}
                />
              </StepSection>
            )}

            {/* Step 3: Delivery Data (only for DELIVERY) */}
            {visibleSteps.some((s) => s.id === 'delivery') && (
              <StepSection
                stepId="delivery"
                title="Endereço de Entrega"
                stepNumber={getStepNumber('delivery')}
                isComplete={isStepComplete('delivery')}
                isAccessible={isStepAccessible('delivery')}
              >
                <DeliveryStep
                  addressValues={{
                    delivery_address: values.delivery_address,
                    delivery_number: values.delivery_number,
                    delivery_neighborhood: values.delivery_neighborhood,
                    delivery_city: values.delivery_city,
                    delivery_state: values.delivery_state,
                    delivery_postal_code: values.delivery_postal_code,
                    latitude: values.latitude,
                    longitude: values.longitude
                  }}
                  addressErrors={errors}
                  onAddressChange={onChange}
                  onAddressSetValue={setValue}
                  onCoordinatesChange={(lat, lng) => {
                    setValue('latitude', lat, true)
                    setValue('longitude', lng, true)
                  }}
                />
              </StepSection>
            )}

            {/* Step 4: Products */}
            {visibleSteps.some((s) => s.id === 'products') && (
              <StepSection
                stepId="products"
                title="Produtos"
                stepNumber={getStepNumber('products')}
                isComplete={isStepComplete('products')}
                isAccessible={isStepAccessible('products')}
              >
                <ProductsStep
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
                    subtotal: new Amount({
                      amount: l.subtotal,
                      isInteger: true
                    }).float
                  }))}
                  onChange={handleLinesChange}
                  isQuoting={isQuoting}
                />
              </StepSection>
            )}

            {/* Step 5: Summary (Coupons + Totals + Payment) */}
            {visibleSteps.some((s) => s.id === 'summary') && (
              <StepSection
                stepId="summary"
                title="Resumo e Pagamento"
                stepNumber={getStepNumber('summary')}
                isComplete={isStepComplete('summary')}
                isAccessible={isStepAccessible('summary')}
              >
                <SummaryStep
                  companyId={selectedCompany?.id}
                  coupons={values.coupons.map((c: any) => ({
                    coupon_id: c.coupon_id,
                    code: c.code || '',
                    name: c.name || '',
                    type: c.type,
                    total: c.total
                  }))}
                  onCouponsChange={handleCouponsChange}
                  deliveryType={deliveryType}
                  deliveryFee={values.delivery_fee}
                  discount={values.discount}
                  subtotal={values.subtotal}
                  total={values.total}
                  useCustomDeliveryFee={useCustomDeliveryFee}
                  isQuoting={isQuoting}
                  onDeliveryFeeChange={onChange('delivery_fee')}
                  onDiscountChange={onChange('discount')}
                  onCustomDeliveryFeeChange={(checked) => {
                    setUseCustomDeliveryFee(checked)
                    setValue('use_custom_delivery_fee', checked)
                  }}
                  paymentMethod={paymentMethod}
                  onPaymentMethodChange={setPaymentMethod}
                />
              </StepSection>
            )}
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
