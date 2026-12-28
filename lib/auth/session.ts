import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import type { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import type { AuthProvider, AuthUser } from '@/lib/auth/types';

export const SESSION_COOKIE_NAME = 'orbit_session';
export const OAUTH_CHALLENGE_COOKIE_NAME = 'orbit_oauth_challenge';

const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days
const CHALLENGE_TTL_SECONDS = 60 * 10; // 10 minutes

function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error('AUTH_SECRET environment variable is not configured.');
  }
  return secret;
}

function hashSessionToken(token: string): string {
  return createHmac('sha256', getAuthSecret()).update(token).digest('hex');
}

function signPayload(payload: string): string {
  const encoded = Buffer.from(payload, 'utf8').toString('base64url');
  const signature = createHmac('sha256', getAuthSecret()).update(encoded).digest('base64url');
  return `${encoded}.${signature}`;
}

function verifySignedPayload(signedValue: string): string | null {
  const dotIndex = signedValue.indexOf('.');
  if (dotIndex <= 0) return null;

  const encoded = signedValue.slice(0, dotIndex);
  const signature = signedValue.slice(dotIndex + 1);
  if (!encoded || !signature) return null;

  const expected = createHmac('sha256', getAuthSecret()).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(signature, 'utf8');
  const expBuf = Buffer.from(expected, 'utf8');
  if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    return Buffer.from(encoded, 'base64url').toString('utf8');
  } catch {
    return null;
  }
}

export function createSignedChallengeValue(cookieHeader: string): string {
  return signPayload(cookieHeader);
}

export function readSignedChallengeValue(signedValue: string | undefined): string | null {
  if (!signedValue) return null;
  return verifySignedPayload(signedValue);
}

export function setSessionCookie(response: NextResponse, token: string, expiresAt: Date): void {
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: expiresAt,
  });
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
}

export function setChallengeCookie(response: NextResponse, cookieHeader: string): void {
  response.cookies.set(OAUTH_CHALLENGE_COOKIE_NAME, createSignedChallengeValue(cookieHeader), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: CHALLENGE_TTL_SECONDS,
  });
}

export function clearChallengeCookie(response: NextResponse): void {
  response.cookies.set(OAUTH_CHALLENGE_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
}

/**
 * Generates an opaque session token, persists its HMAC-SHA256 hash in Neon `public.sessions`,
 * and returns the raw token + expiration timestamp for the HTTP-only cookie.
 */
export async function createSession(userId: string): Promise<{ token: string; expiresAt: Date }> {
  const token = randomBytes(32).toString('base64url');
  const tokenHash = hashSessionToken(token);
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);

  const sql = getDb();
  await sql`
    INSERT INTO public.sessions (user_id, token_hash, expires_at)
    VALUES (${userId}, ${tokenHash}, ${expiresAt.toISOString()})
  `;

  return { token, expiresAt };
}

/**
 * Deletes the matching session row from Neon `public.sessions`.
 */
export async function deleteSessionByToken(token: string | undefined): Promise<void> {
  if (!token || !process.env.AUTH_SECRET) return;
  const tokenHash = hashSessionToken(token);
  const sql = getDb();
  await sql`DELETE FROM public.sessions WHERE token_hash = ${tokenHash}`;
}

/**
 * Reads the `orbit_session` cookie and resolves the active user from Neon PostgreSQL.
 * Returns `null` immediately when no cookie is present.
 */
export async function getCurrentUser(): Promise<AuthUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const tokenHash = hashSessionToken(token);
    const sql = getDb();
    const rows = await sql`
      SELECT
        u.id,
        u.email,
        u.name,
        u.avatar_url AS "avatarUrl",
        u.auth_provider AS "authProvider"
      FROM public.sessions s
      INNER JOIN public.users u ON u.id = s.user_id
      WHERE s.token_hash = ${tokenHash}
        AND s.expires_at > NOW()
      LIMIT 1
    `;

    const row = rows[0] as
      | {
          id: string;
          email: string;
          name: string | null;
          avatarUrl: string | null;
          authProvider: string;
        }
      | undefined;

    if (!row) return null;

    return {
      id: row.id,
      email: row.email,
      name: row.name,
      avatarUrl: row.avatarUrl,
      authProvider: row.authProvider === 'google' ? 'google' : 'email',
    };
  } catch {
    return null;
  }
}
