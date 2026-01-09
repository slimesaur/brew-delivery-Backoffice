import { CheckIcon } from '@heroicons/react/24/solid'
import { StepId } from './useOrderWizard'

interface StepSectionProps {
  stepId: StepId
  title: string
  stepNumber: number
  isComplete: boolean
  isAccessible: boolean
  children: React.ReactNode
}

export function StepSection({
  stepId,
  title,
  stepNumber,
  isComplete,
  isAccessible,
  children
}: StepSectionProps) {
  const borderClass = isComplete
    ? 'border-success'
    : isAccessible
      ? 'border-primary'
      : 'border-default-200'

  const headerBgClass = isComplete
    ? 'bg-success-50'
    : isAccessible
      ? 'bg-primary-50'
      : 'bg-default-50'

  return (
    <div
      id={stepId}
      className={`relative rounded-lg border ${borderClass} w-full`}
    >
      {/* Header da seção */}
      <div
        className={`flex items-center gap-3 rounded-t-lg px-4 py-3 ${headerBgClass}`}
      >
        <span
          className={`flex size-7 items-center justify-center rounded-full text-sm font-bold ${
            isComplete
              ? 'bg-success text-white'
              : isAccessible
                ? 'bg-primary text-white'
                : 'bg-default-300 text-default-600'
          }`}
        >
          {isComplete ? <CheckIcon className="size-4" /> : stepNumber}
        </span>
        <span
          className={`font-semibold ${
            isComplete
              ? 'text-success-700'
              : isAccessible
                ? 'text-primary-700'
                : 'text-default-500'
          }`}
        >
          {title}
        </span>
        {isComplete && (
          <span className="ml-auto text-sm text-success">Completo</span>
        )}
      </div>

      {/* Conteúdo da etapa */}
      <div className={`p-4 ${!isAccessible ? 'pointer-events-none' : ''}`}>
        {children}
      </div>

      {/* Overlay quando bloqueado */}
      {!isAccessible && (
        <div className="absolute inset-0 z-10 flex items-center justify-center rounded-lg bg-default-100/80">
          <p className="text-default-400">Complete as etapas anteriores</p>
        </div>
      )}
    </div>
  )
}
