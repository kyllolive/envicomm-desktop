import { useQuery } from '@tanstack/react-query'

/**
 * Query hook for fetching available workflows
 * Uses React Query to provide caching and automatic refetching
 */
export function useWorkflowsQuery() {
  return useQuery({
    queryKey: ['workflows', 'available'],
    queryFn: async () => {
      const workflows = await window.conveyor.workflow.listAvailable()
      return workflows
    },
  })
}
