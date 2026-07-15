import { Typography } from '@/elements/Typography';

export interface CommentListProps {
  suggestedChanges: string[];
}

/** Per PRD_AI_Tugas_Akhir.md section 10.2 functional requirement 7: suggested changes as actionable items. */
export function CommentList({ suggestedChanges }: CommentListProps) {
  if (suggestedChanges.length === 0) return null;

  return (
    <div className="space-y-2">
      <Typography variant="h4">Saran Perbaikan</Typography>
      <ul className="space-y-2">
        {suggestedChanges.map((change, index) => (
          <li
            key={index}
            className="rounded-[var(--radius-sm)] border border-base-200 bg-base-100 p-3 text-body-sm text-base-700"
          >
            {change}
          </li>
        ))}
      </ul>
    </div>
  );
}
