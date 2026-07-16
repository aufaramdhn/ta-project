'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '@/elements/Input';
import { Button } from '@/elements/Button';
import { Typography } from '@/elements/Typography';
import { signInWithPassword, signUpWithPassword, signInWithMagicLink } from '@/modules/auth/api/signIn';

type Mode = 'sign-in' | 'sign-up' | 'magic-link';

/** Per PRD_AI_Tugas_Akhir.md section 13.2. */
export function LoginForm() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>('sign-in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [magicLinkSent, setMagicLinkSent] = useState(false);

  async function handleSubmit() {
    setIsSubmitting(true);
    setError(null);

    try {
      if (mode === 'sign-in') {
        await signInWithPassword(email, password);
        router.push('/generator');
      } else if (mode === 'sign-up') {
        await signUpWithPassword(email, password);
        router.push('/generator');
      } else {
        await signInWithMagicLink(email);
        setMagicLinkSent(true);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal masuk. Coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  }

  if (magicLinkSent) {
    return (
      <Typography variant="bodySm" className="text-base-600">
        Link masuk sudah dikirim ke {email}. Cek email kamu.
      </Typography>
    );
  }

  return (
    <div className="space-y-4">
      <Input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />

      {mode !== 'magic-link' && (
        <Input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      )}

      <Button
        variant="primary"
        className="w-full"
        isLoading={isSubmitting}
        disabled={!email || (mode !== 'magic-link' && !password)}
        onClick={handleSubmit}
      >
        {mode === 'sign-in' ? 'Masuk' : mode === 'sign-up' ? 'Daftar' : 'Kirim Link Masuk'}
      </Button>

      {error && (
        <Typography variant="bodyXs" className="text-danger-500">
          {error}
        </Typography>
      )}

      <div className="flex justify-between">
        <button
          type="button"
          className="text-body-xs text-accent-500 hover:underline"
          onClick={() => setMode(mode === 'sign-in' ? 'sign-up' : 'sign-in')}
        >
          {mode === 'sign-in' ? 'Belum punya akun? Daftar' : 'Sudah punya akun? Masuk'}
        </button>
        <button
          type="button"
          className="text-body-xs text-accent-500 hover:underline"
          onClick={() => setMode('magic-link')}
        >
          Pakai link email
        </button>
      </div>
    </div>
  );
}
