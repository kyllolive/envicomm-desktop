import { ThemeSwitcher } from '@/app/components/ThemeSwitcher'
import { WorkflowForm } from '@/app/components/workflow-form'

export default function HomePage() {
  return (
    <div className="relative flex h-full flex-col bg-white dark:bg-neutral-950">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-foreground text-sm font-bold text-background dark:bg-white dark:text-black">
            V
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold">Dashboard</span>
            <span className="text-xs text-neutral-500 dark:text-neutral-400">
              Workflow Manager
            </span>
          </div>
        </div>
        <ThemeSwitcher />
      </header>

      {/* Main Content */}
      <main className="flex flex-1 items-start justify-center overflow-y-auto p-8">
        <div className="w-full max-w-4xl">
          {/* Page Header */}
          <div className="mb-8 space-y-2">
            <h1 className="text-2xl font-semibold tracking-tight">Create New Workflow</h1>
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              Configure and launch your workflow in three simple steps
            </p>
          </div>

          {/* Form */}
          <WorkflowForm />
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-neutral-200 dark:border-neutral-800 px-6 py-3 text-center">
        <p className="text-xs text-neutral-500 dark:text-neutral-400">
          Built with Electron, React, and TypeScript
        </p>
      </footer>
    </div>
  )
}
