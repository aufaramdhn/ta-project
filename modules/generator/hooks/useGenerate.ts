import { useMutation } from '@tanstack/react-query';
import type { GenerationPayload } from '@/tokens/types/domain.types';
import type { ApiResponse } from '@/tokens/types/api.types';
import { useGeneratorStore } from '@/modules/generator/stores/generatorStore';
import { getOrCreateAnonSessionId } from '@/lib/utils/anonSession';
import { useToastStore } from '@/blocks/Toast';

type GenerateApiData = {
  bab: GenerationPayload['bab'];
  generatedText: string;
  plagiarismMetrics: import('@/tokens/types/domain.types').PlagiarismMetrics;
  tokensUsed: number;
  modelUsed: string;
};

async function postGenerate(payload: GenerationPayload): Promise<GenerateApiData> {
  const response = await fetch('/api/generate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-anon-session-id': getOrCreateAnonSessionId(),
    },
    body: JSON.stringify(payload),
  });

  const body = (await response.json()) as ApiResponse<GenerateApiData>;

  if (!body.success) {
    throw new Error(body.error.message);
  }

  return body.data;
}

/** Per PRD_AI_Tugas_Akhir.md section 11.2: generation mutation with onSuccess/onError wired into generatorStore. */
export function useGenerate() {
  const startGeneration = useGeneratorStore((s) => s.startGeneration);
  const setResult = useGeneratorStore((s) => s.setResult);
  const setError = useGeneratorStore((s) => s.setError);

  return useMutation({
    mutationFn: (payload: GenerationPayload) => {
      startGeneration();
      return postGenerate(payload);
    },
    onSuccess: (data) => {
      setResult({
        bab: data.bab,
        generatedText: data.generatedText,
        rawText: data.generatedText,
        plagiarismMetrics: data.plagiarismMetrics,
        contextUsed: 0,
        tokensUsed: data.tokensUsed,
        modelUsed: data.modelUsed,
      });
    },
    onError: (error: Error) => {
      setError(error.message);
      useToastStore.getState().show(error.message, 'error');
    },
  });
}
