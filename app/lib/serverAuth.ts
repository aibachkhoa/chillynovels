import { NextRequest } from 'next/server';
import { isAdminEmail } from './admin';

/**
 * Verify the Firebase ID token sent in `Authorization: Bearer <token>`
 * and make sure it belongs to an admin. Uses the Identity Toolkit REST API,
 * which rejects invalid / expired / forged tokens.
 */
export async function requireAdmin(request: NextRequest): Promise<boolean> {
  const header = request.headers.get('authorization') || '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!match || !apiKey) return false;

  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken: match[1] }),
        cache: 'no-store',
      }
    );
    if (!res.ok) return false;
    const data = await res.json();
    const user = data?.users?.[0];
    return Boolean(user && user.emailVerified !== false && isAdminEmail(user.email));
  } catch {
    return false;
  }
}
