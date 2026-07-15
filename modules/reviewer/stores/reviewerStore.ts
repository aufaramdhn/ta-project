import { create } from 'zustand';
import type { BabId, ReviewResult } from '@/tokens/types/domain.types';

const FOCUS_AREAS = ['methodology', 'theory', 'grammar', 'structure'] as const;
export type FocusArea = (typeof FOCUS_AREAS)[number];

export interface ReviewerState {
  selectedBab: BabId | null;
  documentText: string;
  focusAreas: FocusArea[];
  result: ReviewResult | null;
  isReviewing: boolean;
  error: string | null;
  setSelectedBab: (bab: BabId) => void;
  setDocumentText: (text: string) => void;
  toggleFocusArea: (area: FocusArea) => void;
  startReview: () => void;
  setResult: (result: ReviewResult) => void;
  setError: (error: string) => void;
  reset: () => void;
}

const initialState = {
  selectedBab: null,
  documentText: '',
  focusAreas: [],
  result: null,
  isReviewing: false,
  error: null,
} satisfies Partial<ReviewerState>;

/** Per PRD_AI_Tugas_Akhir.md section 11.1 — one Zustand store per module. */
export const useReviewerStore = create<ReviewerState>((set) => ({
  ...initialState,
  setSelectedBab: (bab) => set({ selectedBab: bab }),
  setDocumentText: (text) => set({ documentText: text }),
  toggleFocusArea: (area) =>
    set((state) => ({
      focusAreas: state.focusAreas.includes(area)
        ? state.focusAreas.filter((a) => a !== area)
        : [...state.focusAreas, area],
    })),
  startReview: () => set({ isReviewing: true, error: null }),
  setResult: (result) => set({ result, isReviewing: false }),
  setError: (error) => set({ error, isReviewing: false }),
  reset: () => set(initialState),
}));

export { FOCUS_AREAS };
