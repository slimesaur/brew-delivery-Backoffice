import { useState, useCallback, useEffect } from 'react'
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Input,
  useDisclosure
} from '@heroui/react'
import { MagnifyingGlassIcon, UserPlusIcon } from '@heroicons/react/24/solid'

import { Account } from 'dtos'
import { GetAccounts } from 'services/api'

import { QuickCustomerForm } from './QuickCustomerForm'

interface Props {
  isOpen: boolean
  onClose: () => void
  onOpenChange: () => void
  onSelectCustomer: (customer: Account) => void
  initialResults?: Account[]
  initialSearchTerm?: string
}

export function CustomerSearchModal({
  isOpen,
  onClose,
  onOpenChange,
  onSelectCustomer,
  initialResults = [],
  initialSearchTerm = ''
}: Props) {
  const [searchTerm, setSearchTerm] = useState(initialSearchTerm)
  const [customers, setCustomers] = useState<Account[]>(initialResults)
  const [loading, setLoading] = useState(false)

  const {
    isOpen: isQuickFormOpen,
    onOpen: onQuickFormOpen,
    onClose: onQuickFormClose,
    onOpenChange: onQuickFormOpenChange
  } = useDisclosure()

  const handleSearch = useCallback(async () => {
    if (!searchTerm.trim()) return

    setLoading(true)
    try {
      const service = new GetAccounts({
        filter: {
          phone: searchTerm,
          email: searchTerm,
          role: 'customer'
        },
        limit: 10
      })

      const result = await service.execute()

      if (result.isRight()) {
        setCustomers(result.value.data)
      }
    } finally {
      setLoading(false)
    }
  }, [searchTerm])

  const handleSelect = (customer: Account) => {
    onSelectCustomer(customer)
    onClose()
    setSearchTerm('')
    setCustomers([])
  }

  const handleQuickFormClose = (account?: Account) => {
    onQuickFormClose()

    if (account) {
      onSelectCustomer(account)
      onClose()
      setSearchTerm('')
      setCustomers([])
    }
  }

  useEffect(() => {
    if (isOpen) {
      setSearchTerm(initialSearchTerm)
      setCustomers(initialResults)
    }
  }, [isOpen, initialResults, initialSearchTerm])

  return (
    <>
      <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="3xl">
        <ModalContent>
          <ModalHeader>Buscar Cliente</ModalHeader>
          <ModalBody>
            <div className="flex flex-col gap-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Digite telefone ou e-mail"
                  value={searchTerm}
                  onValueChange={setSearchTerm}
                  startContent={<MagnifyingGlassIcon className="size-4" />}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleSearch()
                    }
                  }}
                />
                <Button
                  color="primary"
                  onPress={handleSearch}
                  isLoading={loading}
                >
                  Buscar
                </Button>
              </div>

              <div className="flex justify-end">
                <Button
                  color="success"
                  variant="flat"
                  startContent={<UserPlusIcon className="size-4" />}
                  onPress={onQuickFormOpen}
                >
                  Novo Cliente
                </Button>
              </div>

              {customers.length > 0 && (
                <div className="flex flex-col gap-2">
                  <p className="text-small text-default-500">
                    {customers.length} cliente(s) encontrado(s)
                  </p>
                  <div className="flex max-h-96 flex-col gap-2 overflow-y-auto">
                    {customers.map((customer) => (
                      <div
                        key={customer.id}
                        className="flex cursor-pointer items-center justify-between rounded-lg border p-3 hover:bg-default-100"
                        onClick={() => handleSelect(customer)}
                      >
                        <div>
                          <p className="font-semibold">{customer.name}</p>
                          <p className="text-small text-default-500">
                            {customer.phone} | {customer.email}
                          </p>
                          <p className="text-small text-default-400">
                            CPF/CNPJ: {customer.document}
                          </p>
                        </div>
                        <Button size="sm" color="primary">
                          Selecionar
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {!loading && searchTerm && customers.length === 0 && (
                <p className="py-8 text-center text-default-500">
                  Nenhum cliente encontrado
                </p>
              )}
            </div>
          </ModalBody>
          <ModalFooter>
            <Button variant="light" onPress={onClose}>
              Cancelar
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <QuickCustomerForm
        isOpen={isQuickFormOpen}
        onClose={handleQuickFormClose}
        onOpenChange={onQuickFormOpenChange}
      />
    </>
  )
}
