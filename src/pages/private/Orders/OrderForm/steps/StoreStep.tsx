import { Button, Select as HeroSelect, SelectItem } from '@heroui/react'
import { Company } from 'dtos'

interface StoreStepProps {
  selectedCompany: Company | null
  companies: Company[]
  onSelectCompany: (company: Company) => void
  onClearCompany: () => void
}

export function StoreStep({
  selectedCompany,
  companies,
  onSelectCompany,
  onClearCompany
}: StoreStepProps) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="mb-1 text-lg font-semibold">Seleção de Loja</h2>
        <p className="text-sm text-default-500">
          Selecione a loja para criar o pedido
        </p>
      </div>

      {selectedCompany ? (
        <div className="flex items-center justify-between rounded-lg border bg-default-50 p-4">
          <div>
            <p className="font-semibold">{selectedCompany.name}</p>
            <p className="text-small text-default-500">
              {selectedCompany.cnpj}
            </p>
            <p className="text-small text-default-400">
              {selectedCompany.address}, {selectedCompany.address_number}
            </p>
          </div>
          <Button size="sm" variant="flat" onPress={onClearCompany}>
            Alterar
          </Button>
        </div>
      ) : (
        <HeroSelect
          label="Selecione a loja"
          placeholder="Digite o nome da loja"
          selectedKeys={[]}
          onSelectionChange={(keys) => {
            const key = Array.from(keys)[0] as string
            const selected = companies.find((c) => c.id === key)

            if (selected) {
              onSelectCompany(selected)
            }
          }}
        >
          {companies.map((c) => (
            <SelectItem key={c.id} value={c.id}>
              {c.name} - {c.cnpj}
            </SelectItem>
          ))}
        </HeroSelect>
      )}
    </div>
  )
}
