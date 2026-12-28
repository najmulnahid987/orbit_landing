import { NextResponse } from 'next/server';
import { createSession, setSessionCookie } from '@/lib/auth/session';
import { normalizeAndValidateEmail, upsertEmailUser } from '@/lib/auth/users';

/**
 * POST /api/auth/email — Signs in or creates a user by email without password or email verification.
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as { email?: unknown } | null;
    const email = normalizeAndValidateEmail(body?.email);

    if (!email) {
      return NextResponse.json(
        { ok: false, error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    const user = await upsertEmailUser(email);
    const session = await createSession(user.id);

    const response = NextResponse.json({ ok: true, user }, { status: 200 });
    setSessionCookie(response, session.token, session.expiresAt);
    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to sign in with email.';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
