import { useQuery } from '@tanstack/react-query';
import type { DocumentMeta } from '@/tokens/types/domain.types';
import type { ApiResponse } from '@/tokens/types/api.types';
import type { LibraryFilters } from '@/modules/library/stores/libraryStore';

async function fetchDocuments(filters: LibraryFilters): Promise<DocumentMeta[]> {
  const params = new URLSearchParams();
  if (filters.fileType) params.set('fileType', filters.fileType);
  if (filters.bab) params.set('bab', filters.bab);
  if (filters.faculty) params.set('faculty', filters.faculty);

  const response = await fetch(`/api/documents?${params.toString()}`);
  const body = (await response.json()) as ApiResponse<DocumentMeta[]>;

  if (!body.success) throw new Error(body.error.message);
  return body.data;
}

/** Per PRD_AI_Tugas_Akhir.md section 11.2: useQuery(['documents', filters], fetchDocuments). */
export function useDocumentList(filters: LibraryFilters) {
  return useQuery({
    queryKey: ['documents', filters],
    queryFn: () => fetchDocuments(filters),
  });
}
