import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { workflowFormSchema, WorkflowFormValues } from './types'

const STEPS = ['workflow', 'files', 'prompt'] as const
type Step = (typeof STEPS)[number]

export function useWorkflowFormWizard() {
  const [currentStepIndex, setCurrentStepIndex] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const form = useForm<WorkflowFormValues>({
    resolver: zodResolver(workflowFormSchema),
    defaultValues: {
      workflowId: '',
      files: [],
      additionalPrompt: undefined,
    },
    mode: 'onChange',
  })

  const currentStep = STEPS[currentStepIndex]
  const isFirstStep = currentStepIndex === 0
  const isLastStep = currentStepIndex === STEPS.length - 1

  const nextStep = async () => {
    const fieldsToValidate = getFieldsForStep(currentStep)
    const isValid = await form.trigger(fieldsToValidate)

    if (isValid && !isLastStep) {
      setCurrentStepIndex((prev) => prev + 1)
    }
  }

  const prevStep = () => {
    if (!isFirstStep) {
      setCurrentStepIndex((prev) => prev - 1)
    }
  }

  const goToStep = (index: number) => {
    if (index >= 0 && index < STEPS.length) {
      setCurrentStepIndex(index)
    }
  }

  const reset = () => {
    form.reset()
    setCurrentStepIndex(0)
    setIsSubmitting(false)
  }

  return {
    form,
    currentStep,
    currentStepIndex,
    totalSteps: STEPS.length,
    isFirstStep,
    isLastStep,
    isSubmitting,
    setIsSubmitting,
    nextStep,
    prevStep,
    goToStep,
    reset,
  }
}

// Helper function to determine which fields to validate for each step
function getFieldsForStep(step: Step): (keyof WorkflowFormValues)[] {
  switch (step) {
    case 'workflow':
      return ['workflowId']
    case 'files':
      return ['files']
    case 'prompt':
      return ['additionalPrompt']
    default:
      return []
  }
}
