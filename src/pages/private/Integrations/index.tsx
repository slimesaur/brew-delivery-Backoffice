import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Card,
  CardBody,
  CardHeader,
  Chip,
  useDisclosure,
  Spinner
} from '@heroui/react'
import { useParams } from 'react-router-dom'
import { toast } from 'react-toastify'

import { Table, Column, FormatRow } from 'components'
import { Integration, IntegrationStatus } from 'dtos/models/integrations'
import { getIntegrationConfig } from 'dtos/models/integrations/registry'
import { Company } from 'dtos'

import { IntegrationForm } from './IntegrationForm'
import { NewIntegrationModal } from './NewIntegrationModal'
import { useIntegrations } from 'hooks/useIntegrations'
import { GetCompanies } from 'services/api'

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

// Tipo para a linha da tabela (integração do banco + ícone do registry + deleted_at para Table)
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

export function Integrations() {
  const params = useParams()
  const companyId = params!.id as string

  const {
    integrations,
    loading: isLoadingIntegrations,
    fetchIntegrations,
    toggleIntegration
  } = useIntegrations(companyId)

  const [company, setCompany] = useState<Company | null>(null)
  const [isLoadingCompany, setIsLoadingCompany] = useState(true)
  const [showActive, setShowActive] = useState(true)

  const [selectedIntegrationType, setSelectedIntegrationType] = useState<
    string | null
  >(null)

  const [selectedIntegrationData, setSelectedIntegrationData] =
    useState<Integration | null>(null)

  // Modal de seleção de tipo (para nova integração)
  const {
    isOpen: isNewModalOpen,
    onOpen: onNewModalOpen,
    onClose: onNewModalClose
  } = useDisclosure()

  // Modal/Drawer do formulário de configuração
  const {
    isOpen: isFormOpen,
    onOpen: onFormOpen,
    onClose: onFormClose,
    onOpenChange: onFormOpenChange
  } = useDisclosure()

  // Abre modal de seleção de tipo para nova integração
  const handleNewIntegration = useCallback(() => {
    onNewModalOpen()
  }, [onNewModalOpen])

  // Após selecionar tipo no modal, abre o formulário
  const handleSelectType = useCallback(
    (type: string) => {
      setSelectedIntegrationType(type)
      setSelectedIntegrationData(null)
      onFormOpen()
    },
    [onFormOpen]
  )

  // Edita uma integração existente
  const handleEditIntegration = useCallback(
    (integration: IntegrationRow) => {
      setSelectedIntegrationType(integration.provider)
      setSelectedIntegrationData(integration)
      onFormOpen()
    },
    [onFormOpen]
  )

  // Ativa/Desativa uma integração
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
        // Erro já tratado no hook
      }
    },
    [toggleIntegration, showActive]
  )

  // Após salvar, fecha o formulário e recarrega
  const handleSaveIntegration = useCallback(async () => {
    onFormClose()
    await fetchIntegrations({ deleted: showActive ? undefined : 'all' })
  }, [onFormClose, fetchIntegrations, showActive])

  // Alterna entre mostrar apenas ativos ou todos
  const handleToggleActive = useCallback(
    async (active: boolean) => {
      setShowActive(active)
      await fetchIntegrations({ deleted: active ? undefined : 'all' })
    },
    [fetchIntegrations]
  )

  useEffect(() => {
    const getCompany = async () => {
      setIsLoadingCompany(true)

      const service = new GetCompanies({
        filter: { id: companyId }
      })

      const result = await service.execute()

      if (result.isRight()) {
        setCompany(result.value.data[0] || null)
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

      setIsLoadingCompany(false)
    }

    void fetchIntegrations()
    void getCompany()
  }, [companyId, fetchIntegrations])

  // Dados da tabela: integrações do banco + lookup do ícone
  // deleted_at é usado pelo Table para mostrar ícone de ativar/desativar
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
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Integrações</h1>
          <p className="mt-1 text-default-500">
            Gerencie as integrações da sua loja com plataformas de delivery e
            sistemas externos
          </p>
        </div>
      </div>

      {/* Company Information Card */}
      {isLoadingCompany ? (
        <Card>
          <CardBody className="flex items-center justify-center p-8">
            <Spinner size="lg" />
            <p className="ml-4 text-default-500">
              Carregando informações da empresa...
            </p>
          </CardBody>
        </Card>
      ) : company ? (
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold">Informações da Empresa</h3>
          </CardHeader>
          <CardBody className="pt-0">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <p className="text-sm text-default-500">Nome da Empresa</p>
                <p className="font-medium">{company.name}</p>
              </div>
              <div>
                <p className="text-sm text-default-500">CNPJ</p>
                <p className="font-medium">{company.cnpj}</p>
              </div>
              <div>
                <p className="text-sm text-default-500">Apelido</p>
                <p className="font-medium">{company.short_name}</p>
              </div>
            </div>
          </CardBody>
        </Card>
      ) : (
        <Card>
          <CardBody>
            <p className="text-center text-default-500">
              Não foi possível carregar as informações da empresa
            </p>
          </CardBody>
        </Card>
      )}

      {/* Tabela de Integrações */}
      <Table<IntegrationRow, IntegrationColumnKey>
        columns={columns}
        initialColumns={initialColumns}
        items={tableData}
        format={format}
        isLoading={isLoadingIntegrations}
        onSearchChange={() => {}}
        searchPlaceholder="Pesquisar integração..."
        ariaLabel="Lista de integrações configuradas"
        emptyContent="Nenhuma integração configurada. Clique em 'Novo' para adicionar."
        hideColumns
        onNew={handleNewIntegration}
        onEdit={handleEditIntegration}
        onDelete={handleToggleIntegration}
        onToggleActive={handleToggleActive}
      />

      {/* Modal de seleção de tipo */}
      <NewIntegrationModal
        isOpen={isNewModalOpen}
        onClose={onNewModalClose}
        onSelect={handleSelectType}
      />

      {/* Formulário de configuração */}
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
    </div>
  )
}
