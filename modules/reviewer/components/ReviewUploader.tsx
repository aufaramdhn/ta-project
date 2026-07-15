import { TextArea } from '@/elements/TextArea';
import { Select } from '@/elements/Select';
import { Typography } from '@/elements/Typography';
import { useReviewerStore, FOCUS_AREAS, type FocusArea } from '@/modules/reviewer/stores/reviewerStore';
import type { BabId } from '@/tokens/types/domain.types';

const BAB_OPTIONS: { value: BabId; label: string }[] = [
  { value: 'bab1', label: 'BAB 1 - Pendahuluan' },
  { value: 'bab2', label: 'BAB 2 - Tinjauan Pustaka' },
  { value: 'bab3', label: 'BAB 3 - Metodologi Penelitian' },
  { value: 'bab4', label: 'BAB 4 - Hasil dan Pembahasan' },
  { value: 'bab5', label: 'BAB 5 - Kesimpulan dan Saran' },
];

const FOCUS_AREA_LABELS: Record<FocusArea, string> = {
  methodology: 'Metodologi',
  theory: 'Teori',
  grammar: 'Tata Bahasa',
  structure: 'Struktur',
};

/** Per PRD_AI_Tugas_Akhir.md section 10.2 functional requirements 1-3. */
export function ReviewUploader() {
  const documentText = useReviewerStore((s) => s.documentText);
  const setDocumentText = useReviewerStore((s) => s.setDocumentText);
  const selectedBab = useReviewerStore((s) => s.selectedBab);
  const setSelectedBab = useReviewerStore((s) => s.setSelectedBab);
  const focusAreas = useReviewerStore((s) => s.focusAreas);
  const toggleFocusArea = useReviewerStore((s) => s.toggleFocusArea);

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Typography variant="label">BAB yang Direview</Typography>
        <Select
          options={BAB_OPTIONS}
          value={selectedBab ?? undefined}
          onValueChange={(v) => setSelectedBab(v as BabId)}
          placeholder="Pilih BAB..."
          aria-label="BAB yang direview"
        />
      </div>

      <div className="space-y-2">
        <Typography variant="label">Draf Laporan</Typography>
        <TextArea
          value={documentText}
          onChange={(e) => setDocumentText(e.target.value)}
          placeholder="Tempel draf BAB yang ingin direview (minimal 200 karakter)..."
          className="min-h-48"
          aria-label="Draf laporan"
        />
      </div>

      <div className="space-y-2">
        <Typography variant="label">Fokus Area (opsional)</Typography>
        <div className="flex flex-wrap gap-2">
          {FOCUS_AREAS.map((area) => (
            <button
              key={area}
              type="button"
              onClick={() => toggleFocusArea(area)}
              className={`rounded-[var(--radius-full)] border px-3 py-1 text-body-sm transition-colors ${
                focusAreas.includes(area)
                  ? 'border-accent-500 bg-accent-50 text-accent-700'
                  : 'border-base-300 text-base-600 hover:bg-base-100'
              }`}
            >
              {FOCUS_AREA_LABELS[area]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
