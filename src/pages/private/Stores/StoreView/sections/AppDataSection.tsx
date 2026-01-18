import { Card, CardHeader } from '@heroui/react'

import { Company, Menu } from 'dtos'

import { OperatingHoursForm } from '../components/OperatingHoursForm'
import { PaymentSettingsForm } from '../components/PaymentSettingsForm'
import { MenuSettingsForm } from '../components/MenuSettingsForm'

interface AppDataSectionProps {
  company: Company
  menu: Menu | null
  onCompanyUpdate: (company: Company) => void
  onMenuUpdate: (menu: Menu) => void
}

export function AppDataSection({
  company,
  menu,
  onCompanyUpdate,
  onMenuUpdate
}: AppDataSectionProps) {
  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold">Dados do App</h2>
      </CardHeader>
      <div className="space-y-4 p-4 pt-0">
        <OperatingHoursForm company={company} onUpdate={onCompanyUpdate} />
        <PaymentSettingsForm company={company} onUpdate={onCompanyUpdate} />
        <MenuSettingsForm
          menu={menu}
          companyId={company.id}
          onUpdate={onMenuUpdate}
        />
      </div>
    </Card>
  )
}
