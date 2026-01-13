import { useCallback, useState } from 'react'
import { Button, Switch, Divider } from '@heroui/react'
import { toast } from 'react-toastify'

import { Select, Input } from 'components'
import { Integration, OpenDeliveryCode } from 'dtos/models/integrations'
import { useIntegrations } from 'hooks/useIntegrations'

interface OpenDeliveryFormProps {
  companyId: string
  integrationId: string
  integration?: Integration | null
  onSave: () => void
  handleTriggerAction: (action: string) => Promise<void>
}

const CODE_OPTIONS = [
  { key: 'keeta', label: 'Keeta' },
  { key: '99', label: '99 Food' },
  { key: 'opendelivery', label: 'OpenDelivery' }
]

export function OpenDeliveryForm({
  companyId,
  integrationId,
  integration,
  onSave,
  handleTriggerAction
}: OpenDeliveryFormProps) {
  const { updateIntegration, createIntegration } = useIntegrations(companyId)

  const [currentId, setCurrentId] = useState<string>(integrationId)

  const credentials = integration?.credentials as
    | Record<string, any>
    | undefined

  // Estados dos campos
  const [code, setCode] = useState<OpenDeliveryCode>(
    credentials?.code || 'opendelivery'
  )

  const [merchantId, setMerchantId] = useState<string>(
    credentials?.merchantId || ''
  )

  const [useProviderDelivery, setUseProviderDelivery] = useState<boolean>(
    credentials?.useProviderDelivery || false
  )
  const [clientId, setClientId] = useState<string>(credentials?.clientId || '')

  const [clientSecret, setClientSecret] = useState<string>(
    credentials?.clientSecret || ''
  )
  const [baseUrl, setBaseUrl] = useState<string>(credentials?.baseUrl || '')

  const [isSaving, setIsSaving] = useState(false)

  const needsOAuthFields = code === 'opendelivery'

  const handleSaveConfiguration = useCallback(async () => {
    if (!merchantId.trim()) {
      toast.error('Informe o ID da Loja (Merchant ID)')

      return
    }

    if (needsOAuthFields) {
      if (!clientId.trim()) {
        toast.error('Informe o Client ID')

        return
      }

      if (!clientSecret.trim()) {
        toast.error('Informe o Client Secret')

        return
      }

      if (!baseUrl.trim()) {
        toast.error('Informe a URL Base da API')

        return
      }
    }

    setIsSaving(true)

    const id = toast.loading('Salvando configuração...')

    try {
      const newCredentials: Record<string, any> = {
        code,
        merchantId: merchantId.trim(),
        useProviderDelivery
      }

      if (needsOAuthFields) {
        newCredentials.clientId = clientId.trim()
        newCredentials.clientSecret = clientSecret.trim()
        newCredentials.baseUrl = baseUrl.trim()
      }

      if (!currentId) {
        const newIntegration = await createIntegration({
          name: `OpenDelivery - ${code}`,
          provider: 'opendelivery',
          credentials: newCredentials
        })
        setCurrentId(newIntegration.id)
      } else {
        await updateIntegration(currentId, {
          credentials: newCredentials
        })
      }

      toast.dismiss(id)
      toast.success('Configuração salva com sucesso!')
      onSave()
    } catch (err) {
      toast.dismiss(id)
      toast.error('Erro ao salvar configuração')
    } finally {
      setIsSaving(false)
    }
  }, [
    code,
    merchantId,
    useProviderDelivery,
    needsOAuthFields,
    clientId,
    clientSecret,
    baseUrl,
    currentId,
    createIntegration,
    updateIntegration,
    onSave
  ])

  const handleMerchantOnboarding = useCallback(async () => {
    await handleTriggerAction('merchant-onboarding')
  }, [handleTriggerAction])

  return (
    <div>
      <p className="mb-4">Configuração da Integração OpenDelivery</p>

      <div className="space-y-4">
        {/* Tipo de Integração */}
        <div>
          <label className="mb-2 block text-small font-medium">
            Tipo de Integração *
          </label>
          <Select
            label="Selecione o tipo"
            placeholder="Escolha o tipo de integração"
            defaultSelectedKey={code}
            selectedKey={code}
            options={CODE_OPTIONS}
            onSelectionChange={(key) => {
              if (key) {
                setCode(key as OpenDeliveryCode)
              }
            }}
          />
        </div>

        {/* ID da Loja */}
        <div>
          <label className="mb-2 block text-small font-medium">
            ID da Loja (Merchant ID) *
          </label>
          <Input
            label="Merchant ID"
            placeholder="Digite o ID da sua loja"
            value={merchantId}
            onValueChange={setMerchantId}
            isRequired
          />
        </div>

        {/* Usar entrega do provedor */}
        <div>
          <Switch
            isSelected={useProviderDelivery}
            onValueChange={setUseProviderDelivery}
          >
            Usar entrega do provedor
          </Switch>
        </div>

        {/* Campos condicionais para OpenDelivery */}
        {needsOAuthFields && (
          <>
            <Divider />
            <p className="text-small font-medium text-default-600">
              Credenciais OAuth (obrigatório para OpenDelivery)
            </p>

            <div>
              <label className="mb-2 block text-small font-medium">
                Client ID *
              </label>
              <Input
                label="Client ID"
                placeholder="Digite o Client ID"
                value={clientId}
                onValueChange={setClientId}
                isRequired
              />
            </div>

            <div>
              <label className="mb-2 block text-small font-medium">
                Client Secret *
              </label>
              <Input
                label="Client Secret"
                placeholder="Digite o Client Secret"
                type="password"
                value={clientSecret}
                onValueChange={setClientSecret}
                isRequired
              />
            </div>

            <div>
              <label className="mb-2 block text-small font-medium">
                URL Base da API *
              </label>
              <Input
                label="URL Base"
                placeholder="https://api.provider.com"
                value={baseUrl}
                onValueChange={setBaseUrl}
                isRequired
              />
            </div>
          </>
        )}

        <Divider />

        <div className="flex flex-wrap gap-2">
          <Button
            color="primary"
            onPress={handleSaveConfiguration}
            isLoading={isSaving}
          >
            Salvar Configuração
          </Button>

          <Button
            variant="flat"
            color="secondary"
            onPress={handleMerchantOnboarding}
          >
            Iniciar Onboarding
          </Button>
        </div>
      </div>
    </div>
  )
}
