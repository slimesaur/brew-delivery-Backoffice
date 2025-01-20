import { Chip } from '@heroui/react'
import { Table, Column, FormatRow } from 'components/Table'
import { Company } from 'dtos'
import { useServiceList } from 'hooks'
import { useCallback, useMemo } from 'react'
import { GetCompanies } from 'services/api'

export const columns: Column<keyof Company>[] = [
  { name: 'UID', uid: 'id' },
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
  { name: 'foody token', uid: 'foody_token' },
  { name: 'foody webhook', uid: 'foody_webhook' },
  { name: 'ifood id', uid: 'ifood_id' },
  { name: 'ifood delivery', uid: 'ifood_use_delivery' },
  { name: 'ações', uid: 'actions' }
]

export function Stores() {
  const { data, hasMore, total, loading, onLoadMore, updateParams } =
    useServiceList({
      klass: GetCompanies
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

  const onHandle = useCallback((action: 'edit' | 'view' | 'delete') => {
    return (item: Company) => {
      console.log(action, item)
    }
  }, [])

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

  return (
    <Table
      items={data}
      columns={columns}
      format={format}
      initialColumns={[
        'name',
        'cnpj',
        'phone',
        'address',
        'address_number',
        'is_open',
        'actions'
      ]}
      initialSort={{ column: 'id', direction: 'descending' }}
      onLoadMore={onLoadMore}
      hasMore={hasMore}
      total={total}
      onSearchChange={onSearchChange}
      searchPlaceholder="Pesquise pelo nome ou cnpj"
      ariaLabel="Listagem de empresas"
      emptyContent="Empresa não localziada pelo nome ou CNPJ"
      isLoading={loading}
      onDelete={onHandle('delete')}
      onEdit={onHandle('edit')}
      onView={onHandle('view')}
    />
  )
}
