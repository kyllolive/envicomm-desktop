import { UseFormReturn } from 'react-hook-form'
import { WorkflowFormValues } from '../types'
import { Label } from '@/app/components/ui/label'
import { X, Upload, File } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useRef } from 'react'
import { Input } from '../../ui/input'
import { Button } from '../../ui/button'

interface SelectFilesStepProps {
  form: UseFormReturn<WorkflowFormValues>
}

export function SelectFilesStep({ form }: SelectFilesStepProps) {
  const { watch, setValue } = form
  const files = watch('files') || []
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files)
      setValue('files', [...files, ...newFiles], { shouldValidate: true })
    }
  }

  const removeFile = (index: number) => {
    const newFiles = files.filter((_: any, i: number) => i !== index)
    setValue('files', newFiles, { shouldValidate: true })
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-xl font-semibold tracking-tight">Upload Files</h2>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          Upload supporting documents for your workflow (optional)
        </p>
      </div>

      <div className="space-y-4">
        <Input
          ref={fileInputRef}
          type="file"
          multiple
          onChange={handleFileChange}
          className="hidden"
          id="file-upload"
        />

        <Button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className={cn(
            'group relative w-full rounded-lg border-2 border-dashed p-8 transition-all',
            'hover:border-neutral-400 dark:hover:border-neutral-600',
            'border-neutral-200 dark:border-neutral-800',
            'bg-neutral-50/50 dark:bg-neutral-900/20'
          )}
        >
          <div className="flex flex-col items-center gap-3">
            <div className="rounded-full bg-neutral-100 dark:bg-neutral-800 p-3">
              <Upload className="h-5 w-5 text-neutral-500 dark:text-neutral-400" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium">Click to upload files</p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">or drag and drop</p>
            </div>
          </div>
        </Button>

        {/* File List */}
        {files.length > 0 && (
          <div className="space-y-2">
            <Label className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
              {files.length} {files.length === 1 ? 'file' : 'files'} selected
            </Label>
            <div className="space-y-1.5 max-h-64 overflow-y-auto">
              {files.map((file: File, index: number) => (
                <div
                  key={index}
                  className={cn(
                    'group flex items-center justify-between rounded-lg border p-3 transition-all',
                    'border-neutral-200 dark:border-neutral-800',
                    'bg-white dark:bg-neutral-950',
                    'hover:border-neutral-300 dark:hover:border-neutral-700'
                  )}
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="rounded-md bg-neutral-100 dark:bg-neutral-800 p-2">
                      <File className="h-4 w-4 text-neutral-500 dark:text-neutral-400" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">{file.name}</p>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400">{formatFileSize(file.size)}</p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    onClick={() => removeFile(index)}
                    className={cn(
                      'shrink-0 rounded-md p-1.5 transition-colors',
                      'text-neutral-400 hover:text-red-500 dark:hover:text-red-400',
                      'hover:bg-neutral-100 dark:hover:bg-neutral-800'
                    )}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
