'use client';

import { useRef, useState } from 'react';
import type { DragEvent } from 'react';
import { UploadCloud } from 'lucide-react';
import { Button } from '@/elements/Button';
import { Input } from '@/elements/Input';
import { Select } from '@/elements/Select';
import { Typography } from '@/elements/Typography';
import { useIngest } from '@/modules/library/hooks/useIngest';
import { useLibraryStore } from '@/modules/library/stores/libraryStore';
import type { DocumentType } from '@/tokens/types/domain.types';

const FILE_TYPE_OPTIONS = [
  { value: 'guideline', label: 'Pedoman Institusi' },
  { value: 'example_report', label: 'Contoh Laporan' },
];

/** Per PRD_AI_Tugas_Akhir.md section 10.3 functional requirements 1-2. */
export function UploadDropzone() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [fileType, setFileType] = useState<DocumentType>('guideline');
  const [faculty, setFaculty] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const { mutate: ingest, isPending } = useIngest();
  const uploadError = useLibraryStore((s) => s.uploadError);

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    const dropped = event.dataTransfer.files[0];
    if (dropped?.type === 'application/pdf') setFile(dropped);
  }

  function handleSubmit() {
    if (!file || !title.trim()) return;
    ingest(
      { file, title, fileType, babScope: null, faculty: faculty || undefined },
      { onSuccess: () => { setFile(null); setTitle(''); setFaculty(''); } },
    );
  }

  return (
    <div className="space-y-4 rounded-[var(--radius-md)] border border-base-200 bg-base-100 p-6">
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`flex cursor-pointer flex-col items-center gap-2 rounded-[var(--radius-md)] border-2 border-dashed p-8 text-center transition-colors ${
          isDragging ? 'border-accent-500 bg-accent-50' : 'border-base-300'
        }`}
      >
        <UploadCloud className="h-8 w-8 text-base-400" aria-hidden="true" />
        <Typography variant="bodySm" className="text-base-500">
          {file ? file.name : 'Drag & drop PDF, atau klik untuk memilih file (maks 20MB)'}
        </Typography>
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
      </div>

      <Input placeholder="Judul dokumen" value={title} onChange={(e) => setTitle(e.target.value)} />

      <div className="grid grid-cols-2 gap-3">
        <Select
          options={FILE_TYPE_OPTIONS}
          value={fileType}
          onValueChange={(v) => setFileType(v as DocumentType)}
          aria-label="Tipe dokumen"
        />
        <Input placeholder="Fakultas (opsional)" value={faculty} onChange={(e) => setFaculty(e.target.value)} />
      </div>

      <Button
        variant="primary"
        className="w-full"
        isLoading={isPending}
        disabled={!file || !title.trim()}
        onClick={handleSubmit}
      >
        Upload
      </Button>

      {uploadError && (
        <Typography variant="bodyXs" className="text-danger-500">
          {uploadError}
        </Typography>
      )}
    </div>
  );
}
