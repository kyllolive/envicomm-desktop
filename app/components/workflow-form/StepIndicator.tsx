import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StepIndicatorProps {
  steps: string[]
  currentStep: number
  onStepClick?: (index: number) => void
}

export function StepIndicator({ steps, currentStep, onStepClick }: StepIndicatorProps) {
  return (
    <nav aria-label="Progress">
      <ol role="list" className="flex items-center justify-between gap-2">
        {steps.map((step, index) => {
          const isCompleted = index < currentStep
          const isCurrent = index === currentStep
          const isClickable = onStepClick && index <= currentStep

          return (
            <li key={index} className="flex-1">
              <button
                type="button"
                onClick={() => isClickable && onStepClick(index)}
                disabled={!isClickable}
                className={cn('group flex w-full flex-col gap-2 transition-opacity', !isClickable && 'cursor-default')}
              >
                {/* Step indicator line and circle */}
                <div className="flex items-center gap-2">
                  {/* Connector line before (except for first step) */}
                  {index > 0 && (
                    <div
                      className={cn(
                        'h-px flex-1 transition-colors duration-300',
                        isCompleted || isCurrent ? 'bg-foreground dark:bg-white' : 'bg-neutral-200 dark:bg-neutral-800'
                      )}
                    />
                  )}

                  {/* Circle with number or check */}
                  <div
                    className={cn(
                      'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-medium transition-all duration-300',
                      {
                        'border-foreground bg-foreground text-background dark:border-white dark:bg-white dark:text-black':
                          isCurrent,
                        'border-foreground bg-background text-foreground dark:border-white dark:text-white':
                          isCompleted,
                        'border-neutral-200 bg-white text-neutral-400 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-600':
                          !isCurrent && !isCompleted,
                      }
                    )}
                  >
                    {isCompleted ? <Check className="h-4 w-4" strokeWidth={3} /> : <span>{index + 1}</span>}
                  </div>

                  {index < steps.length - 1 && (
                    <div
                      className={cn(
                        'h-px flex-1 transition-colors duration-300',
                        isCompleted ? 'bg-foreground dark:bg-white' : 'bg-neutral-200 dark:bg-neutral-800'
                      )}
                    />
                  )}
                </div>

                {/* Step label */}
                <span
                  className={cn(
                    'text-xs font-medium transition-colors duration-200',
                    isCurrent || isCompleted
                      ? 'text-foreground dark:text-white'
                      : 'text-neutral-500 dark:text-neutral-500'
                  )}
                >
                  {step}
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
