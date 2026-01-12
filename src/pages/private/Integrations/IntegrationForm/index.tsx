import { useCallback, useEffect, useState } from 'react'
import { Button, Input, Switch, Divider } from '@heroui/react'
import { toast } from 'react-toastify'
import { z } from 'zod'

import { Drawer, Select } from 'components'
import { useForm } from 'hooks'
import { useIntegrations } from 'hooks/useIntegrations'

import { Integration } from 'dtos/models/integrations'
import { getIntegrationConfig } from 'dtos/models/integrations/registry'

import { getIntegrationFormComponent, OpenDeliveryForm } from './forms'

interface IntegrationFormProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  onClose: () => void
  onSave: () => void
  integrationType: string
  companyId: string
  integration?: Integration | null
}

export function IntegrationForm({
  isOpen,
  onClose,
  integrationType,
  companyId,
  integration,
  onSave
}: IntegrationFormProps) {
  const integrationInfo = getIntegrationConfig(integrationType as any)

  const {
    createIntegration,
    updateIntegration,
    getAuthUrl,
    authenticate,
    executeRequest
  } = useIntegrations(companyId)

  const [currentStep, setCurrentStep] = useState(1)

  const [currentIntegrationId, setCurrentIntegrationId] = useState<
    string | null
  >(integration?.id || null)

  const [isConnected, setIsConnected] = useState(
    integration?.is_active || false
  )
  const [isLoadingOAuth, setIsLoadingOAuth] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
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
    initialValues: (integration?.credentials as Record<string, any>) ?? {}
  })

  const hasCredentialsChanged = useCallback(() => {
    if (!integrationInfo.requiresOAuth || !integration?.credentials) {
      return true
    }

    const currentClientId = values.clientId || ''
    const currentClientSecret = values.clientSecret || ''

    const existingClientId = (integration.credentials as any).clientId || ''

    const existingClientSecret =
      (integration.credentials as any).clientSecret || ''

    return (
      currentClientId !== existingClientId ||
      currentClientSecret !== existingClientSecret
    )
  }, [
    integrationInfo.requiresOAuth,
    integration?.credentials,
    values.clientId,
    values.clientSecret
  ])

  const onSubmit = useCallback(async () => {
    if (integrationInfo.requiresOAuth && !hasCredentialsChanged()) {
      toast.success('Avançando para próxima etapa')
      setCurrentStep(2)

      return
    }

    setIsSaving(true)

    const id = toast.loading(
      integrationInfo.requiresOAuth
        ? 'Salvando credenciais...'
        : 'Atualizando integração...'
    )

    try {
      if (integration?.id) {
        await updateIntegration(integration.id, {
          name: values.name,
          credentials: values
        })
        setCurrentIntegrationId(integration.id)
      } else {
        const newIntegration = await createIntegration({
          name:
            values.name ||
            `${integrationInfo.name} - ${new Date().toLocaleDateString(
              'pt-BR'
            )}`,
          provider: integrationType,
          credentials: values
        })
        setCurrentIntegrationId(newIntegration.id)
      }

      toast.dismiss(id)

      if (integrationInfo.requiresOAuth) {
        toast.success('Credenciais salvas com sucesso!')
        setCurrentStep(2)
      } else {
        toast.success('Integração atualizada com sucesso!')
        onSave()
      }
    } catch {
      toast.dismiss(id)
    } finally {
      setIsSaving(false)
    }
  }, [
    integrationType,
    integration?.id,
    values,
    onSave,
    integrationInfo.requiresOAuth,
    integrationInfo.name,
    hasCredentialsChanged,
    createIntegration,
    updateIntegration
  ])

  const handleConnectOAuth = useCallback(async () => {
    if (!integrationInfo.requiresOAuth || !currentIntegrationId) return

    setIsLoadingOAuth(true)
    const id = toast.loading('Obtendo URL de conexão...')

    try {
      const oauthUrl = await getAuthUrl(currentIntegrationId)
      toast.dismiss(id)

      if (oauthUrl) {
        window.open(oauthUrl, '_blank')
        setCurrentStep(3)
      }
    } finally {
      toast.dismiss(id)
      setIsLoadingOAuth(false)
    }
  }, [integrationInfo.requiresOAuth, currentIntegrationId, getAuthUrl])

  const handleConfirmOAuth = useCallback(async () => {
    if (!currentIntegrationId) return

    const id = toast.loading('Verificando autenticação...')

    try {
      const result = await authenticate(currentIntegrationId)
      toast.dismiss(id)

      if (result?.success) {
        toast.success('Autenticação confirmada!')
        setIsConnected(true)
        setCurrentStep(4)
      } else {
        toast.error('Falha na autenticação. Tente novamente.')
      }
    } finally {
      toast.dismiss(id)
    }
  }, [currentIntegrationId, authenticate])

  const handleTriggerAction = useCallback(
    async (action: string) => {
      if (!currentIntegrationId) return

      const id = toast.loading('Executando ação...')

      try {
        const result = await executeRequest(currentIntegrationId, action)
        toast.dismiss(id)

        if (result?.success) {
          toast.success('Ação executada com sucesso!')
        }
      } finally {
        toast.dismiss(id)
      }
    },
    [currentIntegrationId, executeRequest]
  )

  useEffect(() => {
    if (integrationInfo.requiresOAuth) {
      setHasUnsavedChanges(hasCredentialsChanged())
    }
  }, [integrationInfo.requiresOAuth, hasCredentialsChanged])

  useEffect(() => {
    reset((integration?.credentials as Record<string, any>) || {})
    setIsConnected(integration?.is_active || false)
    setCurrentIntegrationId(integration?.id || null)
    setCurrentStep(integration?.is_active ? 4 : 1)
  }, [integration, reset])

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
                  isLoading={isSaving}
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
                <Button color="success" onPress={handleConfirmOAuth}>
                  Confirmar Conexão
                </Button>
              ) : null
            ) : (
              <Button
                color="primary"
                onPress={() => handleSubmit(onSubmit)()}
                isLoading={isSaving}
              >
                Salvar Configuração
              </Button>
            )}
          </div>
        </div>
      )}
    >
      <div className="flex h-full flex-col">
        <div className="flex-1 space-y-6 p-1">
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

          <div className="space-y-4">
            <p className="flex self-start">Nome da integração</p>
            <div className="mb-4">
              <Input
                name="name"
                label="Nome da integração"
                placeholder="Ex: iFood loja 2"
                type="text"
                variant="bordered"
                isRequired={false}
                value={values.name}
                onChange={onChange('name')}
                errorMessage={errors['name']}
                isInvalid={!!errors['name']}
              />
            </div>
          </div>

          <Divider />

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
                  currentIntegrationId &&
                  (() => {
                    const IntegrationFormComponent =
                      getIntegrationFormComponent(integrationType)

                    return (
                      <IntegrationFormComponent
                        companyId={companyId}
                        integrationId={currentIntegrationId}
                        integrationType={integrationType}
                        integration={integration}
                        onSave={onSave}
                        handleTriggerAction={handleTriggerAction}
                      />
                    )
                  })()}
              </div>
            ) : integrationType === 'opendelivery' ? (
              <OpenDeliveryForm
                companyId={companyId}
                integrationId={currentIntegrationId || ''}
                integration={integration}
                onSave={onSave}
                handleTriggerAction={handleTriggerAction}
              />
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
                        defaultInputValue={
                          (integration?.credentials as any)?.[field.key]
                        }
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
