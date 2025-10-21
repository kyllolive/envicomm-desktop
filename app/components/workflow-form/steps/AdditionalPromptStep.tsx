import { UseFormReturn } from 'react-hook-form'
import { WorkflowFormValues } from '../types'
import { Label } from '@/app/components/ui/label'
import { cn } from '@/lib/utils'

interface AdditionalPromptStepProps {
  form: UseFormReturn<WorkflowFormValues>
}

export function AdditionalPromptStep({ form }: AdditionalPromptStepProps) {
  const { register, watch } = form
  const promptValue = watch('additionalPrompt') || ''

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <h2 className="text-xl font-semibold tracking-tight">Additional Instructions</h2>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          Provide any specific context or requirements for the workflow
        </p>
      </div>

      {/* Textarea */}
      <div className="space-y-2">
        <Label htmlFor="prompt-textarea" className="text-sm font-medium">
          Custom Prompt
        </Label>
        <textarea
          id="prompt-textarea"
          {...register('additionalPrompt')}
          placeholder="Enter any additional context, requirements, or instructions..."
          rows={10}
          className={cn(
            'w-full rounded-lg border bg-white dark:bg-neutral-950 px-3 py-2.5 text-sm transition-all outline-none resize-none',
            'focus:border-neutral-400 focus:ring-2 focus:ring-neutral-200 dark:focus:ring-neutral-800',
            'border-neutral-200 dark:border-neutral-800',
            'hover:border-neutral-300 dark:hover:border-neutral-700',
            'placeholder:text-neutral-400 dark:placeholder:text-neutral-600'
          )}
        />
        <div className="flex items-center justify-between">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            {promptValue.length} characters
          </p>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">Optional</p>
        </div>
      </div>

      {/* Preview */}
      {promptValue && (
        <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/50 p-4">
          <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-2">
            Preview:
          </p>
          <p className="text-sm text-foreground whitespace-pre-wrap break-words">
            {promptValue}
          </p>
        </div>
      )}
    </div>
  )
}
