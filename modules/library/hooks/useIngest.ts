import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { BabId, CitationStyle, DocumentType } from '@/tokens/types/domain.types';
import type { ApiResponse } from '@/tokens/types/api.types';
import { useLibraryStore } from '@/modules/library/stores/libraryStore';
import { useToastStore } from '@/blocks/Toast';

export interface IngestFormInput {
  file: File;
  title: string;
  description?: string;
  fileType: DocumentType;
  babScope: BabId[] | null;
  faculty?: string;
  department?: string;
  citationStyle?: CitationStyle;
}

interface IngestResponseData {
  documentId: string;
  chunksCreated: number;
  status: string;
}

async function postIngest(input: IngestFormInput): Promise<IngestResponseData> {
  const formData = new FormData();
  formData.set('file', input.file);
  formData.set(
    'metadata',
    JSON.stringify({
      title: input.title,
      description: input.description,
      fileType: input.fileType,
      babScope: input.babScope,
      faculty: input.faculty,
      department: input.department,
      citationStyle: input.citationStyle,
    }),
  );

  const response = await fetch('/api/ingest', { method: 'POST', body: formData });
  const body = (await response.json()) as ApiResponse<IngestResponseData>;

  if (!body.success) throw new Error(body.error.message);
  return body.data;
}

/** Per PRD_AI_Tugas_Akhir.md section 10.3. Invalidates the document list on success. */
export function useIngest() {
  const queryClient = useQueryClient();
  const startUpload = useLibraryStore((s) => s.startUpload);
  const finishUpload = useLibraryStore((s) => s.finishUpload);
  const setUploadError = useLibraryStore((s) => s.setUploadError);

  return useMutation({
    mutationFn: (input: IngestFormInput) => {
      startUpload();
      return postIngest(input);
    },
    onSuccess: () => {
      finishUpload();
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      useToastStore.getState().show('Dokumen berhasil diupload dan diindeks.', 'success');
    },
    onError: (error: Error) => {
      setUploadError(error.message);
      useToastStore.getState().show(error.message, 'error');
    },
  });
}
