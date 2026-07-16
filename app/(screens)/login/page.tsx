import { AuthShell } from '@/shells/AuthShell';
import { LoginForm } from '@/modules/auth';

/** Per PRD_AI_Tugas_Akhir.md section 13.2. */
export default function LoginPage() {
  return (
    <AuthShell title="Masuk">
      <LoginForm />
    </AuthShell>
  );
}
