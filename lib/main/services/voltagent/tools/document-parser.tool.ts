import { createTool } from '@voltagent/core'
import { z } from 'zod'
import type { WorkflowContext } from '@/lib/main/types/workflow.types'
import { GoogleDocumentAIService } from '@/lib/main/services/core/google-documentai.service'

export const documentParserTool = createTool({
  name: 'parse_document',
  description: 'Extract structured information from documents using Google Document AI OCR',
  parameters: z.object({
    fileId: z.string().describe('File ID to parse'),
    fields: z.record(z.string(), z.string()).describe('Fields to extract with their descriptions'),
  }),
  execute: async ({ fileId, fields }, context) => {
    const fileService = (context as unknown as WorkflowContext).fileService
    const db = (context as unknown as WorkflowContext).db

    // Get file metadata
    const [file] = await db.db
      .select()
      .from(db.schema.files)
      .where(db.eq(db.schema.files.id, fileId))
      .limit(1)

    if (!file) throw new Error(`File not found: ${fileId}`)

    // Check if Google Document AI is configured
    const projectId = process.env.GOOGLE_CLOUD_PROJECT_ID
    const location = process.env.GOOGLE_CLOUD_LOCATION || 'us'
    const processorId = process.env.GOOGLE_CLOUD_PROCESSOR_ID
    const credentialsPath = process.env.GOOGLE_APPLICATION_CREDENTIALS

    if (!projectId || !processorId) {
      throw new Error(
        'Missing Google Cloud configuration. Please set GOOGLE_CLOUD_PROJECT_ID and GOOGLE_CLOUD_PROCESSOR_ID environment variables.'
      )
    }

    // Initialize Google Document AI service
    const documentAI = new GoogleDocumentAIService({
      projectId,
      location,
      processorId,
      credentialsPath,
    })

    // Read file content
    const fileBuffer = await fileService.readFile(fileId)

    // Process document with OCR
    const ocrResult = await documentAI.processDocument(
      fileBuffer,
      file.mimeType || 'application/pdf'
    )

    // Extract fields from OCR text
    const extracted = documentAI.extractFields(ocrResult.text, fields)

    // Determine confidence level
    const confidenceLevel =
      ocrResult.confidence > 0.8 ? 'high' :
      ocrResult.confidence > 0.6 ? 'medium' : 'low'

    return {
      fields: extracted,
      confidence: confidenceLevel,
      confidenceScore: ocrResult.confidence,
      source: file.originalName,
      extractedCount: Object.keys(extracted).length,
      requestedCount: Object.keys(fields).length,
      ocrText: ocrResult.text,
      pageCount: ocrResult.pageCount,
    }
  },
})
