import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { Autocomplete, AutocompleteItem, Form, Textarea } from '@heroui/react'
import { useInfiniteScroll } from '@heroui/use-infinite-scroll'

import { Coupon, CouponTypeText } from 'dtos'

import { Checkbox, Drawer, Input, Select } from 'components'

import {
  useDebounce,
  useEffectIgnoreFirst,
  useForm,
  useServiceList
} from 'hooks'

import { generateCouponDescription } from 'utils'

import { z } from 'zod'

import {
  CreateCoupon,
  UpdateCoupon,
  GetCompanies,
  CreateCouponSchema
} from 'services/api'

import { UsersList } from './UsersList'
import { CategoriesList } from './CategoriesList'
import { ProductsList } from './ProductsList'

// Schemas simplificados para o formulário (sem refine para compatibilidade com useForm)
const createCouponFormSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
  code: z.string().min(1, 'Código é obrigatório'),
  description: z.string(), // Gerada automaticamente
  type: z.enum([
    'FIXED',
    'PERCENTAGE',
    'FREE_SHIPPING',
    'PERCENT_SHIPPING',
    'FIXED_SHIPPING'
  ]),
  fixed_value: z.coerce.number().optional(),
  percentage_value: z.coerce.number().optional(),
  max_discount: z.coerce.number().optional(),
  minimum_order_value: z.coerce.number().optional(),
  minimum_orders: z.coerce.number().optional(),
  is_single_use: z.coerce.boolean().optional(),
  limit_of_uses: z.coerce.number().optional(),
  expires_at: z.string(),
  company_id: z.string().optional().nullable(),
  users: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        phone: z.string().optional()
      })
    )
    .optional(),
  categories: z
    .array(z.object({ id: z.string(), name: z.string() }))
    .optional(),
  products: z.array(z.object({ id: z.string(), name: z.string() })).optional()
})

const updateCouponFormSchema = z.object({
  id: z.string(),
  name: z.string().optional(),
  code: z.string().optional(),
  description: z.string().optional(),
  type: z
    .enum([
      'FIXED',
      'PERCENTAGE',
      'FREE_SHIPPING',
      'PERCENT_SHIPPING',
      'FIXED_SHIPPING'
    ])
    .optional(),
  fixed_value: z.coerce.number().optional(),
  percentage_value: z.coerce.number().optional(),
  max_discount: z.coerce.number().optional(),
  minimum_order_value: z.coerce.number().optional(),
  minimum_orders: z.coerce.number().optional(),
  is_single_use: z.coerce.boolean().optional(),
  limit_of_uses: z.coerce.number().optional(),
  expires_at: z.string(),
  company_id: z.string().optional().nullable(),
  users: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        phone: z.string().optional()
      })
    )
    .optional(),
  categories: z
    .array(z.object({ id: z.string(), name: z.string() }))
    .optional(),
  products: z.array(z.object({ id: z.string(), name: z.string() })).optional()
})

type CreateCouponFormData = z.infer<typeof createCouponFormSchema>

type UpdateCouponFormData = z.infer<typeof updateCouponFormSchema>

interface Props {
  coupon?: Coupon
  onClose: (coupon?: Coupon) => void
  isOpen: boolean
  onOpenChange: () => void
  hasNext?: boolean
  hasPrevious?: boolean
  onNext?: () => void
  onPrevious?: () => void
}

