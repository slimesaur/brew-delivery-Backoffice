import { useCallback } from 'react'
import { Button } from '@heroui/react'

import { Integration } from 'dtos/models/integrations'

interface DefaultIntegrationFormProps {
  companyId: string
  integrationId: string
  integrationType: string
  integration?: Integration | null
  handleTriggerAction: (action: string) => Promise<void>
}

export function DefaultIntegrationForm({
  integrationType,
  handleTriggerAction
}: DefaultIntegrationFormProps) {
  const handleListUsers = useCallback(async () => {
    await handleTriggerAction('list-users')
  }, [handleTriggerAction])

  const handleListSellers = useCallback(async () => {
    await handleTriggerAction('list-sellers')
  }, [handleTriggerAction])

  const handleSync = useCallback(async () => {
    const actionMap: Record<string, string> = {
      ifood: 'sync-orders',
      'foody-delivery': 'sync-orders',
      ubereats: 'sync-orders',
      rappi: 'sync-orders'
    }

    const action = actionMap[integrationType]

    if (action) {
      await handleTriggerAction(action)
    }
  }, [integrationType, handleTriggerAction])

  return (
    <div>
      <p className="mb-4">Integração configurada</p>

      <div className="space-y-4">
        <div className="rounded-lg bg-success-50 p-4">
          <p className="font-medium text-success-800">
            Integração conectada com sucesso!
          </p>
          <p className="text-small text-success-600">
            Agora você pode executar ações da integração.
          </p>
        </div>

        <div className="space-y-2">
          <p className="font-medium">Ações disponíveis:</p>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="flat" onPress={handleListUsers}>
              Listar Usuários
            </Button>
            <Button size="sm" variant="flat" onPress={handleListSellers}>
              Listar Vendedores
            </Button>

            {['ifood', 'foody-delivery', 'ubereats', 'rappi'].includes(
              integrationType
            ) && (
              <Button
                size="sm"
                variant="flat"
                color="primary"
                onPress={handleSync}
              >
                Sincronizar Pedidos
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
