'use client';

import { useQueryClient } from '@tanstack/react-query';
import { DocumentCard } from '@/blocks/DocumentCard';
import { Typography } from '@/elements/Typography';
import { Skeleton } from '@/elements/Skeleton';
import { useDocumentList } from '@/modules/library/hooks/useDocumentList';
import { useLibraryStore } from '@/modules/library/stores/libraryStore';

/** Per PRD_AI_Tugas_Akhir.md section 10.3 functional requirement 7. */
export function DocumentList() {
  const filters = useLibraryStore((s) => s.filters);
  const { data: documents, isLoading } = useDocumentList(filters);
  const queryClient = useQueryClient();

  async function handleDelete(id: string) {
    await fetch(`/api/documents/${id}`, { method: 'DELETE' });
    queryClient.invalidateQueries({ queryKey: ['documents'] });
  }

  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-16 w-full" radius="md" />
        <Skeleton className="h-16 w-full" radius="md" />
      </div>
    );
  }

  if (!documents?.length) {
    return (
      <Typography variant="bodySm" className="text-base-400">
        Belum ada dokumen yang diupload.
      </Typography>
    );
  }

  return (
    <div className="space-y-3">
      {documents.map((doc) => (
        <DocumentCard key={doc.id} document={doc} onDelete={handleDelete} />
      ))}
    </div>
  );
}
