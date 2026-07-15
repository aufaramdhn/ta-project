import { create } from 'zustand';
import type { BabId, DocumentType } from '@/tokens/types/domain.types';

export interface LibraryFilters {
  fileType?: DocumentType;
  bab?: BabId;
  faculty?: string;
}

export interface LibraryState {
  filters: LibraryFilters;
  isUploading: boolean;
  uploadError: string | null;
  setFilters: (filters: LibraryFilters) => void;
  startUpload: () => void;
  finishUpload: () => void;
  setUploadError: (error: string | null) => void;
}

/** Per PRD_AI_Tugas_Akhir.md section 11.1 — one Zustand store per module. */
export const useLibraryStore = create<LibraryState>((set) => ({
  filters: {},
  isUploading: false,
  uploadError: null,
  setFilters: (filters) => set({ filters }),
  startUpload: () => set({ isUploading: true, uploadError: null }),
  finishUpload: () => set({ isUploading: false }),
  setUploadError: (error) => set({ uploadError: error, isUploading: false }),
}));
