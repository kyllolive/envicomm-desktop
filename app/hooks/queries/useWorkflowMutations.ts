import { useMutation, useQueryClient } from '@tanstack/react-query'

interface CreateWorkflowInput {
  workflowId: string
  data?: any
}

interface UploadFileInput {
  runId: string
  file: File
  category?: string
}

interface ExecuteWorkflowInput {
  runId: string
}

/**
 * Mutation hook for creating a new workflow run
 * Automatically invalidates workflow runs query on success
 */
export function useCreateWorkflowMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ workflowId, data }: CreateWorkflowInput) => {
      const result = await window.conveyor.workflow.createRun(workflowId, data)
      return result
    },
    onSuccess: () => {
      // Invalidate workflow runs to refetch the list
      queryClient.invalidateQueries({ queryKey: ['workflows', 'runs'] })
    },
  })
}

/**
 * Mutation hook for uploading a file to a workflow run
 */
export function useUploadFileMutation() {
  return useMutation({
    mutationFn: async ({ runId, file, category }: UploadFileInput) => {
      const arrayBuffer = await file.arrayBuffer()
      const data = new Uint8Array(arrayBuffer)
      const result = await window.conveyor.workflow.uploadFile(runId, file.name, data, category)
      return result
    },
  })
}

/**
 * Mutation hook for executing a workflow run
 * Automatically invalidates workflow runs query on success
 */
export function useExecuteWorkflowMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ runId }: ExecuteWorkflowInput) => {
      const result = await window.conveyor.workflow.execute(runId)
      return result
    },
    onSuccess: () => {
      // Invalidate workflow runs to refetch the list
      queryClient.invalidateQueries({ queryKey: ['workflows', 'runs'] })
    },
  })
}

/**
 * Combined mutation hook for the complete workflow creation process:
 * 1. Create workflow run
 * 2. Upload files
 * 3. Execute workflow
 */
export function useCreateAndExecuteWorkflowMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      workflowId,
      files,
      additionalPrompt,
    }: {
      workflowId: string
      files: File[]
      additionalPrompt?: string
    }) => {
      // Step 1: Create workflow run
      const { runId } = await window.conveyor.workflow.createRun(workflowId, {
        projectInfo: {
          name: `Run ${new Date().toLocaleString()}`,
        },
        uploadedFileIds: [],
        additionalPrompt: additionalPrompt || '',
      })

      // Step 2: Upload files if any
      const uploadedFileIds: string[] = []
      for (const file of files) {
        const arrayBuffer = await file.arrayBuffer()
        const data = new Uint8Array(arrayBuffer)
        const { fileId } = await window.conveyor.workflow.uploadFile(runId, file.name, data)
        uploadedFileIds.push(fileId)
      }

      // Step 3: Execute workflow
      await window.conveyor.workflow.execute(runId)

      return { runId, uploadedFileIds }
    },
    onSuccess: () => {
      // Invalidate workflow runs to refetch the list
      queryClient.invalidateQueries({ queryKey: ['workflows', 'runs'] })
    },
  })
}
