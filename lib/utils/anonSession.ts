const STORAGE_KEY = 'ta-anon-session-id';

/**
 * Per docs/API_SPECIFICATION.md `anonRateLimit` security scheme: a UUID
 * generated client-side and stored in localStorage, sent as the
 * `x-anon-session-id` header so the server can track the anonymous trial
 * limit (PRD section 13.2) without relying on IP address.
 */
export function getOrCreateAnonSessionId(): string {
  if (typeof window === 'undefined') return '';

  let id = localStorage.getItem(STORAGE_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(STORAGE_KEY, id);
  }
  return id;
}
