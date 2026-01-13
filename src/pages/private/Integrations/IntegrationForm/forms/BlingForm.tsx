import { useCallback, useEffect, useState } from 'react'
import {
  Button,
  Spinner,
  CheckboxGroup,
  Checkbox,
  Divider
} from '@heroui/react'
import { toast } from 'react-toastify'

import { Select, Input } from 'components'
import { Integration, BlingModule } from 'dtos/models/integrations'
import { INTEGRATION_REGISTRY } from 'dtos/models/integrations/registry'
import { useIntegrations } from 'hooks/useIntegrations'

interface BlingFormProps {
  companyId: string
  integrationId: string
  integration?: Integration | null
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

interface Deposit {
  id: string
  name: string
}

export function BlingForm({
  companyId,
  integrationId,
  integration,
  onSave
}: BlingFormProps) {
  const { executeRequest, updateIntegration, createIntegration } =
    useIntegrations(companyId)

  const [currentId, setCurrentId] = useState<string>(integrationId)

  const credentials = integration?.credentials as
    | Record<string, any>
    | undefined

  // Módulos selecionados
  const [modules, setModules] = useState<BlingModule[]>(
    credentials?.modules || []
  )

  // Dados carregados da API
  const [sellers, setSellers] = useState<Seller[]>([])
  const [payments, setPayments] = useState<Payment[]>([])
  const [deposits, setDeposits] = useState<Deposit[]>([])

  // Seleções do usuário
  const [selectedSeller, setSelectedSeller] = useState<
    string | number | undefined
  >(credentials?.sellerId ? String(credentials.sellerId) : undefined)

  const [selectedPayment, setSelectedPayment] = useState<
    string | number | undefined
  >(credentials?.paymentId ? String(credentials.paymentId) : undefined)

  const [selectedDeposit, setSelectedDeposit] = useState<
    string | number | undefined
  >(credentials?.depositId ? String(credentials.depositId) : undefined)

  const [customerId, setCustomerId] = useState<string>(
    credentials?.customerId || ''
  )

  const [blingId, setBlingId] = useState<string>(credentials?.blingId || '')

  // Loading states
  const [isLoadingSellers, setIsLoadingSellers] = useState(false)
  const [isLoadingPayments, setIsLoadingPayments] = useState(false)
  const [isLoadingDeposits, setIsLoadingDeposits] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const itemsPerPage = 80

  // Verifica se precisa carregar vendedores/pagamentos (orders ou invoice)
  const needsSellerPayment =
    modules.includes('orders') || modules.includes('invoice')

  // Verifica se precisa carregar depósitos (inventory)
  const needsDeposit = modules.includes('inventory')

  const loadSellers = useCallback(async () => {
    if (!needsSellerPayment) return

    setIsLoadingSellers(true)

    const id = toast.loading('Carregando vendedores...')

    try {
      const result = await executeRequest(integrationId, 'list-sellers', {
        page: 1,
        limit: itemsPerPage
      })

      toast.dismiss(id)

      if (result?.success) {
        const sellersData = (result.data as Seller[]) || []
        setSellers(sellersData)

        if (sellersData.length === 0) {
          toast.warning('Nenhum vendedor encontrado')
        }
      }
    } catch {
      toast.dismiss(id)
      toast.error('Erro ao carregar vendedores')
    } finally {
      setIsLoadingSellers(false)
    }
  }, [integrationId, executeRequest, needsSellerPayment])

  const loadPayments = useCallback(async () => {
    if (!needsSellerPayment) return

    setIsLoadingPayments(true)

    const id = toast.loading('Carregando formas de pagamento...')

    try {
      const result = await executeRequest(integrationId, 'list-payments', {
        page: 1,
        limit: itemsPerPage
      })

      toast.dismiss(id)

      if (result?.success) {
        const paymentsData = (result.data as Payment[]) || []
        setPayments(paymentsData)

        if (paymentsData.length === 0) {
          toast.warning('Nenhuma forma de pagamento encontrada')
        }
      }
    } catch {
      toast.dismiss(id)
      toast.error('Erro ao carregar formas de pagamento')
    } finally {
      setIsLoadingPayments(false)
    }
  }, [integrationId, executeRequest, needsSellerPayment])

  const loadDeposits = useCallback(async () => {
    if (!needsDeposit) return

    setIsLoadingDeposits(true)

    const id = toast.loading('Carregando depósitos...')

    try {
      const result = await executeRequest(integrationId, 'list-deposits', {
        page: 1,
        limit: itemsPerPage
      })

      toast.dismiss(id)

      if (result?.success) {
        const depositsData = (result.data as Deposit[]) || []
        setDeposits(depositsData)

        if (depositsData.length === 0) {
          toast.warning('Nenhum depósito encontrado')
        }
      }
    } catch {
      toast.dismiss(id)
      toast.error('Erro ao carregar depósitos')
    } finally {
      setIsLoadingDeposits(false)
    }
  }, [integrationId, executeRequest, needsDeposit])

  // Carrega dados quando módulos mudam
  useEffect(() => {
    if (needsSellerPayment && sellers.length === 0) {
      loadSellers()
      loadPayments()
    }
  }, [needsSellerPayment, sellers.length, loadSellers, loadPayments])

  useEffect(() => {
    if (needsDeposit && deposits.length === 0) {
      loadDeposits()
    }
  }, [needsDeposit, deposits.length, loadDeposits])

  const handleSaveConfiguration = useCallback(async () => {
    if (modules.length === 0) {
      toast.error('Selecione pelo menos um módulo')

      return
    }

    if (!blingId.trim()) {
      toast.error('Informe o ID do Bling')

      return
    }

    // Validações por módulo
    if (needsSellerPayment) {
      if (!selectedSeller) {
        toast.error('Selecione um vendedor')

        return
      }

      if (!selectedPayment) {
        toast.error('Selecione uma forma de pagamento')

        return
      }

      if (!customerId.trim()) {
        toast.error('Informe o ID do cliente padrão')

        return
      }
    }

    if (needsDeposit && !selectedDeposit) {
      toast.error('Selecione um depósito')

      return
    }

    setIsSaving(true)

    const id = toast.loading('Salvando configuração...')

    try {
      const newCredentials: Record<string, any> = {
        ...(credentials || {}),
        modules,
        blingId: blingId.trim().toUpperCase()
      }

      // Adiciona dados de vendedor/pagamento/cliente se necessário
      if (needsSellerPayment && selectedSeller && selectedPayment) {
        const seller = sellers.find(
          (s) => String(s.id) === String(selectedSeller)
        )

        const payment = payments.find(
          (p) => String(p.id) === String(selectedPayment)
        )

        if (seller) {
          newCredentials.sellerId = seller.id
          newCredentials.sellerName = seller.name
        }

        if (payment) {
          newCredentials.paymentId = payment.id
          newCredentials.paymentName = payment.name
        }

        if (customerId.trim()) {
          newCredentials.customerId = customerId.trim()
        }
      }

      // Adiciona dados de depósito se necessário
      if (needsDeposit && selectedDeposit) {
        const deposit = deposits.find(
          (d) => String(d.id) === String(selectedDeposit)
        )

        if (deposit) {
          newCredentials.depositId = deposit.id
          newCredentials.depositName = deposit.name
        }
      }

      // Remove campos de configuração OAuth
      INTEGRATION_REGISTRY['bling'].configFields.forEach(({ key }) => {
        delete newCredentials[key]
      })

      if (!currentId) {
        const newIntegration = await createIntegration({
          name: `Bling - ${blingId.trim().toUpperCase()}`,
          provider: 'bling',
          credentials: newCredentials
        })
        setCurrentId(newIntegration.id)
      } else {
        await updateIntegration(currentId, {
          credentials: newCredentials,
          status: 'ACTIVE'
        })
      }

      toast.dismiss(id)
      toast.success('Configuração salva com sucesso!')
      onSave()
    } catch {
      toast.dismiss(id)
      toast.error('Erro ao salvar configuração')
    } finally {
      setIsSaving(false)
    }
  }, [
    modules,
    blingId,
    needsSellerPayment,
    needsDeposit,
    selectedSeller,
    selectedPayment,
    selectedDeposit,
    customerId,
    sellers,
    payments,
    deposits,
    credentials,
    currentId,
    createIntegration,
    updateIntegration,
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

  const depositOptions = deposits.map((deposit) => ({
    key: deposit.id,
    label: deposit.name
  }))

  const isLoading = isLoadingSellers || isLoadingPayments || isLoadingDeposits

  return (
    <div>
      <p className="mb-4">Configuração da Integração Bling ERP</p>

      <div className="space-y-4">
        <div className="rounded-lg bg-success-50 p-4">
          <p className="font-medium text-success-800">
            Integração conectada com sucesso!
          </p>
          <p className="text-small text-success-600">
            Selecione os módulos que deseja ativar e configure as opções de cada
            um.
          </p>
        </div>

        {/* Seleção de módulos */}
        <div>
          <label className="mb-2 block text-small font-medium">
            Módulos Ativos *
          </label>
          <CheckboxGroup
            value={modules}
            onValueChange={(values) => setModules(values as BlingModule[])}
            orientation="horizontal"
            classNames={{
              wrapper: 'gap-4'
            }}
          >
            <Checkbox value="orders">Pedidos</Checkbox>
            <Checkbox value="invoice">Notas Fiscais</Checkbox>
            <Checkbox value="inventory">Estoque</Checkbox>
          </CheckboxGroup>
        </div>

        {modules.length > 0 && (
          <>
            <Divider />

            {/* ID do Bling */}
            <div>
              <label className="mb-2 block text-small font-medium">
                ID do Bling *
              </label>
              <Input
                label="ID do Bling"
                placeholder="Ex: BREW, SMOK, etc..."
                value={blingId}
                onValueChange={setBlingId}
                description="Código curto para identificar esta integração Bling"
                isRequired
              />
            </div>

            {/* Configurações para Orders/Invoice */}
            {needsSellerPayment && (
              <>
                <Divider />
                <p className="text-small font-medium text-default-600">
                  Configurações de Pedidos / Notas Fiscais
                </p>

                <div>
                  <label className="mb-2 block text-small font-medium">
                    Vendedor Padrão *
                  </label>
                  {isLoadingSellers ? (
                    <div className="flex items-center justify-center p-8">
                      <Spinner size="lg" />
                    </div>
                  ) : (
                    <Select
                      label="Selecione o vendedor"
                      placeholder="Escolha um vendedor"
                      defaultSelectedKey={
                        credentials?.sellerId
                          ? String(credentials.sellerId)
                          : undefined
                      }
                      selectedKey={
                        selectedSeller ? String(selectedSeller) : undefined
                      }
                      options={sellerOptions}
                      onSelectionChange={(key) => {
                        setSelectedSeller(key || undefined)
                      }}
                    />
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-small font-medium">
                    Forma de Pagamento Padrão *
                  </label>
                  {isLoadingPayments ? (
                    <div className="flex items-center justify-center p-8">
                      <Spinner size="lg" />
                    </div>
                  ) : (
                    <Select
                      label="Selecione a forma de pagamento"
                      placeholder="Escolha uma forma de pagamento"
                      defaultSelectedKey={
                        credentials?.paymentId
                          ? String(credentials.paymentId)
                          : undefined
                      }
                      selectedKey={
                        selectedPayment ? String(selectedPayment) : undefined
                      }
                      options={paymentOptions}
                      onSelectionChange={(key) => {
                        setSelectedPayment(key || undefined)
                      }}
                    />
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-small font-medium">
                    ID do Cliente Padrão (Consumidor Final) *
                  </label>
                  <Input
                    label="ID do Cliente"
                    placeholder="Ex: 12345678"
                    value={customerId}
                    onValueChange={setCustomerId}
                    description="ID do cliente no Bling usado para pedidos de consumidores não identificados"
                    isRequired
                  />
                </div>
              </>
            )}

            {/* Configurações para Inventory */}
            {needsDeposit && (
              <>
                <Divider />
                <p className="text-small font-medium text-default-600">
                  Configurações de Estoque
                </p>

                <div>
                  <label className="mb-2 block text-small font-medium">
                    Depósito Padrão *
                  </label>
                  {isLoadingDeposits ? (
                    <div className="flex items-center justify-center p-8">
                      <Spinner size="lg" />
                    </div>
                  ) : (
                    <Select
                      label="Selecione o depósito"
                      placeholder="Escolha um depósito"
                      defaultSelectedKey={
                        credentials?.depositId
                          ? String(credentials.depositId)
                          : undefined
                      }
                      selectedKey={
                        selectedDeposit ? String(selectedDeposit) : undefined
                      }
                      options={depositOptions}
                      onSelectionChange={(key) => {
                        setSelectedDeposit(key || undefined)
                      }}
                    />
                  )}
                </div>
              </>
            )}
          </>
        )}

        <Divider />

        <div className="flex flex-wrap gap-2">
          <Button
            color="primary"
            onPress={handleSaveConfiguration}
            isLoading={isSaving}
            isDisabled={isLoading || modules.length === 0}
          >
            Salvar Configuração
          </Button>

          {needsSellerPayment && (
            <>
              <Button
                variant="flat"
                onPress={() => loadSellers()}
                isLoading={isLoadingSellers}
              >
                Recarregar Vendedores
              </Button>

              <Button
                variant="flat"
                onPress={() => loadPayments()}
                isLoading={isLoadingPayments}
              >
                Recarregar Pagamentos
              </Button>
            </>
          )}

          {needsDeposit && (
            <Button
              variant="flat"
              onPress={() => loadDeposits()}
              isLoading={isLoadingDeposits}
            >
              Recarregar Depósitos
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
