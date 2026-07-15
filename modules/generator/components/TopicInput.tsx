import { TextArea } from '@/elements/TextArea';
import { useGeneratorStore } from '@/modules/generator/stores/generatorStore';

/** Per docs/DESIGN_SYSTEM_Dashboard.md section 7.1: TextArea, min-height 6rem. */
export function TopicInput() {
  const topic = useGeneratorStore((s) => s.topic);
  const setTopic = useGeneratorStore((s) => s.setTopic);

  return (
    <TextArea
      value={topic}
      onChange={(e) => setTopic(e.target.value)}
      placeholder="Tuliskan judul penelitian atau topik utama..."
      className="min-h-24"
      aria-label="Topik penelitian"
    />
  );
}
