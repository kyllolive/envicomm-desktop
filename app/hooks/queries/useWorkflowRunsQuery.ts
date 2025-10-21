import { useQuery } from '@tanstack/react-query'

/**
 * Query hook for fetching all workflow runs
 * Uses React Query to provide caching and automatic refetching
 */
export function useWorkflowRunsQuery() {
  return useQuery({
    queryKey: ['workflows', 'runs'],
    queryFn: async () => {
      const runs = await window.conveyor.workflow.listRuns()
      return runs
    },
  })
}

/**
 * Query hook for fetching a single workflow run by ID
 * @param runId - The ID of the workflow run to fetch
 * @param enabled - Whether the query should run (defaults to true if runId exists)
 */
export function useWorkflowRunQuery(runId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: ['workflows', 'runs', runId],
    queryFn: async () => {
      if (!runId) throw new Error('Run ID is required')
      const run = await window.conveyor.workflow.getRun(runId)
      return run
    },
    enabled: enabled && !!runId,
  })
}
