import { Key, useCallback, useMemo, useState } from 'react'
import {
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  Autocomplete,
  AutocompleteItem
} from '@heroui/react'
import { useInfiniteScroll } from '@heroui/use-infinite-scroll'
import { toast } from 'react-toastify'

import { ChevronDownIcon, TrashIcon } from '@heroicons/react/24/solid'

import { useAuth } from 'context/auth'
import { useData } from 'context/data'

import { useDebounce, useEffectIgnoreFirst, useServiceList } from 'hooks'

import { GetCompanies } from 'services/api'

import { LocationIcon } from './LocationIcon'
import { LocationInfo } from './LocationInfo'

export function LocationSelector() {
  const { user, update } = useAuth()
  const { company } = useData()
  const [dropdown, setDropdown] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [text, setText] = useState('')

  const { data, hasMore, loading, onLoadMore, updateParams } = useServiceList({
    klass: GetCompanies,
    params: {
      filter: { active: true }
    }
  })

  const [, scrollerRef] = useInfiniteScroll({
    hasMore,
    isEnabled: isOpen,
    shouldUseLoader: true,
    onLoadMore
  })

  const textDebounce = useDebounce(text, 1000)

  const onAction = useCallback(
    async (key: Key | null, acceptNull = false) => {
      setDropdown(false)

      if (!user?.is_admin) return

      if (!key && !acceptNull) return

      const id = toast.loading('Trocando de loja...')

      const result = await update({
        id: user.id,
        company_id: key ? String(key) : null
      })

      toast.dismiss(id)

      if (result.isRight()) {
        toast.success('Loja trocada com sucesso!')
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
    },
    [update, user?.id, user?.is_admin]
  )

  const onOpenChange = useCallback(
    (value: boolean) => {
      if (user?.is_admin) setDropdown(value)
      else {
        setDropdown(false)
        toast.info('Função disponível apenas para administradores')
      }
    },
    [user?.is_admin]
  )

  const disableKeys = useMemo(() => {
    const keys: string[] = []

    if (!user?.company_id) keys.push('delete')

    if (!user?.is_admin) keys.push('input')

    return keys
  }, [user?.company_id, user?.is_admin])

  useEffectIgnoreFirst(() => {
    updateParams((prev) => ({
      ...prev,
      filter: { cnpj: textDebounce, name: textDebounce, active: true }
    }))
  }, [textDebounce])

  return (
    <Dropdown
      placement="bottom-start"
      className="max-h-96"
      isOpen={dropdown}
      onOpenChange={onOpenChange}
    >
      <DropdownTrigger>
        <div className="flex items-center rounded-md px-3 py-2 transition-colors hover:bg-gray-800">
          <LocationIcon />
          <LocationInfo
            address={
              company?.id
                ? `${company?.address}, ${company?.address_number}`
                : 'Escolha uma loja para acessar'
            }
            name={company?.name || 'Sem loja'}
            cnpj={company?.cnpj}
          />
          <ChevronDownIcon className="ml-2 size-4" />
        </div>
      </DropdownTrigger>

      <DropdownMenu
        aria-label="Empresas"
        variant="flat"
        className="overflow-auto"
        disabledKeys={disableKeys}
      >
        <DropdownItem
          key="input"
          isReadOnly
          textValue="lojas"
          aria-label="lojas"
        >
          <Autocomplete
            scrollRef={scrollerRef}
            items={data}
            isLoading={loading}
            placeholder="Informe o nome ou CNPJ"
            onOpenChange={setIsOpen}
            onInputChange={setText}
            defaultSelectedKey={user?.company_id}
            aria-label="Pesquisar lojas"
            onSelectionChange={onAction}
          >
            {(item) => (
              <AutocompleteItem
                key={item.id}
                textValue={item.name}
                aria-label={item.name}
              >
                <div className="flex items-center rounded-md px-3 py-2 transition-colors">
                  <LocationInfo
                    address={`${item.address}, ${item.address_number}`}
                    name={item.name}
                    cnpj={item.cnpj}
                  />
                </div>
              </AutocompleteItem>
            )}
          </Autocomplete>
        </DropdownItem>
        <DropdownItem
          key="delete"
          className="text-danger"
          color="danger"
          description="Remove o vinculo com a loja atual"
          shortcut="⌘⇧D"
          onAction={() => onAction(null, true)}
          startContent={
            <TrashIcon className="pointer-events-none ml-2 size-7 text-danger" />
          }
        >
          Desconectar da loja
        </DropdownItem>
      </DropdownMenu>
    </Dropdown>
  )
}
