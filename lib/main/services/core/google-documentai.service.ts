import { DocumentProcessorServiceClient } from '@google-cloud/documentai'
import type { google } from '@google-cloud/documentai/build/protos/protos'
import log from 'electron-log/main'

export interface DocumentAIConfig {
  projectId: string
  location: string
  processorId: string
  credentialsPath?: string
}

export interface OCRResult {
  text: string
  confidence: number
  pageCount: number
  pages: PageInfo[]
}

export interface PageInfo {
  pageNumber: number
  text: string
  confidence: number
  blocks: TextBlock[]
}

export interface TextBlock {
  text: string
  confidence: number
  boundingBox?: {
    x: number
    y: number
    width: number
    height: number
  }
}

export class GoogleDocumentAIService {
  private client: DocumentProcessorServiceClient
  private config: DocumentAIConfig

  constructor(config: DocumentAIConfig) {
    this.config = config

    // Initialize Document AI client
    const clientConfig: any = {}
    if (config.credentialsPath) {
      clientConfig.keyFilename = config.credentialsPath
    }

    this.client = new DocumentProcessorServiceClient(clientConfig)
    log.info('Google Document AI service initialized')
  }

  /**
   * Process a document and extract text using OCR
   */
  async processDocument(fileBuffer: Buffer, mimeType: string): Promise<OCRResult> {
    const name = `projects/${this.config.projectId}/locations/${this.config.location}/processors/${this.config.processorId}`

    const request = {
      name,
      rawDocument: {
        content: fileBuffer.toString('base64'),
        mimeType,
      },
    }

    try {
      log.info('Processing document with Google Document AI...')
      const [result] = await this.client.processDocument(request)
      const { document } = result

      if (!document || !document.text) {
        throw new Error('Failed to extract text from document')
      }

      // Extract page information
      const pages: PageInfo[] = this.extractPages(document)

      // Calculate overall confidence
      const avgConfidence = this.calculateAverageConfidence(pages)

      return {
        text: document.text,
        confidence: avgConfidence,
        pageCount: document.pages?.length || 0,
        pages,
      }
    } catch (error) {
      log.error('Google Document AI processing failed:', error)
      throw new Error(`OCR processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  /**
   * Extract structured page information from document
   */
  private extractPages(
    document: google.cloud.documentai.v1.IDocument
  ): PageInfo[] {
    if (!document.pages) return []

    return document.pages.map((page, index) => {
      const blocks: TextBlock[] = []

      // Extract text blocks with confidence scores
      if (page.blocks) {
        for (const block of page.blocks) {
          const blockText = this.extractTextFromLayout(document.text || '', block.layout)
          const confidence = this.getLayoutConfidence(block.layout)

          if (blockText) {
            blocks.push({
              text: blockText,
              confidence,
              boundingBox: this.extractBoundingBox(block.layout),
            })
          }
        }
      }

      // Extract page text
      const pageText = blocks.map((b) => b.text).join('\n')

      // Calculate page confidence
      const pageConfidence = blocks.length > 0
        ? blocks.reduce((sum, b) => sum + b.confidence, 0) / blocks.length
        : 0

      return {
        pageNumber: index + 1,
        text: pageText,
        confidence: pageConfidence,
        blocks,
      }
    })
  }

  /**
   * Extract text from layout information
   */
  private extractTextFromLayout(
    fullText: string,
    layout?: google.cloud.documentai.v1.Document.Page.ILayout | null
  ): string {
    if (!layout || !layout.textAnchor || !layout.textAnchor.textSegments) {
      return ''
    }

    let text = ''
    for (const segment of layout.textAnchor.textSegments) {
      const startIndex = Number(segment.startIndex || 0)
      const endIndex = Number(segment.endIndex || 0)
      text += fullText.substring(startIndex, endIndex)
    }

    return text.trim()
  }

  /**
   * Get confidence score from layout
   */
  private getLayoutConfidence(
    layout?: google.cloud.documentai.v1.Document.Page.ILayout | null
  ): number {
    if (!layout || !layout.confidence) return 0
    return layout.confidence
  }

  /**
   * Extract bounding box from layout
   */
  private extractBoundingBox(
    layout?: google.cloud.documentai.v1.Document.Page.ILayout | null
  ): { x: number; y: number; width: number; height: number } | undefined {
    if (!layout || !layout.boundingPoly || !layout.boundingPoly.normalizedVertices) {
      return undefined
    }

    const vertices = layout.boundingPoly.normalizedVertices
    if (vertices.length < 2) return undefined

    const x = Number(vertices[0].x || 0)
    const y = Number(vertices[0].y || 0)
    const width = Number(vertices[2].x || 0) - x
    const height = Number(vertices[2].y || 0) - y

    return { x, y, width, height }
  }

  /**
   * Calculate average confidence across all pages
   */
  private calculateAverageConfidence(pages: PageInfo[]): number {
    if (pages.length === 0) return 0

    const totalConfidence = pages.reduce((sum, page) => sum + page.confidence, 0)
    return totalConfidence / pages.length
  }

  /**
   * Extract specific fields from OCR text using pattern matching
   */
  extractFields(text: string, fields: Record<string, string>): Record<string, string> {
    const extracted: Record<string, string> = {}

    for (const [field, description] of Object.entries(fields)) {
      // Try multiple patterns
      const patterns = [
        new RegExp(`${field.replace(/_/g, ' ')}:?\\s*(.+?)(?:\\n|$)`, 'i'),
        new RegExp(`${description}:?\\s*(.+?)(?:\\n|$)`, 'i'),
        new RegExp(`${field}\\s*[=:]\\s*(.+?)(?:\\n|$)`, 'i'),
      ]

      for (const pattern of patterns) {
        const match = text.match(pattern)
        if (match) {
          extracted[field] = match[1].trim()
          break
        }
      }
    }

    return extracted
  }

  /**
   * Batch process multiple documents
   */
  async batchProcessDocuments(
    documents: Array<{ buffer: Buffer; mimeType: string }>
  ): Promise<OCRResult[]> {
    const results: OCRResult[] = []

    for (const doc of documents) {
      try {
        const result = await this.processDocument(doc.buffer, doc.mimeType)
        results.push(result)
      } catch (error) {
        log.error('Failed to process document in batch:', error)
        // Continue with other documents
      }
    }

    return results
  }
}
