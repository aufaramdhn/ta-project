import { createHash, randomUUID } from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { BabId, CitationStyle, DocumentType } from '@/tokens/types/domain.types';
import { extractAndChunkPdf } from '@/services/pdf/pdfExtractor';
import { embedTexts } from '@/services/embedding/huggingFaceClient';
import { insertDocument, insertDocumentChunks } from '@/services/db/documentRepository';
import { AiGatewayError } from '@/services/http/errorHandler';

const DEFAULT_MAX_FILE_SIZE_MB = 20;

export interface IngestDocumentInput {
  file: Buffer;
  fileName: string;
  mimeType: string;
  title: string;
  description?: string;
  fileType: DocumentType;
  babScope: BabId[] | null;
  faculty?: string;
  department?: string;
  citationStyle?: CitationStyle;
  isPublic?: boolean;
  uploadedBy: string;
}

export interface IngestDocumentResult {
  documentId: string;
  chunksCreated: number;
}

/**
 * Per PRD_AI_Tugas_Akhir.md section 10.3 functional requirements 3-6:
 * upload to Storage, extract + chunk, embed, insert chunks.
 */
export async function ingestDocument(
  supabase: SupabaseClient,
  input: IngestDocumentInput,
): Promise<IngestDocumentResult> {
  if (input.mimeType !== 'application/pdf') {
    throw new AiGatewayError('Only PDF files are supported.', 'INVALID_FILE_TYPE');
  }

  const maxBytes = (Number(process.env.MAX_FILE_SIZE_MB) || DEFAULT_MAX_FILE_SIZE_MB) * 1024 * 1024;
  if (input.file.byteLength > maxBytes) {
    throw new AiGatewayError('File exceeds the maximum allowed size.', 'FILE_TOO_LARGE');
  }

  const fileHash = createHash('sha256').update(input.file).digest('hex');
  const storagePath = `${input.fileType}/${randomUUID()}-${input.fileName}`;

  const { error: uploadError } = await supabase.storage
    .from('documents')
    .upload(storagePath, input.file, { contentType: 'application/pdf' });
  if (uploadError) throw uploadError;

  const document = await insertDocument(supabase, {
    title: input.title,
    description: input.description,
    filePath: storagePath,
    fileName: input.fileName,
    fileSizeBytes: input.file.byteLength,
    fileHash,
    fileType: input.fileType,
    babScope: input.babScope,
    faculty: input.faculty,
    department: input.department,
    citationStyle: input.citationStyle,
    isPublic: input.isPublic,
    uploadedBy: input.uploadedBy,
  });

  const chunks = await extractAndChunkPdf(input.file);
  const embeddings = chunks.length > 0 ? await embedTexts(chunks.map((c) => c.content)) : [];
  await insertDocumentChunks(supabase, document.id, chunks, embeddings);

  return { documentId: document.id, chunksCreated: chunks.length };
}
