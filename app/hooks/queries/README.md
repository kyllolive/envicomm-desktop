# React Query + Conveyor IPC Integration

This directory contains React Query hooks that wrap Conveyor IPC calls, providing automatic caching, loading states, and error handling.

## Query Hooks (Fetching Data)

### `useWorkflowsQuery`
Fetches available workflows with automatic caching.

```tsx
import { useWorkflowsQuery } from '@/app/hooks/queries'

function MyComponent() {
  const { data: workflows, isLoading, error, refetch } = useWorkflowsQuery()

  if (isLoading) return <Loader />
  if (error) return <Error message={error.message} />

  return <WorkflowList workflows={workflows} />
}
```

### `useWorkflowRunsQuery`
Fetches all workflow runs with automatic caching.

```tsx
import { useWorkflowRunsQuery } from '@/app/hooks/queries'

function MyComponent() {
  const { data: runs, isLoading } = useWorkflowRunsQuery()

  return <RunsList runs={runs} />
}
```

### `useWorkflowRunQuery`
Fetches a single workflow run by ID.

```tsx
import { useWorkflowRunQuery } from '@/app/hooks/queries'

function RunDetail({ runId }: { runId: string }) {
  const { data: run, isLoading } = useWorkflowRunQuery(runId)

  if (isLoading) return <Loader />
  return <RunDetails run={run} />
}
```

## Mutation Hooks (Modifying Data)

### `useCreateWorkflowMutation`
Creates a new workflow run. Automatically invalidates workflow runs cache on success.

```tsx
import { useCreateWorkflowMutation } from '@/app/hooks/queries'

function MyComponent() {
  const { mutate, isPending, error } = useCreateWorkflowMutation()

  const handleCreate = () => {
    mutate(
      { workflowId: 'my-workflow', data: { ... } },
      {
        onSuccess: (result) => {
          console.log('Created run:', result.runId)
        },
        onError: (error) => {
          console.error('Failed:', error)
        }
      }
    )
  }

  return <button onClick={handleCreate} disabled={isPending}>Create</button>
}
```

### `useUploadFileMutation`
Uploads a file to a workflow run.

```tsx
import { useUploadFileMutation } from '@/app/hooks/queries'

function FileUploader({ runId }: { runId: string }) {
  const { mutate: uploadFile, isPending } = useUploadFileMutation()

  const handleUpload = (file: File) => {
    uploadFile({ runId, file })
  }

  return <input type="file" onChange={(e) => handleUpload(e.target.files[0])} />
}
```

### `useExecuteWorkflowMutation`
Executes a workflow run. Automatically invalidates workflow runs cache on success.

```tsx
import { useExecuteWorkflowMutation } from '@/app/hooks/queries'

function ExecuteButton({ runId }: { runId: string }) {
  const { mutate: execute, isPending } = useExecuteWorkflowMutation()

  return (
    <button onClick={() => execute({ runId })} disabled={isPending}>
      {isPending ? 'Executing...' : 'Execute'}
    </button>
  )
}
```

### `useCreateAndExecuteWorkflowMutation`
Combined mutation that creates, uploads files, and executes a workflow in one operation.

```tsx
import { useCreateAndExecuteWorkflowMutation } from '@/app/hooks/queries'

function WorkflowForm() {
  const { mutate, isPending } = useCreateAndExecuteWorkflowMutation()

  const handleSubmit = (workflowId: string, files: File[], prompt: string) => {
    mutate(
      { workflowId, files, additionalPrompt: prompt },
      {
        onSuccess: () => alert('Workflow started!'),
        onError: (error) => alert(error.message)
      }
    )
  }

  return <form onSubmit={handleSubmit}>...</form>
}
```

## Benefits

✅ **Automatic Caching**: Data is cached and reused across components
✅ **Loading States**: `isLoading` and `isPending` states built-in
✅ **Error Handling**: Errors are caught and exposed via the `error` property
✅ **Automatic Refetching**: Failed queries retry automatically
✅ **Cache Invalidation**: Mutations automatically update related queries
✅ **Manual Refetch**: Use `refetch()` to manually update data
✅ **DevTools**: Debug queries and cache with React Query DevTools

## Configuration

The QueryClient is configured in `app/app.tsx` with optimal settings for Electron apps:

- **staleTime**: 5 minutes (data stays fresh)
- **gcTime**: 10 minutes (unused data cached)
- **refetchOnWindowFocus**: Disabled (not needed for desktop apps)
- **retry**: 1 (retry failed requests once)

## Creating New Query Hooks

To add a new query hook for Conveyor IPC:

```tsx
// app/hooks/queries/useMyQuery.ts
import { useQuery } from '@tanstack/react-query'

export function useMyQuery() {
  return useQuery({
    queryKey: ['my-feature', 'my-data'],
    queryFn: async () => {
      return await window.conveyor.myApi.myMethod()
    },
  })
}
```

## Creating New Mutation Hooks

To add a new mutation hook:

```tsx
// app/hooks/queries/useMyMutation.ts
import { useMutation, useQueryClient } from '@tanstack/react-query'

export function useMyMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: MyInput) => {
      return await window.conveyor.myApi.myMutation(input)
    },
    onSuccess: () => {
      // Invalidate related queries to trigger refetch
      queryClient.invalidateQueries({ queryKey: ['my-feature'] })
    },
  })
}
```

## Resources

- [TanStack Query Docs](https://tanstack.com/query/latest)
- [React Query DevTools](https://tanstack.com/query/latest/docs/framework/react/devtools)
