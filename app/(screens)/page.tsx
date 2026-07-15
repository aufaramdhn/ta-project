import Link from 'next/link';
import { Typography } from '@/elements/Typography';
import { Button } from '@/elements/Button';

/** Landing / Home screen. Per PRD_AI_Tugas_Akhir.md section 6.1 (screens/page.tsx). */
export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center gap-6 px-6 text-center">
      <Typography variant="display">AI Tugas Akhir Assistant</Typography>
      <Typography variant="bodyLg" className="text-base-500">
        Spesialis AI yang membantu menyusun, mereview, dan memvalidasi laporan tugas akhir
        dalam gaya akademik formal Indonesia, dibimbing oleh pedoman institusi.
      </Typography>
      <Link href="/generator">
        <Button variant="primary" size="large">
          Mulai Generate
        </Button>
      </Link>
    </main>
  );
}
