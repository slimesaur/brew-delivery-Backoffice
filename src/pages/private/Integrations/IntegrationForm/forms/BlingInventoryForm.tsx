import { useCallback, useEffect, useState } from 'react'
import { Button, Spinner } from '@heroui/react'
import { toast } from 'react-toastify'

import { Select, Input } from 'components'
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
  >()

  const [blingId, setBlingId] = useState<string>(
    config?.configuration?.blingId || ''
  )
  const [isLoadingDeposits, setIsLoadingDeposits] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const itemsPerPage = 80

  // Log config for debugging
  useEffect(() => {
    console.log(config)
  }, [config])

  const loadDeposits = useCallback(async () => {
    setIsLoadingDeposits(true)
    const id = toast.loading('Carregando formas depositos...')

    try {
      const service = new TriggerIntegrationAction({
        company_id: companyId,
        provider: 'bling-inventory',
        action: 'list-deposits',
        data: {
          page: 1,
          limit: itemsPerPage
        }
      })

      const result = await service.execute()
      toast.dismiss(id)

      if (result.isRight()) {
        const depositsData = result.value.data || []

        setDeposits(depositsData)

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
  }, [companyId])

  // Load deposits on mount
  useEffect(() => {
    loadDeposits()
  }, [loadDeposits])

  const handleSaveConfiguration = useCallback(async () => {
    if (!selectedDeposit) {
      toast.error('Selecione um depósito')

      return
    }

    if (!blingId.trim()) {
      toast.error('Informe o ID do Bling')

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
        depositName: deposit.name,
        blingId: blingId.trim().toUpperCase()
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
    blingId,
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
              ID do Bling *
            </label>
            <Input
              label="ID do Bling"
              placeholder="Ex: BREW, SMOK, etc..."
              value={blingId}
              onValueChange={setBlingId}
              description="Código curto para identificar esta integração Bling"
              isRequired
            />
          </div>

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
                  defaultSelectedKey={
                    config?.configuration?.depositId
                      ? String(config.configuration.depositId)
                      : undefined
                  }
                  selectedKey={
                    selectedDeposit ? String(selectedDeposit) : undefined
                  }
                  options={depositOptions}
                  onSelectionChange={(key) => {
                    setSelectedDeposit(key || undefined)
                  }}
                />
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
              onPress={() => loadDeposits()}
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
