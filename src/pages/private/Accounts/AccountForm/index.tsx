import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { Autocomplete, AutocompleteItem, Form } from '@heroui/react'
import { useInfiniteScroll } from '@heroui/use-infinite-scroll'

import { Account } from 'dtos'

import { Drawer, Input } from 'components'

import {
  useDebounce,
  useEffectIgnoreFirst,
  useForm,
  useServiceList
} from 'hooks'

import {
  createAccountSchema,
  CreateAccount,
  CreateAccountSchema,
  UpdateAccount,
  GetCompanies,
  updateAccountSchema,
  UpdateAccountSchema
} from 'services/api'

interface Props {
  account?: Account
  onClose: (account?: Account) => void
  isOpen: boolean
  onOpenChange: () => void
  hasNext?: boolean
  hasPrevious?: boolean
  onNext?: () => void
  onPrevious?: () => void
}

export function AccountForm({
  account,
  isOpen,
  onClose,
  onOpenChange,
  hasNext,
  hasPrevious,
  onNext,
  onPrevious
}: Props) {
  const [text, setText] = useState('')

  const { data, hasMore, loading, onLoadMore, updateParams } = useServiceList({
    klass: GetCompanies,
    params: { filter: { active: true, id: account?.company_id } }
  })

  const [, scrollerRef] = useInfiniteScroll({
    hasMore,
    isEnabled: isOpen,
    shouldUseLoader: true,
    onLoadMore
  })
  const textDebounce = useDebounce(text, 1000)

  const { errors, handleSubmit, onChange, setValue, values, reset } = useForm({
    schema: account ? updateAccountSchema : createAccountSchema,
    initialValues: {
      ...(account || {})
    }
  })

  useEffect(() => {
    reset(account || {})
  }, [account, reset])

  useEffectIgnoreFirst(() => {
    updateParams((prev) => ({
      ...prev,
      filter: { cnpj: textDebounce, name: textDebounce, active: true }
    }))
  }, [textDebounce])

  const onSubmit = async (data: UpdateAccountSchema | CreateAccountSchema) => {
    const id = toast.loading('Atualizando conta...')

    let result

    if (account) {
      const service = new UpdateAccount({
        id: account.id,
        ...data
      })

      result = await service.execute()
    } else {
      const service = new CreateAccount(data as CreateAccountSchema)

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
      title={account?.name || 'Novo'}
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

          <Input
            isRequired
            name="document"
            label="Documento"
            value={values?.document}
            onChange={onChange('document')}
            description="informe um CPF/CNPJ válido"
          />
        </div>

        <div className="flex w-full flex-row justify-between">
          <Input
            isRequired
            name="phone"
            label="telefone"
            value={values?.phone}
            onChange={onChange('phone')}
            description="informe um telefone válido"
          />

          <Input
            isRequired
            name="email"
            label="email"
            value={values?.email}
            onChange={onChange('email')}
            description="informe um e-mail válido"
            className="mx-5"
          />

          <Input
            type="password"
            name="password"
            label="senha"
            value={values?.password}
            onChange={onChange('password')}
            description="informe uma senha segura"
          />
        </div>

        <p className="flex self-start">Dados do sistema</p>
        <div className="flex w-full flex-row justify-between">
          <Input
            type="checkbox"
            name="is_admin"
            label="é administrador?"
            value={String(values?.is_admin)}
            onChange={onChange('is_admin')}
            description="informa se é um usuário administrador"
            className="mr-5 max-w-40"
          />

          <Autocomplete
            name="company_id"
            label="Funcionário de"
            value={values?.company_id}
            scrollRef={scrollerRef}
            items={data}
            isLoading={loading}
            placeholder="Informe o nome ou CNPJ da conta"
            inputValue={text}
            onInputChange={setText}
            aria-label="Pesquisar lojas"
            onSelectionChange={(key) =>
              setValue('company_id', key || undefined)
            }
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
      </Form>
    </Drawer>
  )
}
