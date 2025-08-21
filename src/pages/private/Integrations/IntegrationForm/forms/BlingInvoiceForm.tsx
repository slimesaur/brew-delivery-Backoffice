import { useCallback, useEffect, useState } from 'react'
import { Button, Pagination, Spinner } from '@heroui/react'
import { toast } from 'react-toastify'

import { Select } from 'components'
import { ProviderConfiguration } from 'dtos/models/integrations'
import { INTEGRATION_REGISTRY } from 'dtos/models/integrations/registry'
import { TriggerIntegrationAction, SaveIntegration } from 'services/api'

interface BlingInvoiceFormProps {
  companyId: string
  config?: ProviderConfiguration
  onSave: () => void
}

interface Seller {
  id: string
  name: string
}

interface Payment {
  id: string
  name: string
}

export function BlingInvoiceForm({
  companyId,
  config,
  onSave
}: BlingInvoiceFormProps) {
  const [sellers, setSellers] = useState<Seller[]>([])
  const [payments, setPayments] = useState<Payment[]>([])

  const [selectedSeller, setSelectedSeller] = useState<
    string | number | undefined
  >(config?.configuration?.sellerId)

  const [selectedPayment, setSelectedPayment] = useState<
    string | number | undefined
  >(config?.configuration?.paymentId)
  const [isLoadingSellers, setIsLoadingSellers] = useState(false)
  const [isLoadingPayments, setIsLoadingPayments] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [currentPaymentPage, setCurrentPaymentPage] = useState(1)
  const [totalPaymentPages, setTotalPaymentPages] = useState(1)

  const itemsPerPage = 10

  // Initialize selected seller and payment from config
  useEffect(() => {
    if (config?.configuration?.sellerId) {
      setSelectedSeller(config.configuration.sellerId)
    }

    if (config?.configuration?.paymentId) {
      setSelectedPayment(config.configuration.paymentId)
    }
  }, [config])

  const loadSellers = useCallback(
    async (page: number = 1) => {
      setIsLoadingSellers(true)

      const id = toast.loading('Carregando vendedores...')

      try {
        const service = new TriggerIntegrationAction({
          company_id: companyId,
          provider: 'bling-invoice',
          action: 'list-sellers',
          data: {
            page,
            limit: itemsPerPage
          }
        })

        const result = await service.execute()
        toast.dismiss(id)

        if (result.isRight()) {
          const sellersData = result.value.data || []
          const total = sellersData || 0

          setSellers(sellersData)
          setTotalPages(Math.ceil(total / itemsPerPage))

          if (sellersData.length === 0) {
            toast.warning('Nenhum vendedor encontrado')
          }
        } else if (result.isLeft()) {
          const [message] = result.value.toFormattedToast()
          toast.error(message)
        }
      } catch (error) {
        toast.dismiss(id)
        toast.error('Erro ao carregar vendedores')
      } finally {
        setIsLoadingSellers(false)
      }
    },
    [companyId]
  )

  const loadPayments = useCallback(
    async (page: number = 1) => {
      setIsLoadingPayments(true)
      const id = toast.loading('Carregando formas de pagamento...')

      try {
        const service = new TriggerIntegrationAction({
          company_id: companyId,
          provider: 'bling-invoice',
          action: 'list-payments',
          data: {
            page,
            limit: itemsPerPage
          }
        })

        const result = await service.execute()
        toast.dismiss(id)

        if (result.isRight()) {
          const paymentsData = result.value.data || []
          const total = paymentsData || 0

          setPayments(paymentsData)
          setTotalPaymentPages(Math.ceil(total / itemsPerPage))

          if (paymentsData.length === 0) {
            toast.warning('Nenhuma forma de pagamento encontrada')
          }
        } else if (result.isLeft()) {
          const [message] = result.value.toFormattedToast()
          toast.error(message)
        }
      } catch (error) {
        toast.dismiss(id)
        toast.error('Erro ao carregar formas de pagamento')
      } finally {
        setIsLoadingPayments(false)
      }
    },
    [companyId]
  )

  // Load sellers on mount and page change
  useEffect(() => {
    loadSellers(currentPage)
  }, [currentPage, loadSellers])

  // Load payments on mount and page change
  useEffect(() => {
    loadPayments(currentPaymentPage)
  }, [currentPaymentPage, loadPayments])

  const handleSaveConfiguration = useCallback(async () => {
    if (!selectedSeller) {
      toast.error('Selecione um vendedor')

      return
    }

    if (!selectedPayment) {
      toast.error('Selecione uma forma de pagamento')

      return
    }

    setIsSaving(true)

    const id = toast.loading('Salvando configuração...')

    try {
      const seller = sellers.find(
        (s) => String(s.id) === String(selectedSeller)
      )!

      const payment = payments.find(
        (p) => String(p.id) === String(selectedPayment)
      )!

      const configuration: Record<string, any> = {
        ...config?.configuration,
        sellerId: seller.id,
        sellerName: seller.name,
        paymentId: payment.id,
        paymentName: payment.name
      }

      INTEGRATION_REGISTRY['bling-invoice'].configFields.forEach(({ key }) => {
        delete configuration[key]
      })

      const service = new SaveIntegration({
        company_id: companyId,
        provider: 'bling-invoice',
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
    selectedSeller,
    selectedPayment,
    sellers,
    payments,
    config?.configuration,
    config?.is_connected,
    companyId,
    onSave
  ])

  const sellerOptions = sellers.map((seller) => ({
    key: seller.id,
    label: seller.name
  }))

  const paymentOptions = payments.map((payment) => ({
    key: payment.id,
    label: payment.name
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
            Configure o vendedor e forma de pagamento padrão para sincronização
            de pedidos.
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="mb-2 block text-small font-medium">
              Vendedor Padrão
            </label>
            {isLoadingSellers ? (
              <div className="flex items-center justify-center p-8">
                <Spinner size="lg" />
              </div>
            ) : (
              <>
                <Select
                  label="Selecione o vendedor"
                  placeholder="Escolha um vendedor"
                  selectedKey={selectedSeller}
                  options={sellerOptions}
                  onSelectionChange={(key) =>
                    setSelectedSeller(key || undefined)
                  }
                />

                {totalPages > 1 && (
                  <div className="mt-4 flex justify-center">
                    <Pagination
                      total={totalPages}
                      page={currentPage}
                      onChange={setCurrentPage}
                      size="sm"
                    />
                  </div>
                )}
              </>
            )}
          </div>

          <div>
            <label className="mb-2 block text-small font-medium">
              Forma de Pagamento Padrão
            </label>
            {isLoadingPayments ? (
              <div className="flex items-center justify-center p-8">
                <Spinner size="lg" />
              </div>
            ) : (
              <>
                <Select
                  label="Selecione a forma de pagamento"
                  placeholder="Escolha uma forma de pagamento"
                  selectedKey={selectedPayment}
                  options={paymentOptions}
                  onSelectionChange={(key) =>
                    setSelectedPayment(key || undefined)
                  }
                />

                {totalPaymentPages > 1 && (
                  <div className="mt-4 flex justify-center">
                    <Pagination
                      total={totalPaymentPages}
                      page={currentPaymentPage}
                      onChange={setCurrentPaymentPage}
                      size="sm"
                    />
                  </div>
                )}
              </>
            )}
          </div>

          <div className="flex gap-2">
            <Button
              color="primary"
              onPress={handleSaveConfiguration}
              isLoading={isSaving}
              isDisabled={isLoadingSellers || isLoadingPayments}
            >
              Salvar Alterações
            </Button>

            <Button
              variant="flat"
              onPress={() => loadSellers(currentPage)}
              isLoading={isLoadingSellers}
            >
              Recarregar Vendedores
            </Button>

            <Button
              variant="flat"
              onPress={() => loadPayments(currentPaymentPage)}
              isLoading={isLoadingPayments}
            >
              Recarregar Formas de Pagamento
            </Button>
          </div>
        </div>

        {/* <div className="border-t pt-4">
          <p className="mb-3 font-medium">Ações Disponíveis:</p>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="flat"
              color="primary"
              onPress={handleSync}
            >
              Sincronizar Pedidos
            </Button>
          </div>
        </div> */}
      </div>
    </div>
  )
}
