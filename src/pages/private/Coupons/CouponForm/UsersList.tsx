import { useState } from 'react'
import { Button, Autocomplete, AutocompleteItem } from '@heroui/react'
import { useInfiniteScroll } from '@heroui/use-infinite-scroll'
import { PlusIcon, TrashIcon } from '@heroicons/react/24/solid'

import { GetAccounts } from 'services/api'
import { useDebounce, useEffectIgnoreFirst, useServiceList } from 'hooks'

interface UserItem {
  id: string
  name: string
  phone?: string
}

interface Props {
  users: UserItem[]
  onChange: (users: UserItem[]) => void
}

export function UsersList({ users, onChange }: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const [text, setText] = useState('')
  const [selectedUserId, setSelectedUserId] = useState<string>('')

  const {
    data: accounts,
    hasMore,
    loading,
    onLoadMore,
    updateParams
  } = useServiceList({
    klass: GetAccounts,
    params: {
      filter: {},
      limit: 50
    }
  })

  const [, scrollerRef] = useInfiniteScroll({
    hasMore,
    isEnabled: isOpen,
    shouldUseLoader: true,
    onLoadMore
  })

  const textDebounce = useDebounce(text, 1000)

  useEffectIgnoreFirst(() => {
    updateParams((prev) => ({
      ...prev,
      filter: {
        name: textDebounce,
        email: textDebounce,
        phone: textDebounce
      }
    }))
  }, [textDebounce, updateParams])

  const handleAddUser = () => {
    const account = accounts.find((a) => a.id === selectedUserId)

    if (!account) return

    if (users.some((u) => u.id === account.id)) {
      return
    }

    const newUser: UserItem = {
      id: account.id,
      name: account.name,
      phone: account.phone
    }

    onChange([...users, newUser])

    setSelectedUserId('')
    setText('')
  }

  const handleRemoveUser = (index: number) => {
    const newUsers = users.filter((_, i) => i !== index)
    onChange(newUsers)
  }

  const canAdd = selectedUserId !== ''

  return (
    <>
      <div className="flex w-full flex-col gap-4">
        <div className="flex w-full flex-col gap-4 rounded-lg border border-default-200 p-4">
          <p className="text-sm font-medium">Adicionar Usuário</p>

          <div className="flex w-full flex-row gap-2">
            <Autocomplete
              name="user_search"
              label="Buscar usuário"
              placeholder="Digite o nome ou e-mail do usuário"
              scrollRef={scrollerRef}
              items={accounts}
              isLoading={loading}
              selectedKey={selectedUserId}
              onInputChange={(value) => {
                setText(value)
                setIsOpen(true)
              }}
              onSelectionChange={(key) => {
                setSelectedUserId(key as string)
              }}
              onOpenChange={setIsOpen}
              aria-label="Pesquisar usuários"
              className="flex-1"
            >
              {(item) => (
                <AutocompleteItem
                  key={item.id}
                  textValue={item.name}
                  aria-label={item.name}
                >
                  <div className="flex flex-col">
                    <span className="text-sm">{item.name}</span>
                    {item.phone && (
                      <span className="text-xs text-default-400">
                        {item.phone}
                      </span>
                    )}
                  </div>
                </AutocompleteItem>
              )}
            </Autocomplete>

            <Button
              color="primary"
              isIconOnly
              isDisabled={!canAdd}
              onPress={handleAddUser}
              aria-label="Adicionar usuário"
            >
              <PlusIcon className="size-5" />
            </Button>
          </div>
        </div>

        {users.length > 0 && (
          <div className="flex w-full flex-col gap-2">
            <p className="text-sm font-medium">
              Usuários Vinculados ({users.length})
            </p>

            <div className="flex flex-col gap-2">
              {users.map((user, index) => (
                <div
                  key={user.id}
                  className="flex items-center justify-between rounded-lg border border-default-200 p-3"
                >
                  <div className="flex flex-col">
                    <span className="text-sm font-medium">{user.name}</span>
                    <span className="text-xs text-default-400">
                      {user.phone}
                    </span>
                  </div>

                  <Button
                    color="danger"
                    variant="light"
                    isIconOnly
                    size="sm"
                    onPress={() => handleRemoveUser(index)}
                    aria-label={`Remover ${user.name}`}
                  >
                    <TrashIcon className="size-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  )
}
