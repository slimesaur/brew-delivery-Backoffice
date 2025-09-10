import { useCallback, useEffect, useState } from 'react'
import {
  Card,
  CardBody,
  CardHeader,
  Button,
  Chip,
  useDisclosure,
  Spinner
} from '@heroui/react'
import { PlusIcon, CogIcon } from '@heroicons/react/24/outline'
import { useParams } from 'react-router-dom'
import { toast } from 'react-toastify'

import { ProviderConfiguration } from 'dtos/models/integrations'
import { getAllIntegrations } from 'dtos/models/integrations/registry'
import { Company } from 'dtos'

import { IntegrationForm } from './IntegrationForm'
import { GetIntegrations, GetCompanies } from 'services/api'

export function Integrations() {
  const params = useParams()

  const availableIntegrations = getAllIntegrations()

  const [activeIntegrations, setActiveIntegrations] = useState<
    ProviderConfiguration[]
  >([])
  const [company, setCompany] = useState<Company | null>(null)
  const [isLoadingCompany, setIsLoadingCompany] = useState(true)

  const [selectedIntegration, setSelectedIntegration] = useState<string | null>(
    null
  )

  const { isOpen, onOpen, onClose, onOpenChange } = useDisclosure()

  const handleConfigureIntegration = useCallback(
    (provider: string) => {
      setSelectedIntegration(provider)
      onOpen()
    },
    [onOpen]
  )

  const handleSaveIntegration = useCallback(async () => {
    onClose()

    const service = new GetIntegrations({
      company_id: params!.id as string
    })
    const result = await service.execute()

    if (result.isRight()) setActiveIntegrations(result.value)
  }, [onClose, params])

  const getIntegrationStatus = useCallback(
    (provider: string) => {
      return activeIntegrations.find((i) => i.provider === provider)
    },
    [activeIntegrations]
  )

  useEffect(() => {
    const getIntegrations = async () => {
      const service = new GetIntegrations({
        company_id: params!.id as string
      })

      const result = await service.execute()

      if (result.isRight()) {
        setActiveIntegrations(result.value)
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

    const getCompany = async () => {
      setIsLoadingCompany(true)

      const service = new GetCompanies({
        filter: { id: params!.id as string }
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

    void getIntegrations()
    void getCompany()
  }, [params])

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

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {availableIntegrations.map((integration) => {
          const status = getIntegrationStatus(integration.type)

          return (
            <Card
              key={integration.type}
              className="transition-shadow hover:shadow-lg"
            >
              <CardHeader className="flex gap-3">
                <div className="text-2xl">{integration.icon}</div>
                <div className="flex flex-1 flex-col">
                  <p className="text-medium font-semibold">
                    {integration.name}
                  </p>
                  <p className="text-small text-default-500">
                    {integration.description}
                  </p>
                </div>
                <Chip
                  color={status?.is_connected ? 'success' : 'default'}
                  size="sm"
                  variant="flat"
                >
                  {status?.is_connected ? 'Conectado' : 'Desconectado'}
                </Chip>
              </CardHeader>
              <CardBody className="pt-0">
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    color={status?.is_connected ? 'primary' : 'default'}
                    variant={status?.is_connected ? 'flat' : 'solid'}
                    onPress={() => handleConfigureIntegration(integration.type)}
                    startContent={
                      status?.is_connected ? (
                        <CogIcon className="size-4" />
                      ) : (
                        <PlusIcon className="size-4" />
                      )
                    }
                  >
                    {status?.is_connected ? 'Configurar' : 'Conectar'}
                  </Button>
                </div>

                {status?.connection_status && (
                  <div className="mt-2">
                    <p className="text-tiny text-default-400">
                      Status: {status.connection_status}
                    </p>
                  </div>
                )}
              </CardBody>
            </Card>
          )
        })}
      </div>

      {isOpen && selectedIntegration && (
        <IntegrationForm
          companyId={params!.id as string}
          isOpen={isOpen}
          onOpenChange={onOpenChange}
          onClose={onClose}
          integrationType={selectedIntegration}
          config={getIntegrationStatus(selectedIntegration)}
          onSave={handleSaveIntegration}
        />
      )}
    </div>
  )
}
