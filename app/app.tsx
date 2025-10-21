import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { UpdateNotification } from '@/app/components/UpdateNotification'
import LoginPage from '@/app/pages/LoginPage'
import HomePage from '@/app/pages/HomePage'
import { WorkflowsPage } from '@/app/pages/WorkflowsPage'
import './styles/app.css'

// Configure QueryClient with optimal settings for Electron apps
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Electron apps don't need aggressive refetching since data is local
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      // Cache data for 5 minutes
      staleTime: 5 * 60 * 1000,
      // Keep unused data in cache for 10 minutes
      gcTime: 10 * 60 * 1000,
      // Retry failed requests once
      retry: 1,
    },
  },
})

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <UpdateNotification />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/workflows" element={<WorkflowsPage />} />
        </Routes>
      </BrowserRouter>
      {/* <ReactQueryDevtools initialIsOpen={false} /> */}
    </QueryClientProvider>
  )
}
