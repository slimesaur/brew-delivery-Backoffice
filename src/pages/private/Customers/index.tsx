import { useCallback, useMemo, useState } from 'react'
import { Chip, SortDescriptor, useDisclosure } from '@heroui/react'
import { toast } from 'react-toastify'

import { Account } from 'dtos'

import { Table, Column, FormatRow } from 'components/Table'
import { ModalDelete } from 'components/Modal'
import { useServiceList } from 'hooks'

import { GetAccounts, ToggleAccount } from 'services/api'

import { AccountForm } from './AccountForm'
import { Amount } from 'utils'

const columns: Column<keyof Account>[] = [
  { name: 'UID', uid: 'id' },
  { name: 'nome', uid: 'name' },
  { name: 'email', uid: 'email' },
  { name: 'telefone', uid: 'phone' },
  { name: 'documento', uid: 'document' },
  { name: 'última compra', uid: 'last_purchase_date' },
  { name: 'total de pedidos', uid: 'total_orders' },
  { name: 'total de compras', uid: 'total_purchases' },
  { name: 'ticket medio', uid: 'average_ticket' },
  { name: 'bloqueado', uid: 'is_blocked' },
  { name: 'criado em', uid: 'created_at' },
  { name: 'atualizado em', uid: 'updated_at' },
  { name: 'ações', uid: 'actions' }
]

export function Customers() {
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
      filter: { role: 'customer' },
      sort: { total_purchases: 'desc' }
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
        filter: { phone: text, document: text, email: text, role: 'customer' }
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

    const id = toast.loading('Atualizando cliente...')

    const service = new ToggleAccount({
      account_id: item.item.id
    })

    const result = await service.execute()

    toast.dismiss(id)

    if (result.isRight()) {
      updateItem(result.value, item.next - 1)
      toast.success('Cliente atualizada com sucesso!')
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
      is_blocked: (value) => (
        <Chip
          className="capitalize"
          color={value ? 'danger' : 'success'}
          size="sm"
          variant="flat"
        >
          {value ? 'Sim' : 'Não'}
        </Chip>
      ),
      average_ticket: (value) => new Amount({ amount: value || 0 }).formatted,
      total_purchases: (value) => new Amount({ amount: value || 0 }).formatted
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
        items={data}
        columns={columns}
        initialColumns={[
          'name',
          'phone',
          'total_orders',
          'total_purchases',
          'average_ticket',
          'last_purchase_date',
          'actions'
        ]}
        format={format}
        initialSort={{ column: 'id', direction: 'descending' }}
        onSortChange={onSortChange}
        onLoadMore={onLoadMore}
        hasMore={hasMore}
        total={total}
        onSearchChange={onSearchChange}
        onToggleActive={onToggleActive}
        searchPlaceholder="Pesquise pelo email, telefone ou cpf"
        ariaLabel="Listagem de clientes"
        emptyContent="Cliente não localizada email, telefone ou cpf"
        isLoading={loading}
        onNew={handleNew}
        onDelete={onHandle('delete')}
        onEdit={onHandle('edit')}
      />
    </>
  )
}
