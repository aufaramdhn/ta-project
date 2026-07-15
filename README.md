# AI Tugas Akhir Assistant

AI specialist yang membantu mahasiswa menyusun, mereview, dan memvalidasi laporan tugas akhir (skripsi) dalam gaya akademik formal Indonesia. Menggunakan Retrieval-Augmented Generation (RAG) atas pedoman institusi dan contoh laporan sebagai konteks, plus deteksi plagiarisme lokal sebelum submission.

## Stack

- **Framework**: Next.js 16 (App Router, React Server Components)
- **Language**: TypeScript 6 (strict mode) — lihat catatan di bawah
- **Styling**: Tailwind CSS 4 (CSS-first config via `@theme`)
- **State**: Zustand (client), React Query (server)
- **Database & Vector Store**: Supabase (PostgreSQL + pgvector)
- **AI Provider**: DeepSeek API

## Getting Started

```bash
pnpm install
pnpm dev
```

Buka [http://localhost:3000](http://localhost:3000).

Salin `.env.example` ke `.env.local` dan isi kredensial (Supabase, DeepSeek, Hugging Face, Google Custom Search) sebelum menjalankan fitur yang memanggil layanan eksternal.

## Struktur Proyek

Proyek ini pakai layered capability model (bukan Atomic Design konvensional):

| Folder | Isi |
|--------|-----|
| `app/` | Next.js App Router — route groups (`(screens)`) dan API routes (`api/`) saja |
| `tokens/` | Design tokens & TypeScript domain types |
| `elements/` | UI primitives tanpa business logic (Button, Input, dst) |
| `blocks/` | Komponen komposit dari elements |
| `modules/` | Feature slices vertikal (generator, reviewer, library, auth) |
| `shells/` | Layout shells (DashboardShell, dst) |
| `services/` | Business logic horizontal (ai, db, plagiarism, pdf, dst) |
| `lib/` | Utilities lintas fitur |
| `supabase/migrations/` | Skema database & RPC |

## Testing

```bash
pnpm test:unit          # unit + component tests (Vitest)
pnpm test:integration   # integration tests (Vitest)
pnpm test:e2e           # end-to-end tests (Playwright)
pnpm coverage           # coverage report
```

## Git Workflow

- `main` — production, protected.
- `dev` — integration branch.
- `dev-feature-<nama>` — satu branch per fitur, branch dari `dev`.

Commit pakai [Conventional Commits](https://www.conventionalcommits.org/) (`feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `perf`, `ci`).

## Catatan

- TypeScript dipin ke `6.0.3`, bukan versi 7 terbaru — TypeScript 7's Go-native compiler bikin `next build` crash di Next.js 16.2.10. Akan di-upgrade begitu Next.js support.
