import { useState, useCallback } from 'react'
import { toast } from 'react-toastify'

import {
  Integration,
  IntegrationStatus,
  AuthResponse,
  ProviderStatus,
  IntegrationRequestResponse
} from 'dtos/models/integrations'

import {
  GetIntegrations,
  GetIntegration,
  CreateIntegration,
  UpdateIntegration,
  ToggleIntegration,
  GetOAuthUrl,
  AuthenticateIntegration,
  GetIntegrationStatus,
  TriggerIntegrationAction
} from 'services/api'

interface CreateIntegrationData {
  name: string
  provider: string
  credentials: Record<string, unknown>
  external_id?: string
}

interface UpdateIntegrationData {
  name?: string
  credentials?: Record<string, unknown>
  external_id?: string | null
  status?: IntegrationStatus
}

export function useIntegrations(companyId: string) {
  const [integrations, setIntegrations] = useState<Integration[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchIntegrations = useCallback(
    async (options?: { provider?: string; deleted?: 'true' | 'all' }) => {
      setLoading(true)
      setError(null)

      try {
        const service = new GetIntegrations({
          company_id: companyId,
          provider: options?.provider,
          deleted: options?.deleted
        })

        const result = await service.execute()

        if (result.isRight()) {
          setIntegrations(result.value.integrations)

          return result.value.integrations
        } else {
          const [message] = result.value.toFormattedToast()
          setError(message)

          return []
        }
      } finally {
        setLoading(false)
      }
    },
    [companyId]
  )

  const getIntegration = useCallback(
    async (integrationId: string) => {
      const service = new GetIntegration({
        company_id: companyId,
        integration_id: integrationId
      })

      const result = await service.execute()

      if (result.isRight()) {
        return result.value
      } else {
        const [message] = result.value.toFormattedToast()
        toast.error(message)

        return null
      }
    },
    [companyId]
  )

  const createIntegration = useCallback(
    async (data: CreateIntegrationData) => {
      setLoading(true)

      try {
        const service = new CreateIntegration({
          company_id: companyId,
          ...data
        })

        const result = await service.execute()

        if (result.isRight()) {
          await fetchIntegrations()

          return result.value
        } else {
          const [message] = result.value.toFormattedToast()
          setError(message)
          toast.error(message)

          throw new Error(message)
        }
      } finally {
        setLoading(false)
      }
    },
    [companyId, fetchIntegrations]
  )

  const updateIntegration = useCallback(
    async (integrationId: string, data: UpdateIntegrationData) => {
      setLoading(true)

      try {
        const service = new UpdateIntegration({
          company_id: companyId,
          integration_id: integrationId,
          ...data
        })

        const result = await service.execute()

        if (result.isRight()) {
          await fetchIntegrations()

          return result.value
        } else {
          const [message] = result.value.toFormattedToast()
          setError(message)
          toast.error(message)

          throw new Error(message)
        }
      } finally {
        setLoading(false)
      }
    },
    [companyId, fetchIntegrations]
  )

  const toggleIntegration = useCallback(
    async (
      integrationId: string,
      fetchOptions?: { deleted?: 'true' | 'all' }
    ) => {
      setLoading(true)

      try {
        const service = new ToggleIntegration({
          company_id: companyId,
          integration_id: integrationId
        })

        const result = await service.execute()

        if (result.isRight()) {
          await fetchIntegrations(fetchOptions)

          return result.value
        } else {
          const [message] = result.value.toFormattedToast()
          setError(message)
          toast.error(message)

          throw new Error(message)
        }
      } finally {
        setLoading(false)
      }
    },
    [companyId, fetchIntegrations]
  )

  const getAuthUrl = useCallback(
    async (integrationId: string) => {
      const service = new GetOAuthUrl({
        company_id: companyId,
        integration_id: integrationId
      })

      const result = await service.execute()

      if (result.isRight()) {
        return result.value.oauth_url
      } else {
        const [message] = result.value.toFormattedToast()
        toast.error(message)

        return null
      }
    },
    [companyId]
  )

  const authenticate = useCallback(
    async (integrationId: string): Promise<AuthResponse | null> => {
      const service = new AuthenticateIntegration({
        company_id: companyId,
        integration_id: integrationId
      })

      const result = await service.execute()

      if (result.isRight()) {
        return result.value
      } else {
        const [message] = result.value.toFormattedToast()
        toast.error(message)

        return null
      }
    },
    [companyId]
  )

  const getStatus = useCallback(
    async (integrationId: string): Promise<ProviderStatus | null> => {
      const service = new GetIntegrationStatus({
        company_id: companyId,
        integration_id: integrationId
      })

      const result = await service.execute()

      if (result.isRight()) {
        return result.value
      } else {
        const [message] = result.value.toFormattedToast()
        toast.error(message)

        return null
      }
    },
    [companyId]
  )

  const executeRequest = useCallback(
    async (
      integrationId: string,
      action: string,
      params?: Record<string, unknown>
    ): Promise<IntegrationRequestResponse | null> => {
      const service = new TriggerIntegrationAction({
        company_id: companyId,
        integration_id: integrationId,
        action,
        params
      })

      const result = await service.execute()

      if (result.isRight()) {
        return result.value
      } else {
        const [message] = result.value.toFormattedToast()
        toast.error(message)

        return null
      }
    },
    [companyId]
  )

  const getIntegrationByProvider = useCallback(
    (provider: string) => {
      return integrations.find((i) => i.provider === provider)
    },
    [integrations]
  )

  return {
    integrations,
    loading,
    error,
    fetchIntegrations,
    getIntegration,
    getIntegrationByProvider,
    createIntegration,
    updateIntegration,
    toggleIntegration,
    getAuthUrl,
    authenticate,
    getStatus,
    executeRequest
  }
}
