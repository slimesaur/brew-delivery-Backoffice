import { useCallback, useEffect, useMemo, useState } from 'react'
import { Card, CardBody, CardHeader, Chip, useDisclosure } from '@heroui/react'
import { ArrowPathIcon } from '@heroicons/react/24/outline'
import { toast } from 'react-toastify'

import { Table, Column, FormatRow, Button } from 'components'
import { Integration, IntegrationStatus } from 'dtos/models/integrations'
import { getIntegrationConfig } from 'dtos/models/integrations/registry'

import { IntegrationForm } from '../../../Integrations/IntegrationForm'
import { NewIntegrationModal } from '../../../Integrations/NewIntegrationModal'
import { useIntegrations } from 'hooks/useIntegrations'

const statusColorMap: Record<
  IntegrationStatus,
  'success' | 'default' | 'warning' | 'danger'
> = {
  ACTIVE: 'success',
  INACTIVE: 'default',
  EXPIRED: 'warning',
  ERROR: 'danger'
}

const statusLabelMap: Record<IntegrationStatus, string> = {
  ACTIVE: 'Ativo',
  INACTIVE: 'Inativo',
  EXPIRED: 'Expirado',
  ERROR: 'Erro'
}

interface IntegrationRow extends Integration {
  icon: string
  deleted_at?: string
}

type IntegrationColumnKey =
  | 'icon'
  | 'name'
  | 'provider'
  | 'status'
  | 'expires_at'
  | 'actions'

const columns: Column<IntegrationColumnKey>[] = [
  { uid: 'icon', name: '', isNotSortable: true },
  { uid: 'name', name: 'Nome' },
  { uid: 'provider', name: 'Tipo' },
  { uid: 'status', name: 'Status' },
  { uid: 'expires_at', name: 'Expira em' },
  { uid: 'actions', name: 'Ações', isNotSortable: true }
]

const initialColumns: IntegrationColumnKey[] = [
  'icon',
  'name',
  'provider',
  'status',
  'expires_at',
  'actions'
]

interface IntegrationsSectionProps {
  companyId: string
}

export function IntegrationsSection({ companyId }: IntegrationsSectionProps) {
  const {
    integrations,
    loading: isLoadingIntegrations,
    fetchIntegrations,
    toggleIntegration
  } = useIntegrations(companyId)

  const [showActive, setShowActive] = useState(true)

  useEffect(() => {
    void fetchIntegrations()
  }, [fetchIntegrations])

  const [selectedIntegrationType, setSelectedIntegrationType] = useState<
    string | null
  >(null)

  const [selectedIntegrationData, setSelectedIntegrationData] =
    useState<Integration | null>(null)

  const {
    isOpen: isNewModalOpen,
    onOpen: onNewModalOpen,
    onClose: onNewModalClose
  } = useDisclosure()

  const {
    isOpen: isFormOpen,
    onOpen: onFormOpen,
    onClose: onFormClose,
    onOpenChange: onFormOpenChange
  } = useDisclosure()

  const handleRefresh = useCallback(async () => {
    await fetchIntegrations({ deleted: showActive ? undefined : 'all' })
  }, [fetchIntegrations, showActive])

  const handleNewIntegration = useCallback(() => {
    onNewModalOpen()
  }, [onNewModalOpen])

  const handleSelectType = useCallback(
    (type: string) => {
      setSelectedIntegrationType(type)
      setSelectedIntegrationData(null)
      onFormOpen()
    },
    [onFormOpen]
  )

  const handleEditIntegration = useCallback(
    (integration: IntegrationRow) => {
      setSelectedIntegrationType(integration.provider)
      setSelectedIntegrationData(integration)
      onFormOpen()
    },
    [onFormOpen]
  )

  const handleToggleIntegration = useCallback(
    async (integration: IntegrationRow) => {
      const isInactive = integration.status === 'INACTIVE'
      const action = isInactive ? 'ativar' : 'desativar'

      const confirmed = window.confirm(
        `Deseja realmente ${action} a integração "${integration.name}"?`
      )

      if (!confirmed) return

      try {
        await toggleIntegration(integration.id, {
          deleted: showActive ? undefined : 'all'
        })
        toast.success(
          `Integração ${isInactive ? 'ativada' : 'desativada'} com sucesso!`
        )
      } catch {
        // Error already handled in the hook
      }
    },
    [toggleIntegration, showActive]
  )

  const handleSaveIntegration = useCallback(async () => {
    onFormClose()
    await fetchIntegrations({ deleted: showActive ? undefined : 'all' })
  }, [onFormClose, fetchIntegrations, showActive])

  const handleToggleActive = useCallback(
    async (active: boolean) => {
      setShowActive(active)
      await fetchIntegrations({ deleted: active ? undefined : 'all' })
    },
    [fetchIntegrations]
  )

  const tableData: IntegrationRow[] = useMemo(() => {
    return integrations.map((integration) => ({
      ...integration,
      icon: getIntegrationConfig(integration.provider as any)?.icon || '📦',
      deleted_at:
        integration.status === 'INACTIVE' ? integration.updated_at : undefined
    }))
  }, [integrations])

  const format: FormatRow<IntegrationRow> = useMemo(
    () => ({
      icon: (value) => <span className="text-2xl">{value}</span>,
      provider: (value) => {
        const config = getIntegrationConfig(value as any)

        return config?.name || value
      },
      status: (value) => (
        <Chip
          color={statusColorMap[value as IntegrationStatus]}
          size="sm"
          variant="flat"
        >
          {statusLabelMap[value as IntegrationStatus]}
        </Chip>
      ),
      expires_at: (value) =>
        value ? new Date(value).toLocaleDateString('pt-BR') : '-'
    }),
    []
  )

  return (
    <Card>
      <CardHeader className="flex justify-between">
        <h2 className="text-lg font-semibold">Integrações</h2>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="flat"
            isIconOnly
            onPress={handleRefresh}
            isLoading={isLoadingIntegrations}
            aria-label="Atualizar integrações"
          >
            <ArrowPathIcon className="size-4" />
          </Button>
          <Button size="sm" onPress={handleNewIntegration}>
            Adicionar
          </Button>
        </div>
      </CardHeader>
      <CardBody>
        <Table<IntegrationRow, IntegrationColumnKey>
          columns={columns}
          initialColumns={initialColumns}
          items={tableData}
          format={format}
          isLoading={isLoadingIntegrations}
          onSearchChange={() => {}}
          searchPlaceholder="Pesquisar integração..."
          ariaLabel="Lista de integrações configuradas"
          emptyContent="Nenhuma integração configurada. Clique em 'Adicionar' para criar."
          hideColumns
          onEdit={handleEditIntegration}
          onDelete={handleToggleIntegration}
          onToggleActive={handleToggleActive}
        />

        <NewIntegrationModal
          isOpen={isNewModalOpen}
          onClose={onNewModalClose}
          onSelect={handleSelectType}
        />

        {isFormOpen && selectedIntegrationType && (
          <IntegrationForm
            companyId={companyId}
            isOpen={isFormOpen}
            onOpenChange={onFormOpenChange}
            onClose={onFormClose}
            integrationType={selectedIntegrationType}
            integration={selectedIntegrationData}
            onSave={handleSaveIntegration}
          />
        )}
      </CardBody>
    </Card>
  )
}
