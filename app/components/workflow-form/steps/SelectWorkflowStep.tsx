import { UseFormReturn } from 'react-hook-form'
import { WorkflowFormValues, AvailableWorkflow } from '../types'
import { Label } from '@/app/components/ui/label'
import { cn } from '@/lib/utils'

interface SelectWorkflowStepProps {
  form: UseFormReturn<WorkflowFormValues>
  availableWorkflows: AvailableWorkflow[]
}

export function SelectWorkflowStep({ form, availableWorkflows }: SelectWorkflowStepProps) {
  const { register, watch, formState } = form
  const selectedWorkflowId = watch('workflowId')
  const error = formState.errors.workflowId

  const selectedWorkflow = availableWorkflows.find((w) => w.id === selectedWorkflowId)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <h2 className="text-xl font-semibold tracking-tight">Select Workflow</h2>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          Choose the workflow you want to run
        </p>
      </div>

      {/* Workflow Selection */}
      <div className="space-y-2">
        <Label htmlFor="workflow-select" className="text-sm font-medium">
          Workflow Type
        </Label>
        <select
          id="workflow-select"
          {...register('workflowId')}
          className={cn(
            'w-full h-10 rounded-lg border bg-white dark:bg-neutral-950 px-3 text-sm transition-all outline-none',
            'focus:border-neutral-400 focus:ring-2 focus:ring-neutral-200 dark:focus:ring-neutral-800',
            error
              ? 'border-red-500 dark:border-red-500'
              : 'border-neutral-200 dark:border-neutral-800',
            'hover:border-neutral-300 dark:hover:border-neutral-700'
          )}
        >
          <option value="">Select a workflow...</option>
          {availableWorkflows.map((workflow) => (
            <option key={workflow.id} value={workflow.id}>
              {workflow.name}
            </option>
          ))}
        </select>
        {error && <p className="text-xs text-red-500">{error.message}</p>}
      </div>

      {/* Selected Workflow Info */}
      {selectedWorkflow && (
        <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/50 p-4">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <p className="text-sm font-medium">{selectedWorkflow.name}</p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                {selectedWorkflow.steps} {selectedWorkflow.steps === 1 ? 'step' : 'steps'}
              </p>
            </div>
            <div className="rounded-full bg-neutral-200 dark:bg-neutral-800 px-2 py-1">
              <span className="text-xs font-medium text-neutral-600 dark:text-neutral-300">
                Selected
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
