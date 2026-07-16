export interface FacultyTemplate {
  citationGuidance: string;
  vocabularyNote: string;
}

/**
 * Per PRD_AI_Tugas_Akhir.md section 15 Phase 5: faculty-specific prompt
 * templates, layered on top of BAB_PROMPTS (personaLibrary.ts). Keyed by the
 * free-text `faculty` field on GenerationPayload — add entries as
 * institutional faculties are onboarded. An unrecognized or missing faculty
 * falls back to the general persona with no override; this is expected, not
 * an error.
 */
export const FACULTY_TEMPLATES: Record<string, FacultyTemplate> = {
  Ekonomi: {
    citationGuidance:
      'Kutip sumber data statistik resmi (BPS, OJK, Bank Indonesia) secara eksplisit saat menyebut angka atau tren ekonomi.',
    vocabularyNote:
      'Gunakan istilah ekonomi/manajemen baku ("daya saing", "profitabilitas", "efisiensi pasar") secara tepat sesuai konteks.',
  },
  Teknik: {
    citationGuidance:
      'Kutip standar teknis (SNI, ISO) jika relevan, dan jelaskan spesifikasi atau parameter teknis secara presisi.',
    vocabularyNote:
      'Gunakan istilah teknis baku sesuai bidang (mis. toleransi, efisiensi termal, load factor) tanpa penyederhanaan berlebihan.',
  },
  Hukum: {
    citationGuidance:
      'Kutip peraturan perundang-undangan dengan format resmi (nomor, tahun, pasal) dan yurisprudensi jika relevan.',
    vocabularyNote: 'Gunakan terminologi hukum baku (mis. "das sollen", "das sein", asas hukum) secara konsisten.',
  },
};

export function getFacultyTemplate(faculty?: string): FacultyTemplate | null {
  if (!faculty) return null;
  return FACULTY_TEMPLATES[faculty] ?? null;
}
