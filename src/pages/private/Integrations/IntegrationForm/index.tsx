import { useCallback, useEffect, useState } from 'react'
import { Button, Input, Switch, Divider } from '@heroui/react'
import { toast } from 'react-toastify'
import { z } from 'zod'

import { Drawer, Select } from 'components'
import { useForm } from 'hooks'

import { ProviderConfiguration } from 'dtos/models/integrations'
import { getIntegrationConfig } from 'dtos/models/integrations/registry'

import {
  SaveIntegration,
  GetOAuthUrl,
  TriggerIntegrationAction
} from 'services/api'

import { getIntegrationFormComponent } from './forms'

interface IntegrationFormProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  onClose: () => void
  onSave: () => void
  integrationType: string
  companyId: string
  config?: ProviderConfiguration
}

export function IntegrationForm({
  isOpen,
  onClose,
  integrationType,
  companyId,
  config,
  onSave
}: IntegrationFormProps) {
  const integrationInfo = getIntegrationConfig(integrationType as any)
  const [currentStep, setCurrentStep] = useState(1)
  const [isConnected, setIsConnected] = useState(config?.is_connected || false)
  const [isLoadingOAuth, setIsLoadingOAuth] = useState(false)
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)

  const integrationSchema = z.object(
    integrationInfo.configFields.reduce(
      (acc, field) => {
        acc[field.key] = field.required
          ? field.type === 'boolean'
            ? z.boolean()
            : z.string().min(1)
          : field.type === 'boolean'
            ? z.boolean().optional()
            : z.string().optional()

        return acc
      },
      {} as Record<string, z.ZodTypeAny>
    )
  )

  const { values, errors, onChange, handleSubmit, setValue, reset } = useForm({
    schema: integrationSchema,
    initialValues: config?.configuration ?? {}
  })

  // Function to check if OAuth credentials have changed
  const hasCredentialsChanged = useCallback(() => {
    if (!integrationInfo.requiresOAuth || !config?.configuration) {
      return true // Always consider changed if no existing config
    }

    const currentClientId = values.clientId || ''
    const currentClientSecret = values.clientSecret || ''
    const existingClientId = config.configuration.clientId || ''
    const existingClientSecret = config.configuration.clientSecret || ''

    return (
      currentClientId !== existingClientId ||
      currentClientSecret !== existingClientSecret
    )
  }, [
    integrationInfo.requiresOAuth,
    config?.configuration,
    values.clientId,
    values.clientSecret
  ])

  const onSubmit = useCallback(async () => {
    // For OAuth integrations, check if credentials have changed
    if (integrationInfo.requiresOAuth && !hasCredentialsChanged()) {
      // No changes detected, just advance to next step
      toast.success('Avançando para próxima etapa')
      setCurrentStep(2)

      return
    }

    const configuration: ProviderConfiguration = {
      provider: integrationType,
      is_connected: Boolean(config?.is_connected),
      configuration: values,
      connection_status: config?.is_connected ? 'Ativo' : 'Inativo'
    }

    const id = toast.loading(
      integrationInfo.requiresOAuth
        ? 'Salvando credenciais...'
        : 'Atualizando integração...'
    )

    const service = new SaveIntegration({
      ...configuration,
      company_id: companyId
    })

    const result = await service.execute()

    toast.dismiss(id)

    if (result.isRight()) {
      if (integrationInfo.requiresOAuth) {
        toast.success('Credenciais salvas com sucesso!')
        setCurrentStep(2)
      } else {
        toast.success('Empresa atualizada com sucesso!')
        onSave()
      }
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
  }, [
    integrationType,
    config?.is_connected,
    values,
    companyId,
    onSave,
    integrationInfo.requiresOAuth,
    hasCredentialsChanged
  ])

  const handleConnectOAuth = useCallback(async () => {
    if (!integrationInfo.requiresOAuth) return

    setIsLoadingOAuth(true)
    const id = toast.loading('Obtendo URL de conexão...')

    const service = new GetOAuthUrl({
      company_id: companyId,
      provider: integrationType
    })

    const result = await service.execute()
    toast.dismiss(id)

    if (result.isRight()) {
      window.open(result.value.oauth_url, '_blank')
      setCurrentStep(3)
    } else if (result.isLeft()) {
      const [message] = result.value.toFormattedToast()
      toast.error(message)
    }

    setIsLoadingOAuth(false)
  }, [integrationInfo.requiresOAuth, companyId, integrationType])

  const handleTriggerAction = useCallback(
    async (action: string) => {
      const id = toast.loading('Executando ação...')

      const service = new TriggerIntegrationAction({
        company_id: companyId,
        provider: integrationType,
        action
      })

      const result = await service.execute()
      toast.dismiss(id)

      if (result.isRight()) {
        toast.success(result.value.message || 'Ação executada com sucesso!')
      } else if (result.isLeft()) {
        const [message] = result.value.toFormattedToast()
        toast.error(message)
      }
    },
    [companyId, integrationType]
  )

  // Track unsaved changes for OAuth integrations
  useEffect(() => {
    if (integrationInfo.requiresOAuth) {
      setHasUnsavedChanges(hasCredentialsChanged())
    }
  }, [integrationInfo.requiresOAuth, hasCredentialsChanged])

  useEffect(() => {
    reset(config?.configuration || {})
    setIsConnected(config?.is_connected || false)
    setCurrentStep(config?.is_connected ? 4 : 1)
  }, [config, reset])

  return (
    <Drawer
      isOpen={isOpen}
      onOpenChange={onClose}
      onClose={onClose}
      title={`Configurar ${integrationInfo.name}`}
      footer={() => (
        <div className="flex justify-between gap-2 p-4">
          <div>
            {integrationInfo.requiresOAuth && currentStep > 1 && (
              <Button
                variant="flat"
                onPress={() => setCurrentStep(Math.max(1, currentStep - 1))}
              >
                Voltar
              </Button>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="flat" onPress={onClose}>
              Cancelar
            </Button>
            {integrationInfo.requiresOAuth ? (
              currentStep === 1 ? (
                <Button
                  color="primary"
                  onPress={() => handleSubmit(onSubmit)()}
                >
                  {hasUnsavedChanges ? 'Salvar Credenciais' : 'Avançar'}
                </Button>
              ) : currentStep === 2 ? (
                <Button
                  color="primary"
                  onPress={handleConnectOAuth}
                  isLoading={isLoadingOAuth}
                >
                  Conectar via OAuth
                </Button>
              ) : currentStep === 3 ? (
                <Button color="success" onPress={() => setCurrentStep(4)}>
                  Confirmar Conexão
                </Button>
              ) : null
            ) : (
              <Button color="primary" onPress={() => handleSubmit(onSubmit)()}>
                Salvar Configuração
              </Button>
            )}
          </div>
        </div>
      )}
    >
      <div className="flex h-full flex-col">
        <div className="flex-1 space-y-6 p-1">
          {/* Header da integração */}
          <div className="flex items-center gap-3 rounded-lg bg-content2 p-4">
            <div className="text-3xl">{integrationInfo.icon}</div>
            <div>
              <h3 className="text-medium font-semibold">
                {integrationInfo.name}
              </h3>
              <p className="text-small text-default-500">
                {integrationInfo.description}
              </p>
            </div>
          </div>

          {/* Status e Steps */}
          <div className="flex items-center justify-between rounded-lg bg-content1 p-4">
            <div>
              <p>Status da Integração</p>
              <p className="text-small text-default-500">
                {isConnected
                  ? 'Integração ativa e funcionando'
                  : 'Integração desativada'}
              </p>
            </div>
            <div className="flex items-center gap-4">
              {integrationInfo.requiresOAuth && (
                <div className="flex items-center gap-2">
                  <span className="text-small text-default-500">
                    Passo {currentStep} de 4
                  </span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map((step) => (
                      <div
                        key={step}
                        className={`h-2 w-8 rounded-full ${
                          step <= currentStep ? 'bg-primary' : 'bg-default-200'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              )}
              <Switch isSelected={isConnected} color="success" size="sm">
                {isConnected ? 'Ativo' : 'Inativo'}
              </Switch>
            </div>
          </div>

          <Divider />

          {/* Conteúdo baseado no step */}
          <div className="space-y-4">
            {integrationInfo.requiresOAuth ? (
              <div>
                {currentStep === 1 && (
                  <div>
                    <p className="mb-4">Passo 1: Configure suas credenciais</p>
                    {integrationInfo.configFields.map((field) => (
                      <div key={field.key} className="mb-4">
                        <Input
                          name={field.key}
                          label={field.label}
                          placeholder={field.placeholder}
                          type={field.type === 'password' ? 'password' : 'text'}
                          variant="bordered"
                          isRequired={field.required}
                          value={values[field.key] || ''}
                          onChange={onChange(field.key)}
                          errorMessage={errors[field.key]}
                          isInvalid={!!errors[field.key]}
                        />
                      </div>
                    ))}
                  </div>
                )}
                {currentStep === 2 && (
                  <div className="py-8 text-center">
                    <p className="mb-4">
                      Passo 2: Credenciais salvas com sucesso!
                    </p>
                    <p className="mb-6 text-small text-default-500">
                      Agora você pode conectar sua conta {integrationInfo.name}{' '}
                      via OAuth.
                    </p>
                    <div className="mb-4 text-6xl">✓</div>
                  </div>
                )}
                {currentStep === 3 && (
                  <div className="py-8 text-center">
                    <p className="mb-4">Passo 3: Aguardando conexão OAuth</p>
                    <p className="mb-6 text-small text-default-500">
                      Uma nova janela foi aberta para autenticação. Após
                      completar a autenticação, clique em &quot;Confirmar
                      Conexão&quot;.
                    </p>
                    <div className="mb-4 text-6xl">🔄</div>
                  </div>
                )}
                {currentStep === 4 &&
                  (() => {
                    const IntegrationFormComponent =
                      getIntegrationFormComponent(integrationType)

                    return (
                      <IntegrationFormComponent
                        companyId={companyId}
                        integrationType={integrationType}
                        config={config}
                        onSave={onSave}
                        handleTriggerAction={handleTriggerAction}
                      />
                    )
                  })()}
              </div>
            ) : (
              <div>
                <p className="flex self-start">Configurações</p>
                {integrationInfo.configFields.map((field) => (
                  <div key={field.key} className="mb-4">
                    {field.type === 'boolean' ? (
                      <Switch
                        isSelected={values[field.key] || false}
                        onValueChange={(checked) =>
                          setValue(field.key, checked)
                        }
                      >
                        {field.label}
                      </Switch>
                    ) : field.type === 'select' ? (
                      <Select
                        isRequired={field.required}
                        name={field.key}
                        options={field.options}
                        label={field.label}
                        description={field.placeholder}
                        defaultInputValue={config?.configuration[field.key]}
                        onSelectionChange={(key) =>
                          setValue(field.key, String(key || ''))
                        }
                      />
                    ) : (
                      <Input
                        name={field.key}
                        label={field.label}
                        placeholder={field.placeholder}
                        type={field.type === 'password' ? 'password' : 'text'}
                        variant="bordered"
                        isRequired={field.required}
                        value={values[field.key] || ''}
                        onChange={onChange(field.key)}
                        errorMessage={errors[field.key]}
                        isInvalid={!!errors[field.key]}
                      />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Drawer>
  )
}
