import { Card, CardHeader } from '@heroui/react'

import { Company, Storefront } from 'dtos'

import { OperatingHoursForm } from '../components/OperatingHoursForm'
import { PaymentSettingsForm } from '../components/PaymentSettingsForm'
import { StorefrontSettingsForm } from '../components/StorefrontSettingsForm'

interface AppDataSectionProps {
  company: Company
  storefront: Storefront | null
  onCompanyUpdate: (company: Company) => void
  onStorefrontUpdate: (storefront: Storefront) => void
}

export function AppDataSection({
  company,
  storefront,
  onCompanyUpdate,
  onStorefrontUpdate
}: AppDataSectionProps) {
  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold">Dados do App</h2>
      </CardHeader>
      <div className="space-y-4 p-4 pt-0">
        <OperatingHoursForm company={company} onUpdate={onCompanyUpdate} />
        <PaymentSettingsForm company={company} onUpdate={onCompanyUpdate} />
        <StorefrontSettingsForm
          storefront={storefront}
          companyId={company.id}
          onUpdate={onStorefrontUpdate}
        />
      </div>
    </Card>
  )
}
