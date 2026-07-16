'use client';

import { useEffect } from 'react';
import { createBrowserSupabaseClient } from '@/services/db/supabaseClient';
import { useAuthStore } from '@/modules/auth/stores/authStore';

/** Syncs Supabase's auth session into authStore. Mount once near the app root (see app/providers.tsx). */
export function useAuth() {
  const user = useAuthStore((s) => s.user);
  const isLoading = useAuthStore((s) => s.isLoading);
  const setUser = useAuthStore((s) => s.setUser);
  const setLoading = useAuthStore((s) => s.setLoading);

  useEffect(() => {
    const supabase = createBrowserSupabaseClient();

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ? { id: session.user.id, email: session.user.email ?? '' } : null);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ? { id: session.user.id, email: session.user.email ?? '' } : null);
    });

    return () => subscription.unsubscribe();
  }, [setUser, setLoading]);

  return { user, isLoading };
}
