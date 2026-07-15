import { FileText } from 'lucide-react';
import { Typography } from '@/elements/Typography';
import { Button } from '@/elements/Button';
import type { DocumentMeta } from '@/tokens/types/domain.types';

export interface DocumentCardProps {
  document: DocumentMeta;
  onDelete?: (id: string) => void;
}

/** Per docs/DESIGN_SYSTEM_Dashboard.md section 6.2 (Document Card, Library Module). */
export function DocumentCard({ document, onDelete }: DocumentCardProps) {
  return (
    <div className="group flex items-center gap-4 rounded-[var(--radius-md)] border border-base-200 bg-base-100 p-4 transition-colors hover:border-accent-200 hover:shadow-[var(--shadow-sm)]">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-accent-50 text-accent-600">
        <FileText className="h-5 w-5" aria-hidden="true" />
      </div>

      <div className="min-w-0 flex-1">
        <Typography variant="h4" className="truncate">
          {document.title}
        </Typography>
        <Typography variant="bodyXs" className="text-base-500">
          {document.fileType === 'guideline' ? 'Pedoman' : 'Contoh Laporan'}
          {document.faculty ? ` / ${document.faculty}` : ''}
          {document.babScope?.length ? ` / ${document.babScope.join(', ')}` : ''}
        </Typography>
      </div>

      {onDelete && (
        <Button
          variant="ghost"
          size="compact"
          className="text-danger-500 opacity-0 group-hover:opacity-100"
          onClick={() => onDelete(document.id)}
        >
          Delete
        </Button>
      )}
    </div>
  );
}
