import { Select } from '@/elements/Select';
import { useGeneratorStore } from '@/modules/generator/stores/generatorStore';
import type { BabId } from '@/tokens/types/domain.types';

const BAB_OPTIONS: { value: BabId; label: string }[] = [
  { value: 'bab1', label: 'BAB 1 - Pendahuluan' },
  { value: 'bab2', label: 'BAB 2 - Tinjauan Pustaka' },
  { value: 'bab3', label: 'BAB 3 - Metodologi Penelitian' },
  { value: 'bab4', label: 'BAB 4 - Hasil dan Pembahasan' },
  { value: 'bab5', label: 'BAB 5 - Kesimpulan dan Saran' },
  { value: 'review', label: 'Review' },
];

/** Per PRD_AI_Tugas_Akhir.md section 10.1 functional requirement 1. */
export function BabSelector() {
  const selectedBab = useGeneratorStore((s) => s.selectedBab);
  const setSelectedBab = useGeneratorStore((s) => s.setSelectedBab);

  return (
    <Select
      options={BAB_OPTIONS}
      value={selectedBab ?? undefined}
      onValueChange={(value) => setSelectedBab(value as BabId)}
      placeholder="Pilih BAB..."
      aria-label="Pilih BAB"
    />
  );
}
