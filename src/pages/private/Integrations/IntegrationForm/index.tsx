import { useCallback, useEffect } from 'react'
import { Button, Input, Switch, Divider } from '@heroui/react'
import { toast } from 'react-toastify'
import { z } from 'zod'

import { Drawer, Select } from 'components'
import { useForm } from 'hooks'

import { ProviderConfiguration } from 'dtos/models/integrations'
import { getIntegrationConfig } from 'dtos/models/integrations/registry'

import { SaveIntegration } from 'services/api'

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

  const onSubmit = useCallback(async () => {
    const configuration: ProviderConfiguration = {
      provider: integrationType,
      is_connected: Boolean(config?.is_connected),
      configuration: values,
      connection_status: config?.is_connected ? 'Ativo' : 'Inativo'
    }

    const id = toast.loading('Atualizando integração...')

    const service = new SaveIntegration({
      ...configuration,
      company_id: companyId
    })

    const result = await service.execute()

    toast.dismiss(id)

    if (result.isRight()) {
      toast.success('Empresa atualizada com sucesso!')
      onSave()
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
  }, [integrationType, config?.is_connected, values, companyId, onSave])

  useEffect(() => {
    reset(config?.configuration || {})
  }, [config, reset])

  return (
    <Drawer
      isOpen={isOpen}
      onOpenChange={onClose}
      onClose={onClose}
      title={`Configurar ${integrationInfo.name}`}
      footer={() => (
        <div className="flex justify-end gap-2 p-4">
          <Button variant="flat" onPress={onClose}>
            Cancelar
          </Button>
          <Button color="primary" onPress={() => handleSubmit(onSubmit)()}>
            Salvar Configuração
          </Button>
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

          {/* Toggle de ativação */}
          <div className="flex items-center justify-between rounded-lg bg-content1 p-4">
            <div>
              <p>Status da Integração</p>
              <p className="text-small text-default-500">
                {config?.is_connected
                  ? 'Integração ativa e funcionando'
                  : 'Integração desativada'}
              </p>
            </div>
            <Switch isSelected={config?.is_connected} color="success" size="sm">
              {config?.is_connected ? 'Ativo' : 'Inativo'}
            </Switch>
          </div>

          <Divider />

          {/* Formulário de configuração */}
          <div className="space-y-4">
            <div>
              <p className="flex self-start">Configurações</p>

              {integrationInfo.configFields.map((field) => (
                <div key={field.key} className="mb-4">
                  {field.type === 'boolean' ? (
                    <Switch
                      isSelected={values[field.key] || false}
                      onValueChange={(checked) => setValue(field.key, checked)}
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
          </div>
        </div>
      </div>
    </Drawer>
  )
}