export function CouponForm({
  coupon,
  isOpen,
  onClose,
  onOpenChange,
  hasNext,
  hasPrevious,
  onNext,
  onPrevious
}: Props) {
  const [companyText, setCompanyText] = useState('')

  const {
    data: companies,
    hasMore: hasMoreCompanies,
    loading: loadingCompanies,
    onLoadMore: onLoadMoreCompanies,
    updateParams: updateCompaniesParams
  } = useServiceList({
    klass: GetCompanies,
    params: { filter: { id: coupon?.company_id } }
  })

  const [, scrollerRefCompany] = useInfiniteScroll({
    hasMore: hasMoreCompanies,
    isEnabled: isOpen,
    shouldUseLoader: true,
    onLoadMore: onLoadMoreCompanies
  })

  const companyTextDebounce = useDebounce(companyText, 1000)

  const { errors, handleSubmit, onChange, setValue, values, reset } = useForm({
    schema: coupon ? updateCouponFormSchema : createCouponFormSchema,
    initialValues: {
      ...(coupon || {})
    }
  })

  useEffect(() => {
    reset(coupon || {})
  }, [coupon, reset])

  useEffectIgnoreFirst(() => {
    updateCompaniesParams((prev) => ({
      ...prev,
      filter: { cnpj: companyTextDebounce, name: companyTextDebounce }
    }))
  }, [companyTextDebounce, updateCompaniesParams])

  // Gera descrição automaticamente quando campos relevantes mudarem
  useEffect(() => {
    if (values?.type) {
      const description = generateCouponDescription({
        type: values.type,
        fixed_value: values.fixed_value,
        percentage_value: values.percentage_value,
        minimum_order_value: values.minimum_order_value,
        max_discount: values.max_discount
      })

      setValue('description', description)
    }
  }, [
    values?.type,
    values?.fixed_value,
    values?.percentage_value,
    values?.minimum_order_value,
    values?.max_discount,
    setValue
  ])

  const onSubmit = async (
    data: UpdateCouponFormData | CreateCouponFormData
  ) => {
    const id = toast.loading('Salvando cupom...')

    // Transformar objetos { id, name } em arrays de IDs para a API
    const transformedData = {
      ...data,
      user_ids: data.users?.map((u) => u.id),
      category_ids: data.categories?.map((c) => c.id),
      product_ids: data.products?.map((p) => p.id),
      users: undefined,
      categories: undefined,
      products: undefined
    }

    let result

    if (coupon) {
      const service = new UpdateCoupon({
        id: coupon.id,
        ...transformedData
      })

      result = await service.execute()
    } else {
      const service = new CreateCoupon(transformedData as CreateCouponSchema)

      result = await service.execute()
    }

    toast.dismiss(id)

    if (result.isRight()) {
      toast.success('Cupom salvo com sucesso!')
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

  const couponTypes = [
    { key: 'FIXED', label: CouponTypeText.FIXED },
    { key: 'PERCENTAGE', label: CouponTypeText.PERCENTAGE },
    { key: 'FREE_SHIPPING', label: CouponTypeText.FREE_SHIPPING },
    { key: 'PERCENT_SHIPPING', label: CouponTypeText.PERCENT_SHIPPING },
    { key: 'FIXED_SHIPPING', label: CouponTypeText.FIXED_SHIPPING }
  ]

  const showFixedValue =
    values?.type === 'FIXED' || values?.type === 'FIXED_SHIPPING'

  const showPercentageValue =
    values?.type === 'PERCENTAGE' || values?.type === 'PERCENT_SHIPPING'

  return (
    <Drawer
      title={coupon?.name || 'Novo Cupom'}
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
        <p className="flex self-start">Dados Gerais</p>
        <div className="flex w-full flex-row justify-between gap-5">
          <Input
            isRequired
            name="name"
            label="Nome"
            value={values?.name}
            onChange={onChange('name')}
            description="Informe o nome do cupom"
            className="flex-1"
          />

          <Input
            isRequired
            name="code"
            label="Código"
            value={values?.code}
            onChange={onChange('code', (value) => value.toUpperCase())}
            description="Código do cupom (será convertido para maiúsculas)"
            className="flex-1"
          />
        </div>

        <Textarea
          isRequired
          isReadOnly
          name="description"
          label="Descrição (gerada automaticamente)"
          value={values?.description}
          onChange={onChange('description')}
          description="A descrição é gerada automaticamente baseada nas configurações do cupom"
          classNames={{
            input: 'cursor-not-allowed'
          }}
        />

        <div className="flex w-full flex-row justify-between gap-5">
          <Select
            isRequired
            name="type"
            label="Tipo de Cupom"
            selectedKey={values?.type}
            onSelectionChange={(key) => setValue('type', key as string)}
            description="Selecione o tipo do cupom"
            options={couponTypes}
            className="flex-1"
          />

          <Autocomplete
            name="company_id"
            label="Empresa (opcional)"
            scrollRef={scrollerRefCompany}
            items={companies}
            isLoading={loadingCompanies}
            placeholder="Informe o nome ou CNPJ da empresa"
            defaultSelectedKey={values?.company_id}
            onInputChange={setCompanyText}
            aria-label="Pesquisar empresas"
            onSelectionChange={(key) => {
              if (!key) {
                setValue('company_id', '')
              } else {
                setValue('company_id', key as string)
              }
            }}
            description="Deixe vazio para cupom global"
            className="flex-1"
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

        <p className="flex self-start">Valores e Descontos</p>
        <div className="flex w-full flex-row justify-between gap-5">
          {showFixedValue && (
            <Input
              isRequired
              type="number"
              name="fixed_value"
              label="Valor Fixo"
              value={values?.fixed_value?.toString()}
              onChange={onChange('fixed_value')}
              description="Valor fixo do desconto"
              className="flex-1"
            />
          )}

          {showPercentageValue && (
            <Input
              isRequired
              type="number"
              name="percentage_value"
              label="Porcentagem"
              value={values?.percentage_value?.toString()}
              onChange={onChange('percentage_value')}
              description="Porcentagem do desconto (0-100)"
              className="flex-1"
            />
          )}

          <Input
            type="number"
            name="max_discount"
            label="Desconto Máximo"
            value={values?.max_discount?.toString()}
            onChange={onChange('max_discount')}
            description="Valor máximo de desconto (opcional)"
            className="flex-1"
          />
        </div>

        <div className="flex w-full flex-row justify-between gap-5">
          <Input
            type="number"
            name="minimum_order_value"
            label="Valor Mínimo do Pedido"
            value={values?.minimum_order_value?.toString()}
            onChange={onChange('minimum_order_value')}
            description="Valor mínimo para usar o cupom (opcional)"
            className="flex-1"
          />

          <Input
            type="number"
            name="minimum_orders"
            label="Pedidos Mínimos"
            value={values?.minimum_orders?.toString()}
            onChange={onChange('minimum_orders')}
            description="Quantidade mínima de pedidos (opcional)"
            className="flex-1"
          />
        </div>

        <p className="flex self-start">Restrições de Uso</p>
        <div className="flex w-full flex-row justify-between gap-5">
          <Checkbox
            type="checkbox"
            name="is_single_use"
            isSelected={!!values?.is_single_use}
            onChange={onChange('is_single_use')}
            className="flex-1"
          >
            Uso único por usuário
          </Checkbox>

          <Input
            type="number"
            name="limit_of_uses"
            label="Limite de Usos"
            value={values?.limit_of_uses?.toString()}
            onChange={onChange('limit_of_uses')}
            description="Limite total de usos (opcional)"
            className="flex-1"
          />

          <Input
            type="date"
            name="expires_at"
            label="Data de Expiração"
            value={values?.expires_at?.toString()}
            onChange={onChange('expires_at')}
            description="Data de expiração (opcional)"
            className="flex-1"
          />
        </div>

        <p className="flex self-start">Restrições de Aplicação</p>
        <p className="text-xs text-default-500">
          O cupom deve ter pelo menos uma categoria ou um produto vinculado
        </p>

        <UsersList
          users={values?.users || []}
          onChange={(users) => setValue('users', users)}
        />

        <CategoriesList
          categories={values?.categories || []}
          onChange={(categories) => setValue('categories', categories)}
          isRequired={!values?.products || values.products.length === 0}
        />

        <ProductsList
          products={values?.products || []}
          onChange={(products) => setValue('products', products)}
          isRequired={!values?.categories || values.categories.length === 0}
        />
      </Form>
    </Drawer>
  )
}
