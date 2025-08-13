import { useCallback, useEffect, useState } from 'react'
import { Button, Pagination, Spinner } from '@heroui/react'
import { toast } from 'react-toastify'

import { Select } from 'components'
import { ProviderConfiguration } from 'dtos/models/integrations'
import { INTEGRATION_REGISTRY } from 'dtos/models/integrations/registry'
import { TriggerIntegrationAction, SaveIntegration } from 'services/api'

interface BlingInventoryFormProps {
  companyId: string
  config?: ProviderConfiguration
  onSave: () => void
}

interface Deposit {
  id: string
  name: string
}

export function BlingInventoryForm({
  companyId,
  config,
  onSave
}: BlingInventoryFormProps) {
  const [deposits, setDeposits] = useState<Deposit[]>([])

  const [selectedDeposit, setSelectedDeposit] = useState<
    string | number | undefined
  >(config?.configuration?.depositId)
  const [isLoadingDeposits, setIsLoadingDeposits] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [currentDepositPage, setCurrentDepositPage] = useState(1)
  const [totalDepositPages, setTotalDepositPages] = useState(1)

  const itemsPerPage = 10

  // Initialize selected deposit from config
  useEffect(() => {
    if (config?.configuration?.depositId) {
      setSelectedDeposit(config.configuration.depositId)
    }
  }, [config])

  const loadDeposits = useCallback(
    async (page: number = 1) => {
      setIsLoadingDeposits(true)
      const id = toast.loading('Carregando formas depositos...')

      try {
        const service = new TriggerIntegrationAction({
          company_id: companyId,
          provider: 'bling-inventory',
          action: 'list-deposits',
          data: {
            page,
            limit: itemsPerPage
          }
        })

        const result = await service.execute()
        toast.dismiss(id)

        if (result.isRight()) {
          const depositsData = result.value.data || []
          const total = depositsData || 0

          setDeposits(depositsData)
          setTotalDepositPages(Math.ceil(total / itemsPerPage))

          if (depositsData.length === 0) {
            toast.warning('Nenhum deposito encontrada')
          }
        } else if (result.isLeft()) {
          const [message] = result.value.toFormattedToast()
          toast.error(message)
        }
      } catch (error) {
        toast.dismiss(id)
        toast.error('Erro ao carregar depositos')
      } finally {
        setIsLoadingDeposits(false)
      }
    },
    [companyId]
  )

  // Load deposits on mount and page change
  useEffect(() => {
    loadDeposits(currentDepositPage)
  }, [currentDepositPage, loadDeposits])

  const handleSaveConfiguration = useCallback(async () => {
    if (!selectedDeposit) {
      toast.error('Selecione uma forma de pagamento')

      return
    }

    setIsSaving(true)

    const id = toast.loading('Salvando configuração...')

    try {
      const deposit = deposits.find(
        (p) => String(p.id) === String(selectedDeposit)
      )!

      const configuration: Record<string, any> = {
        ...config?.configuration,
        depositId: deposit.id,
        depositName: deposit.name
      }

      INTEGRATION_REGISTRY['bling-inventory'].configFields.forEach(
        ({ key }) => {
          delete configuration[key]
        }
      )

      const service = new SaveIntegration({
        company_id: companyId,
        provider: 'bling-inventory',
        is_connected: config?.is_connected || false,
        configuration
      })

      const result = await service.execute()
      toast.dismiss(id)

      if (result.isRight()) {
        toast.success('Configuração salva com sucesso!')
        onSave()
      } else if (result.isLeft()) {
        const [message] = result.value.toFormattedToast()
        toast.error(message)
      }
    } catch (error) {
      toast.dismiss(id)
      toast.error('Erro ao salvar configuração')
    } finally {
      setIsSaving(false)
    }
  }, [
    selectedDeposit,
    deposits,
    config?.configuration,
    config?.is_connected,
    companyId,
    onSave
  ])

  const depositOptions = deposits.map((deposit) => ({
    key: deposit.id,
    label: deposit.name
  }))

  return (
    <div>
      <p className="mb-4">Configuração da Integração Bling - Pedidos</p>

      <div className="space-y-4">
        <div className="rounded-lg bg-success-50 p-4">
          <p className="font-medium text-success-800">
            Integração conectada com sucesso!
          </p>
          <p className="text-small text-success-600">
            Configure o deposito padrão para sincronização de estoque.
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="mb-2 block text-small font-medium">
              Deposito Padrão
            </label>
            {isLoadingDeposits ? (
              <div className="flex items-center justify-center p-8">
                <Spinner size="lg" />
              </div>
            ) : (
              <>
                <Select
                  label="Selecione o deposito"
                  placeholder="Escolha um deposito"
                  selectedKey={selectedDeposit}
                  options={depositOptions}
                  onSelectionChange={(key) =>
                    setSelectedDeposit(key || undefined)
                  }
                />

                {totalDepositPages > 1 && (
                  <div className="mt-4 flex justify-center">
                    <Pagination
                      total={totalDepositPages}
                      page={currentDepositPage}
                      onChange={setCurrentDepositPage}
                      size="sm"
                    />
                  </div>
                )}
              </>
            )}
          </div>

          <div className="flex gap-2">
            <Button
              color="primary"
              onPress={handleSaveConfiguration}
              isLoading={isSaving}
              isDisabled={isLoadingDeposits}
            >
              Salvar Alterações
            </Button>

            <Button
              variant="flat"
              onPress={() => loadDeposits(currentDepositPage)}
              isLoading={isLoadingDeposits}
            >
              Recarregar Depositos
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
