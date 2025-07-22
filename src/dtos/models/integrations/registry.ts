import { IntegrationType, IntegrationRegistry } from './index'

export const INTEGRATION_REGISTRY: Record<
  IntegrationType,
  IntegrationRegistry
> = {
  ifood: {
    type: 'ifood',
    name: 'iFood',
    description:
      'Integração com plataforma iFood para gerenciamento de pedidos',
    icon: '🍔',
    configFields: [
      {
        key: 'ifoodId',
        label: 'ID do iFood',
        type: 'text',
        required: true,
        placeholder: 'Digite o ID da sua loja no iFood'
      },
      {
        key: 'storeType',
        label: 'Tipo de loja',
        type: 'select',
        required: true,
        options: [
          { key: 'grocery', label: 'Mercado' },
          { key: 'food', label: 'Restaurante' }
        ]
      },
      {
        key: 'useIfoodDelivery',
        label: 'Usar delivery do iFood',
        type: 'boolean',
        required: false
      }
    ]
  },
  'foody-delivery': {
    type: 'foody-delivery',
    name: 'Foody',
    description: 'Integração com sistema Foody (legado)',
    icon: '🥘',
    configFields: [
      {
        key: 'token',
        label: 'Token do Foody',
        type: 'text',
        required: true,
        placeholder: 'Digite o token de acesso'
      },
      {
        key: 'webhook',
        label: 'Token do Webhook',
        type: 'text',
        required: true,
        placeholder: 'Digite o token de webhook'
      }
    ]
  },
  bling: {
    type: 'bling',
    name: 'Bling ERP',
    description: 'Integração com sistema de gestão Bling',
    icon: '📊',
    configFields: [
      {
        key: 'api_key',
        label: 'Chave da API',
        type: 'password',
        required: true,
        placeholder: 'Digite a chave da API do Bling'
      },
      {
        key: 'client_id',
        label: 'Client ID',
        type: 'text',
        required: true,
        placeholder: 'Digite o Client ID'
      },
      {
        key: 'client_secret',
        label: 'Client Secret',
        type: 'password',
        required: true,
        placeholder: 'Digite o Client Secret'
      }
    ]
  },
  ubereats: {
    type: 'ubereats',
    name: 'Uber Eats',
    description: 'Integração com plataforma Uber Eats',
    icon: '🚗',
    configFields: [
      {
        key: 'merchant_id',
        label: 'ID do Comerciante',
        type: 'text',
        required: true,
        placeholder: 'Digite o ID do comerciante no Uber Eats'
      },
      {
        key: 'webhook_url',
        label: 'URL do Webhook',
        type: 'url',
        required: true,
        placeholder: 'https://seu-webhook.com/ubereats'
      }
    ]
  },
  rappi: {
    type: 'rappi',
    name: 'Rappi',
    description: 'Integração com plataforma Rappi',
    icon: '🛵',
    configFields: [
      {
        key: 'store_id',
        label: 'ID da Loja',
        type: 'text',
        required: true,
        placeholder: 'Digite o ID da sua loja no Rappi'
      },
      {
        key: 'api_token',
        label: 'Token da API',
        type: 'password',
        required: true,
        placeholder: 'Digite o token de acesso da API'
      }
    ]
  }
}

export function getIntegrationConfig(
  type: IntegrationType
): IntegrationRegistry {
  return INTEGRATION_REGISTRY[type]
}

export function getAllIntegrations(): IntegrationRegistry[] {
  return Object.values(INTEGRATION_REGISTRY)
}
