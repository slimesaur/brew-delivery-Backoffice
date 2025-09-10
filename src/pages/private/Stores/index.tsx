import { useCallback, useMemo, useState } from 'react'
import { Chip, SortDescriptor, useDisclosure } from '@heroui/react'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'

import { Company } from 'dtos'

import { Table, Column, FormatRow } from 'components/Table'
import { ModalDelete } from 'components/Modal'
import { useServiceList } from 'hooks'

import { GetCompanies, ToggleCompany } from 'services/api'

import { StoreForm } from './StoreForm'

const columns: Column<keyof Company>[] = [
  { name: 'UID', uid: 'id' },
  { name: 'apelido', uid: 'short_name' },
  { name: 'nome', uid: 'name' },
  { name: 'CNPJ', uid: 'cnpj' },
  { name: 'telefone', uid: 'phone' },
  { name: 'email', uid: 'email' },
  { name: 'endereço', uid: 'address' },
  { name: 'número', uid: 'address_number' },
  { name: 'bairro', uid: 'neighborhood' },
  { name: 'cidade', uid: 'city' },
  { name: 'estado', uid: 'state' },
  { name: 'país', uid: 'country' },
  { name: 'CEP', uid: 'postal_code' },
  { name: 'latitude', uid: 'latitude' },
  { name: 'longitude', uid: 'longitude' },
  { name: 'taxa', uid: 'tax' },
  { name: 'status', uid: 'is_open' },
  { name: 'data de criação', uid: 'created_at' },
  { name: 'data de atualização', uid: 'updated_at' },
  { name: 'data de exclusão', uid: 'deleted_at' },
  { name: 'ações', uid: 'actions' }
]

export function Stores() {
  const navigate = useNavigate()

  const {
    data,
    updateItem,
    hasMore,
    total,
    loading,
    onLoadMore,
    updateParams
  } = useServiceList({
    klass: GetCompanies
  })

  const [modal, setModal] = useState<'edit' | 'delete'>('edit')
  const { isOpen, onOpen, onClose, onOpenChange } = useDisclosure()

  const [item, setItem] = useState<{
    item: Company | undefined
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
        filter: { cnpj: text, name: text }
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

    const id = toast.loading('Atualizando empresa...')

    const service = new ToggleCompany({
      company_id: item.item.id
    })

    const result = await service.execute()

    toast.dismiss(id)

    if (result.isRight()) {
      updateItem(result.value, item.next - 1)
      toast.success('Empresa atualizada com sucesso!')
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
      return (item: Company) => {
        if (action === 'view')
          return navigate(`/lojas/${item.id}/integracoes`, { state: item })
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
    [data, navigate, onOpen]
  )

  const handleNew = () => {
    setItem({ item: undefined, total: 0, next: 0, previous: 0 })
    onOpen()
  }

  const onSubmit = useCallback(
    (company?: Company) => {
      if (company) {
        updateItem(company, item.item ? item.next - 1 : -1)
      }
      onClose()
    },
    [item.item, item.next, onClose, updateItem]
  )

  const format = useMemo<FormatRow<Company>>(() => {
    return {
      is_open: (value) => (
        <Chip
          className="capitalize"
          color={value ? 'success' : 'danger'}
          size="sm"
          variant="flat"
        >
          {value ? 'Aberto' : 'Fechado'}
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
          status={item.item?.deleted_at ? 'active' : 'inactive'}
          name={item.item?.name || ''}
        />
      )}

      {isOpen && modal === 'edit' && (
        <StoreForm
          isOpen
          company={item.item}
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
        format={format}
        initialColumns={[
          'short_name',
          'name',
          'cnpj',
          'phone',
          'address',
          'address_number',
          'is_open',
          'actions'
        ]}
        initialSort={{ column: 'id', direction: 'descending' }}
        onSortChange={onSortChange}
        onLoadMore={onLoadMore}
        hasMore={hasMore}
        total={total}
        onSearchChange={onSearchChange}
        onToggleActive={onToggleActive}
        searchPlaceholder="Pesquise pelo nome ou cnpj"
        ariaLabel="Listagem de empresas"
        emptyContent="Empresa não localizada pelo nome ou CNPJ"
        isLoading={loading}
        onNew={handleNew}
        onDelete={onHandle('delete')}
        onEdit={onHandle('edit')}
        onView={onHandle('view')}
      />
    </>
  )
}
