import { TextArea } from '@/elements/TextArea';
import { useGeneratorStore } from '@/modules/generator/stores/generatorStore';

/**
 * Per docs/DESIGN_SYSTEM_Dashboard.md section 7.1: "Additional Context" is a
 * plain TextArea (method/variables/instructions), not a file upload — file
 * ingestion for RAG lives in modules/library (Phase 2).
 */
export function ContextUploader() {
  const additionalContext = useGeneratorStore((s) => s.additionalContext);
  const setAdditionalContext = useGeneratorStore((s) => s.setAdditionalContext);

  return (
    <TextArea
      value={additionalContext}
      onChange={(e) => setAdditionalContext(e.target.value)}
      placeholder="Metode, variabel, atau instruksi khusus..."
      className="min-h-16"
      aria-label="Konteks tambahan"
    />
  );
}
