import { create } from 'zustand';
import type { BabId, GenerationResult } from '@/tokens/types/domain.types';

/** Per PRD_AI_Tugas_Akhir.md section 11.1. Zustand store owned by the generator module. */
export interface GeneratorState {
  selectedBab: BabId | null;
  topic: string;
  additionalContext: string;
  generatedResult: GenerationResult | null;
  isGenerating: boolean;
  error: string | null;
  setSelectedBab: (bab: BabId) => void;
  setTopic: (topic: string) => void;
  setAdditionalContext: (ctx: string) => void;
  startGeneration: () => void;
  setResult: (result: GenerationResult) => void;
  setError: (error: string) => void;
  reset: () => void;
}

const initialState = {
  selectedBab: null,
  topic: '',
  additionalContext: '',
  generatedResult: null,
  isGenerating: false,
  error: null,
} satisfies Partial<GeneratorState>;

export const useGeneratorStore = create<GeneratorState>((set) => ({
  ...initialState,
  setSelectedBab: (bab) => set({ selectedBab: bab }),
  setTopic: (topic) => set({ topic }),
  setAdditionalContext: (ctx) => set({ additionalContext: ctx }),
  startGeneration: () => set({ isGenerating: true, error: null }),
  setResult: (result) => set({ generatedResult: result, isGenerating: false }),
  setError: (error) => set({ error, isGenerating: false }),
  reset: () => set(initialState),
}));
