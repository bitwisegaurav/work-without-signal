import type { Visit } from '../domain/types';

const url = process.env.EXPO_PUBLIC_API_URL ?? '';
const key = process.env.EXPO_PUBLIC_API_KEY ?? '';
const real = (s: string) => s !== '' && !s.startsWith('[');

/** True only when both env vars hold real (non-placeholder) values. */
export const isHttpApiConfigured = real(url) && real(key);

/** Real backend. Idempotency-Key = visit id, so server-side retries are safe too. Notes/photos are not sent. */
export async function postVisit(v: Visit): Promise<{ ok: true; duplicate: boolean }> {
  const res = await fetch(`${url.replace(/\/$/, '')}/visits`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`,
      'Idempotency-Key': v.id,
    },
    body: JSON.stringify({ id: v.id, shopName: v.shopName, outcome: v.outcome, createdAt: v.createdAt }),
  });
  if (!res.ok) throw new Error(`Server responded ${res.status}`);
  return { ok: true, duplicate: res.status === 200 };
}
