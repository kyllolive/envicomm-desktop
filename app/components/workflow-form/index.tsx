import { useEffect } from 'react'
import { Button } from '@/app/components/ui/button'
import { ArrowLeft, ArrowRight, Loader2, AlertCircle } from 'lucide-react'
import { useWorkflowFormWizard } from './useWorkflowFormWizard'
import { StepIndicator } from './StepIndicator'
import { SelectWorkflowStep } from './steps/SelectWorkflowStep'
import { SelectFilesStep } from './steps/SelectFilesStep'
import { AdditionalPromptStep } from './steps/AdditionalPromptStep'
import { WorkflowFormValues } from './types'
import { cn } from '@/lib/utils'
import {
  useWorkflowsQuery,
  useCreateAndExecuteWorkflowMutation,
} from '@/app/hooks/queries'

const STEP_LABELS = ['Select Workflow', 'Upload Files', 'Add Instructions']

export function WorkflowForm() {
  // React Query: Fetch available workflows with automatic caching
  const {
    data: availableWorkflows = [],
    isLoading: isLoadingWorkflows,
    error: workflowsError,
  } = useWorkflowsQuery()

  // React Query: Mutation for creating and executing workflow
  const {
    mutate: createAndExecuteWorkflow,
    isPending: isSubmitting,
    error: submitError,
  } = useCreateAndExecuteWorkflowMutation()

  const {
    form,
    currentStepIndex,
    isFirstStep,
    isLastStep,
    nextStep,
    prevStep,
    goToStep,
    reset,
  } = useWorkflowFormWizard()

  // Auto-select first workflow when data loads
  useEffect(() => {
    if (availableWorkflows.length > 0 && !form.getValues('workflowId')) {
      form.setValue('workflowId', availableWorkflows[0].id)
    }
  }, [availableWorkflows, form])

  const onSubmit = async (data: WorkflowFormValues) => {
    if (!data.workflowId) {
      alert('Please select a workflow')
      return
    }

    // Use React Query mutation
    createAndExecuteWorkflow(
      {
        workflowId: data.workflowId,
        files: data.files || [],
        additionalPrompt: data.additionalPrompt,
      },
      {
        onSuccess: () => {
          alert('Workflow started successfully!')
          reset()
        },
        onError: (error: any) => {
          alert(`Failed to start workflow: ${error.message}`)
        },
      }
    )
  }

  const handleNext = async () => {
    await nextStep()
  }

  const handleSubmit = form.handleSubmit(onSubmit)

  const renderStep = () => {
    switch (currentStepIndex) {
      case 0:
        return <SelectWorkflowStep form={form} availableWorkflows={availableWorkflows} />
      case 1:
        return <SelectFilesStep form={form} />
      case 2:
        return <AdditionalPromptStep form={form} />
      default:
        return null
    }
  }

  // Loading state while fetching workflows
  if (isLoadingWorkflows) {
    return (
      <div className="w-full max-w-3xl mx-auto">
        <div
          className={cn(
            'rounded-xl border bg-white dark:bg-neutral-950',
            'border-neutral-200 dark:border-neutral-800',
            'shadow-sm'
          )}
        >
          <div className="p-8 flex items-center justify-center min-h-[500px]">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-neutral-400" />
              <p className="text-sm text-neutral-500 dark:text-neutral-400">
                Loading workflows...
              </p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Error state if workflows failed to load
  if (workflowsError) {
    return (
      <div className="w-full max-w-3xl mx-auto">
        <div
          className={cn(
            'rounded-xl border bg-white dark:bg-neutral-950',
            'border-neutral-200 dark:border-neutral-800',
            'shadow-sm'
          )}
        >
          <div className="p-8 flex items-center justify-center min-h-[500px]">
            <div className="flex flex-col items-center gap-3">
              <AlertCircle className="h-8 w-8 text-red-500" />
              <p className="text-sm font-medium text-foreground">
                Failed to load workflows
              </p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                {workflowsError.message}
              </p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full max-w-3xl mx-auto">
      {/* Main Card */}
      <div
        className={cn(
          'rounded-xl border bg-white dark:bg-neutral-950',
          'border-neutral-200 dark:border-neutral-800',
          'shadow-sm'
        )}
      >
        {/* Card Content */}
        <div className="p-8 space-y-8">
          {/* Step Indicator */}
          <StepIndicator steps={STEP_LABELS} currentStep={currentStepIndex} onStepClick={goToStep} />

          {/* Current Step Content */}
          <div>{renderStep()}</div>

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between pt-6 border-t border-neutral-200 dark:border-neutral-800">
            <Button
              type="button"
              variant="outline"
              onClick={prevStep}
              disabled={isFirstStep || isSubmitting}
              className={cn(
                'gap-2 h-10 px-4',
                'border-neutral-200 dark:border-neutral-800',
                'hover:bg-neutral-50 dark:hover:bg-neutral-900',
                'disabled:opacity-50'
              )}
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>

            <div className="text-sm text-neutral-500 dark:text-neutral-400">
              Step {currentStepIndex + 1} of {STEP_LABELS.length}
            </div>

            {!isLastStep ? (
              <Button
                type="button"
                onClick={handleNext}
                disabled={isSubmitting}
                className={cn(
                  'gap-2 h-10 px-4',
                  'bg-foreground text-background',
                  'hover:bg-foreground/90',
                  'dark:bg-white dark:text-black dark:hover:bg-white/90'
                )}
              >
                Next
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className={cn(
                  'gap-2 h-10 px-4',
                  'bg-foreground text-background',
                  'hover:bg-foreground/90',
                  'dark:bg-white dark:text-black dark:hover:bg-white/90'
                )}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Starting...
                  </>
                ) : (
                  <>
                    Start Workflow
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
