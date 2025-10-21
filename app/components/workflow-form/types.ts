import { z } from 'zod'

const fileSizeLimit = 20 * 1024 * 1024 // 20MB

// Form schema for validation
// Note: We use File[] instead of FileList because React Hook Form and our components
// work with arrays throughout the application, not FileList objects
export const workflowFormSchema = z.object({
  workflowId: z.string().min(1, 'Please select a workflow'),
  files: z
    .array(z.instanceof(File))
    .min(0) // Allow empty array (files are optional based on the UI)
    .max(5, 'Maximum 5 files allowed')
    .refine(
      (files) => {
        const allowedTypes: { [key: string]: boolean } = {
          'image/jpeg': true,
          'image/png': true,
          'application/pdf': true,
          'application/msword': true,
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document': true,
        }
        return files.every((file) => allowedTypes[file.type])
      },
      { message: 'Invalid file type. Allowed types: JPG, PNG, PDF, DOC, DOCX' }
    )
    .refine(
      (files) => {
        return files.every((file) => file.size <= fileSizeLimit)
      },
      {
        message: 'File size should not exceed 20MB',
      }
    ),
  additionalPrompt: z.string().optional(),
})

export type WorkflowFormValues = z.infer<typeof workflowFormSchema>

export interface AvailableWorkflow {
  id: string
  name: string
  steps: number
}
