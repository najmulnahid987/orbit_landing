import { getDb } from '@/lib/db';
import type { AuthUser } from '@/lib/auth/types';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeAndValidateEmail(rawEmail: unknown): string | null {
  if (typeof rawEmail !== 'string') return null;
  const email = rawEmail.trim().toLowerCase();
  if (!email || email.length > 320 || !EMAIL_PATTERN.test(email)) {
    return null;
  }
  return email;
}

/**
 * Inserts or updates a user for passwordless/unverified email sign-in.
 */
export async function upsertEmailUser(email: string): Promise<AuthUser> {
  const sql = getDb();
  const rows = await sql`
    INSERT INTO public.users (email, auth_provider, last_login_at)
    VALUES (${email}, 'email', NOW())
    ON CONFLICT (email)
    DO UPDATE SET
      last_login_at = NOW()
    RETURNING
      id,
      email,
      name,
      avatar_url AS "avatarUrl",
      auth_provider AS "authProvider"
  `;

  const row = rows[0] as {
    id: string;
    email: string;
    name: string | null;
    avatarUrl: string | null;
    authProvider: string;
  };

  return {
    id: row.id,
    email: row.email,
    name: row.name,
    avatarUrl: row.avatarUrl,
    authProvider: row.authProvider === 'google' ? 'google' : 'email',
  };
}

export interface GoogleProfileInput {
  email: string;
  name: string | null;
  avatarUrl: string | null;
  googleSub: string;
}

/**
 * Inserts or updates a user authenticated via Neon Auth Google OAuth.
 */
export async function upsertGoogleUser(profile: GoogleProfileInput): Promise<AuthUser> {
  const sql = getDb();
  const normalizedEmail = profile.email.trim().toLowerCase();

  const rows = await sql`
    INSERT INTO public.users (email, name, avatar_url, auth_provider, google_sub, last_login_at)
    VALUES (${normalizedEmail}, ${profile.name}, ${profile.avatarUrl}, 'google', ${profile.googleSub}, NOW())
    ON CONFLICT (email)
    DO UPDATE SET
      name = COALESCE(EXCLUDED.name, public.users.name),
      avatar_url = COALESCE(EXCLUDED.avatar_url, public.users.avatar_url),
      auth_provider = 'google',
      google_sub = COALESCE(EXCLUDED.google_sub, public.users.google_sub),
      last_login_at = NOW()
    RETURNING
      id,
      email,
      name,
      avatar_url AS "avatarUrl",
      auth_provider AS "authProvider"
  `;

  const row = rows[0] as {
    id: string;
    email: string;
    name: string | null;
    avatarUrl: string | null;
    authProvider: string;
  };

  return {
    id: row.id,
    email: row.email,
    name: row.name,
    avatarUrl: row.avatarUrl,
    authProvider: 'google',
  };
}
