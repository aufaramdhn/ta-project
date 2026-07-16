'use client';

import { DashboardShell } from '@/shells/DashboardShell';
import { Typography } from '@/elements/Typography';
import { Button } from '@/elements/Button';
import {
  BabSelector,
  TopicInput,
  ContextUploader,
  OutputViewer,
  useGenerate,
  useGeneratorStore,
} from '@/modules/generator';

const MIN_TOPIC_LENGTH = 10;

/** Per docs/DESIGN_SYSTEM_Dashboard.md section 7.1 (Generator split-pane layout). */
export default function GeneratorPage() {
  const selectedBab = useGeneratorStore((s) => s.selectedBab);
  const topic = useGeneratorStore((s) => s.topic);
  const additionalContext = useGeneratorStore((s) => s.additionalContext);
  const generatedResult = useGeneratorStore((s) => s.generatedResult);
  const isGenerating = useGeneratorStore((s) => s.isGenerating);
  const error = useGeneratorStore((s) => s.error);

  const { mutate: generate } = useGenerate();

  const canGenerate = Boolean(selectedBab) && topic.trim().length >= MIN_TOPIC_LENGTH && !isGenerating;

  function handleGenerate() {
    if (!selectedBab || !canGenerate) return;
    generate({ bab: selectedBab, topic, additionalContext });
  }

  return (
    <DashboardShell activePath="/generator" pageTitle="Generator / BAB 1 - Pendahuluan">
      <div className="flex flex-col gap-8 lg:flex-row">
        <aside className="w-full shrink-0 space-y-5 rounded-[var(--radius-md)] border border-base-200 bg-base-100 p-6 lg:w-96">
          <div className="space-y-2">
            <Typography variant="label">BAB</Typography>
            <BabSelector />
          </div>

          <div className="space-y-2">
            <Typography variant="label">Topik Penelitian</Typography>
            <TopicInput />
          </div>

          <div className="space-y-2">
            <Typography variant="label">Konteks Tambahan</Typography>
            <ContextUploader />
          </div>

          <Button
            variant="primary"
            size="large"
            className="w-full"
            isLoading={isGenerating}
            disabled={!canGenerate}
            onClick={handleGenerate}
          >
            Generate
          </Button>

          {error && (
            <Typography variant="bodyXs" className="text-danger-500">
              {error}
            </Typography>
          )}
        </aside>

        <section className="min-w-0 flex-1">
          <OutputViewer result={generatedResult} isGenerating={isGenerating} />
        </section>
      </div>
    </DashboardShell>
  );
}
