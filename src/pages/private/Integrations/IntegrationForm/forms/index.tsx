import { ComponentType } from 'react'
import { ProviderConfiguration } from 'dtos/models/integrations'

import { BlingOrdersForm } from './BlingOrdersForm'
import { BlingInvoiceForm } from './BlingInvoiceForm'
import { BlingInventoryForm } from './BlingInventoryForm'
import { DefaultIntegrationForm } from './DefaultIntegrationForm'

export interface IntegrationFormProps {
  companyId: string
  integrationType: string
  config?: ProviderConfiguration
  onSave: () => void
  handleTriggerAction: (action: string) => Promise<void>
}

// Mapper of integration types to their specific form components
const INTEGRATION_FORMS_MAP: Record<
  string,
  ComponentType<IntegrationFormProps>
> = {
  'bling-orders': BlingOrdersForm as ComponentType<IntegrationFormProps>,
  'bling-invoice': BlingInvoiceForm as ComponentType<IntegrationFormProps>,
  'bling-inventory': BlingInventoryForm as ComponentType<IntegrationFormProps>,
  default: DefaultIntegrationForm
}

/**
 * Get the appropriate form component for a specific integration type
 * Falls back to DefaultIntegrationForm if no specific form is found
 */
export function getIntegrationFormComponent(
  integrationType: string
): ComponentType<IntegrationFormProps> {
  return (
    INTEGRATION_FORMS_MAP[integrationType] || INTEGRATION_FORMS_MAP['default']
  )
}

export { BlingOrdersForm } from './BlingOrdersForm'
export { BlingInventoryForm } from './BlingInventoryForm'
export { DefaultIntegrationForm } from './DefaultIntegrationForm'
