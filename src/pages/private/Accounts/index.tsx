import { useCallback, useMemo, useState } from 'react'
import { Chip, SortDescriptor, useDisclosure } from '@heroui/react'
import { toast } from 'react-toastify'

import { Account } from 'dtos'

import { Table, Column, FormatRow } from 'components/Table'
import { ModalDelete } from 'components/Modal'
import { useServiceList } from 'hooks'

import { GetAccounts, ToggleAccount } from 'services/api'

import { AccountForm } from './AccountForm'

const columns: Column<keyof Account>[] = [
  { name: 'UID', uid: 'id' },
  { name: 'UID empresa', uid: 'company_id' },
  { name: 'empresa', uid: 'company_name' },
  { name: 'nome', uid: 'name' },
  { name: 'email', uid: 'email' },
  { name: 'telefone', uid: 'phone' },
  { name: 'documento', uid: 'document' },
  { name: 'admin', uid: 'is_admin' },
  { name: 'funcionário', uid: 'is_employee' },
  { name: 'bloqueado', uid: 'is_blocked' },
  { name: 'criado em', uid: 'created_at' },
  { name: 'atualizado em', uid: 'updated_at' },
  { name: 'ações', uid: 'actions' }
]

export function Accounts() {
  const {
    data,
    updateItem,
    hasMore,
    total,
    loading,
    onLoadMore,
    updateParams
  } = useServiceList({
    klass: GetAccounts,
    params: {
      sort: { email: 'asc' },
      filter: { role: 'admin,employee' }
    }
  })

  const [modal, setModal] = useState<'edit' | 'delete'>('edit')
  const { isOpen, onOpen, onClose, onOpenChange } = useDisclosure()

  const [item, setItem] = useState<{
    item: Account | undefined
    previous: number
    next: number
    total: number
  }>({
    item: undefined,
    previous: 0,
    next: 0,
    total: data.length
  })

  const onSearchChange = useCallback(
    (text?: string) => {
      updateParams((prev) => ({
        ...prev,
        filter: {
          phone: text,
          document: text,
          email: text,
          role: 'admin,employee'
        }
      }))
    },
    [updateParams]
  )

  const onToggleActive = useCallback(
    (active: boolean) => {
      updateParams((prev) => ({
        ...prev,
        filter: { ...(prev.filter || {}), desactive: !active }
      }))
    },
    [updateParams]
  )

  const onSortChange = useCallback(
    (sort: SortDescriptor) => {
      updateParams((prev) => ({
        ...prev,
        sort: { [sort.column]: sort.direction }
      }))
    },
    [updateParams]
  )

  const onDelete = useCallback(async () => {
    if (!item.item) return

    const id = toast.loading('Atualizando conta...')

    const service = new ToggleAccount({
      account_id: item.item.id
    })

    const result = await service.execute()

    toast.dismiss(id)

    if (result.isRight()) {
      updateItem(result.value, item.next - 1)
      toast.success('Conta atualizada com sucesso!')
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

      infos.forEach((info) => {
        toast.error(info)
      })
    }
  }, [item.item, item.next, onClose, updateItem])

  const onHandle = useCallback(
    (action: 'edit' | 'view' | 'delete') => {
      return (item: Account) => {
        const index = data.findIndex((c) => c.id === item.id)
        setItem({
          item,
          previous: index - 1,
          next: index + 1,
          total: data.length
        })
        setModal(action === 'delete' ? 'delete' : 'edit')
        onOpen()
      }
    },
    [data, onOpen]
  )

  const handleNew = () => {
    setItem({ item: undefined, total: 0, next: 0, previous: 0 })
    onOpen()
  }

  const onSubmit = useCallback(
    (account?: Account) => {
      if (account) {
        updateItem(account, item.item ? item.next - 1 : -1)
      }
      onClose()
    },
    [item.item, item.next, onClose, updateItem]
  )

  const format = useMemo<FormatRow<Account>>(() => {
    return {
      company_name: (value) => (value ? value : ''),
      is_admin: (value) => (
        <Chip
          className="capitalize"
          color={value ? 'success' : 'danger'}
          size="sm"
          variant="flat"
        >
          {value ? 'Sim' : 'Não'}
        </Chip>
      ),
      is_employee: (value) => (
        <Chip
          className="capitalize"
          color={value ? 'success' : 'danger'}
          size="sm"
          variant="flat"
        >
          {value ? 'Sim' : 'Não'}
        </Chip>
      ),
      is_blocked: (value) => (
        <Chip
          className="capitalize"
          color={value ? 'danger' : 'success'}
          size="sm"
          variant="flat"
        >
          {value ? 'Sim' : 'Não'}
        </Chip>
      )
    }
  }, [])

  const { hasNext, hasPrevious, onNext, onPrevious } = useMemo(() => {
    const hasNext = item.next < item.total
    const hasPrevious = item.previous >= 0

    const onNext = () => {
      setItem((prev) => ({
        ...prev,
        item: data[prev.next],
        next: prev.next + 1,
        previous: prev.previous + 1
      }))
    }

    const onPrevious = () => {
      setItem((prev) => ({
        ...prev,
        item: data[prev.previous],
        next: prev.next - 1,
        previous: prev.previous - 1
      }))
    }

    return { hasNext, hasPrevious, onNext, onPrevious }
  }, [item, data])

  return (
    <>
      {isOpen && modal === 'delete' && (
        <ModalDelete
          isOpen
          onConfirm={onDelete}
          onOpenChange={onOpenChange}
          onClose={onClose}
          status="inactive"
          name={item.item?.name || 'Global'}
        />
      )}

      {isOpen && modal === 'edit' && (
        <AccountForm
          isOpen
          account={item.item}
          onOpenChange={onOpenChange}
          onClose={onSubmit}
          hasNext={hasNext}
          hasPrevious={hasPrevious}
          onNext={onNext}
          onPrevious={onPrevious}
        />
      )}
      <Table
        items={data.map((d) => ({ ...d, deleted_at: d.is_blocked }))}
        columns={columns}
        initialColumns={[
          'name',
          'email',
          'phone',
          'document',
          'is_admin',
          'is_employee',
          'is_blocked',
          'updated_at',
          'actions'
        ]}
        format={format}
        initialSort={{ column: 'email', direction: 'descending' }}
        onLoadMore={onLoadMore}
        hasMore={hasMore}
        total={total}
        onSortChange={onSortChange}
        onSearchChange={onSearchChange}
        onToggleActive={onToggleActive}
        searchPlaceholder="Pesquise pelo email, telefone ou cpf"
        ariaLabel="Listagem de contas"
        emptyContent="Conta não localziada email, telefone ou cpf"
        isLoading={loading}
        onNew={handleNew}
        onDelete={onHandle('delete')}
        onEdit={onHandle('edit')}
      />
    </>
  )
}
