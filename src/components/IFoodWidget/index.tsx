import { useEffect, useState, useRef } from 'react'
import { toast } from 'react-toastify'

import { useAuth } from 'context/auth'
import { GetIntegrations } from 'services/api/routers/integrations'
import { IFoodCredentials } from 'dtos/models/integrations'

declare global {
  interface Window {
    iFoodWidget: {
      init: (config: { widgetId: string; merchantIds: string[] }) => void
      show: () => void
      hide: () => void
      ready: Promise<void>
    }
  }
}

export function IFoodWidget() {
  const { loggedIn, user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [merchantIds, setMerchantIds] = useState<string[]>([])
  const initTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    const addLightToWrapper = () => {
      const wrapper = document.querySelector('.embeddables-focus-wrapper')

      if (wrapper && !wrapper.classList.contains('light')) {
        wrapper.classList.add('light')
      }
    }

    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === 1) {
            // Check if the added node is the wrapper
            if (
              node instanceof HTMLElement &&
              node.classList?.contains('embeddables-focus-wrapper')
            ) {
              node.classList.add('light')
            }

            // Also check children
            if (node instanceof HTMLElement) {
              const wrapper = node.querySelector('.embeddables-focus-wrapper')

              if (wrapper) {
                wrapper.classList.add('light')
              }
            }
          }
        })
      })
    })

    observer.observe(document.body, {
      childList: true,
      subtree: true
    })

    addLightToWrapper()

    return () => {
      observer.disconnect()
    }
  }, [])

  useEffect(() => {
    const fetchMerchantIds = async () => {
      if (!loggedIn || !user?.company_id) {
        setLoading(false)

        return
      }

      try {
        const service = new GetIntegrations({
          company_id: user.company_id,
          provider: 'ifood'
        })

        const result = await service.execute()

        if (result.isRight()) {
          const ids = result.value.integrations
            .filter(
              (integration) =>
                integration.is_active &&
                integration.status === 'ACTIVE' &&
                (integration.credentials as unknown as IFoodCredentials)
                  ?.ifoodId
            )
            .map(
              (integration) =>
                (integration.credentials as unknown as IFoodCredentials).ifoodId
            )
            .slice(0, 10) // Máximo de 10 merchant IDs

          setMerchantIds(ids)
        } else if (result.isLeft()) {
          const [message] = result.value.toFormattedToast()
          toast.error(`Erro ao carregar integrações do iFood: ${message}`)
        }
      } catch (error) {
        console.error('Error fetching iFood integrations:', error)
        toast.error('Erro ao carregar integrações do iFood')
      } finally {
        setLoading(false)
      }
    }

    void fetchMerchantIds()
  }, [loggedIn, user?.company_id])

  // Initialize/reinitialize widget when merchantIds change
  useEffect(() => {
    if (!loggedIn || loading || merchantIds.length === 0) {
      return
    }

    if (initTimeoutRef.current) {
      clearTimeout(initTimeoutRef.current)
    }

    const attemptInit = async () => {
      if (window.iFoodWidget && typeof window.iFoodWidget.init === 'function') {
        try {
          console.log(
            'Initializing iFood widget with merchantIds:',
            merchantIds
          )

          window.iFoodWidget.init({
            widgetId: '833618ab-67f1-454f-9b39-96089ac0ac5c',
            merchantIds: merchantIds
          })

          await window.iFoodWidget.ready

          window.iFoodWidget.show()

          if (initTimeoutRef.current) {
            clearTimeout(initTimeoutRef.current)
          }

          console.log('iFood widget initialized successfully')
        } catch (error) {
          console.error('Error initializing iFood widget:', error)
          toast.error('Erro ao inicializar widget do iFood')
        }
      } else {
        console.log('Widget not ready, retrying...')
        initTimeoutRef.current = setTimeout(attemptInit, 100)
      }
    }

    attemptInit()

    return () => {
      if (initTimeoutRef.current) {
        clearTimeout(initTimeoutRef.current)
      }
    }
  }, [loggedIn, loading, merchantIds])

  return null
}
