import { ComponentType } from 'react'

import { Integration } from 'dtos/models/integrations'

import { BlingForm } from './BlingForm'
import { DefaultIntegrationForm } from './DefaultIntegrationForm'

export interface IntegrationFormProps {
  companyId: string
  integrationId: string
  integrationType: string
  integration?: Integration | null
  onSave: () => void
  handleTriggerAction: (action: string) => Promise<void>
}

// Mapper of integration types to their specific form components
const INTEGRATION_FORMS_MAP: Record<
  string,
  ComponentType<IntegrationFormProps>
> = {
  bling: BlingForm as ComponentType<IntegrationFormProps>,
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

export { BlingForm } from './BlingForm'
export { DefaultIntegrationForm } from './DefaultIntegrationForm'
