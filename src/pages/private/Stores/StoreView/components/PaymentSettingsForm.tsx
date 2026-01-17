import { useCallback, useMemo, useState } from 'react'
import { Card, CardBody, CardHeader, Switch } from '@heroui/react'
import { toast } from 'react-toastify'

import {
  Company,
  PaymentSettings,
  PaymentMethodConfig,
  CompanyPaymentMethod,
  PAYMENT_METHODS,
  PAYMENT_METHOD_LABELS
} from 'dtos'
import { Button, Input } from 'components'
import { UpdatePaymentSettings } from 'services/api'

interface PaymentSettingsFormProps {
  company: Company
  onUpdate: (company: Company) => void
}

const defaultConfig: PaymentMethodConfig = {
  enabled: false,
  minValue: undefined,
  maxValue: undefined
}

export function PaymentSettingsForm({
  company,
  onUpdate
}: PaymentSettingsFormProps) {
  const initialSettings = useMemo<PaymentSettings>(() => {
    return (
      company.paymentSettings || {
        methods: {},
        defaultMethod: undefined
      }
    )
  }, [company.paymentSettings])

  const [settings, setSettings] = useState<PaymentSettings>(initialSettings)
  const [saving, setSaving] = useState(false)

  const handleToggleMethod = useCallback((method: CompanyPaymentMethod) => {
    setSettings((prev) => {
      const currentConfig = prev.methods[method] || defaultConfig
      const newEnabled = !currentConfig.enabled

      return {
        ...prev,
        methods: {
          ...prev.methods,
          [method]: {
            ...currentConfig,
            enabled: newEnabled
          }
        }
      }
    })
  }, [])

  const handleMinValueChange = useCallback(
    (method: CompanyPaymentMethod, value: string) => {
      setSettings((prev) => {
        const currentConfig = prev.methods[method] || defaultConfig

        return {
          ...prev,
          methods: {
            ...prev.methods,
            [method]: {
              ...currentConfig,
              minValue: value ? parseFloat(value) : undefined
            }
          }
        }
      })
    },
    []
  )

  const handleMaxValueChange = useCallback(
    (method: CompanyPaymentMethod, value: string) => {
      setSettings((prev) => {
        const currentConfig = prev.methods[method] || defaultConfig

        return {
          ...prev,
          methods: {
            ...prev.methods,
            [method]: {
              ...currentConfig,
              maxValue: value ? parseFloat(value) : undefined
            }
          }
        }
      })
    },
    []
  )

  const handleSave = useCallback(async () => {
    setSaving(true)
    const id = toast.loading('Salvando métodos de pagamento...')

    const service = new UpdatePaymentSettings({
      company_id: company.id,
      paymentSettings: settings
    })

    const result = await service.execute()

    toast.dismiss(id)
    setSaving(false)

    if (result.isRight()) {
      toast.success('Métodos de pagamento atualizados com sucesso!')
      onUpdate({
        ...company,
        paymentSettings: result.value
      })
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
  }, [company, settings, onUpdate])

  return (
    <Card>
      <CardHeader className="flex justify-between">
        <h3 className="text-base font-medium">Métodos de Pagamento</h3>
        <Button size="sm" onPress={handleSave} isLoading={saving}>
          Salvar
        </Button>
      </CardHeader>
      <CardBody className="space-y-3">
        {PAYMENT_METHODS.map((method) => {
          const config = settings.methods[method] || defaultConfig
          const isEnabled = config.enabled

          return (
            <div
              key={method}
              className="flex flex-col gap-3 rounded-lg border border-default-200 p-3"
            >
              <div className="flex items-center gap-4">
                <Switch
                  isSelected={isEnabled}
                  onValueChange={() => handleToggleMethod(method)}
                  size="sm"
                />
                <span className="text-sm font-medium">
                  {PAYMENT_METHOD_LABELS[method]}
                </span>
              </div>

              {isEnabled && (
                <div className="ml-12 flex gap-4">
                  <Input
                    type="number"
                    label="Valor mínimo"
                    placeholder="R$ 0,00"
                    value={config.minValue?.toString() || ''}
                    onChange={(e) =>
                      handleMinValueChange(method, e.target.value)
                    }
                    size="sm"
                    className="w-40"
                  />
                  <Input
                    type="number"
                    label="Valor máximo"
                    placeholder="Sem limite"
                    value={config.maxValue?.toString() || ''}
                    onChange={(e) =>
                      handleMaxValueChange(method, e.target.value)
                    }
                    size="sm"
                    className="w-40"
                  />
                </div>
              )}
            </div>
          )
        })}
      </CardBody>
    </Card>
  )
}
