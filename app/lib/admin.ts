// Admin emails are configured via env (comma-separated), never hardcoded in the repo.
// NEXT_PUBLIC_ADMIN_EMAILS is used for UI gating on the client;
// ADMIN_EMAILS (server-only) takes precedence on the server if set.
export const CONTACT_EMAIL = 'contact@aibachkhoa.com';

function parseEmails(value: string | undefined): string[] {
  return (value || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function getAdminEmails(): string[] {
  const serverOnly = typeof window === 'undefined' ? process.env.ADMIN_EMAILS : undefined;
  return parseEmails(serverOnly || process.env.NEXT_PUBLIC_ADMIN_EMAILS);
}

export function isAdminEmail(email: string | null | undefined): boolean {
  return Boolean(email && getAdminEmails().includes(email.toLowerCase()));
}
