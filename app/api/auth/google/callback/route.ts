import { NextRequest, NextResponse } from 'next/server';
import { getNeonAuthBaseUrl, getRequestOrigin } from '@/lib/auth/neon-oauth';
import {
  OAUTH_CHALLENGE_COOKIE_NAME,
  clearChallengeCookie,
  createSession,
  readSignedChallengeValue,
  setSessionCookie,
} from '@/lib/auth/session';
import { upsertGoogleUser } from '@/lib/auth/users';

interface NeonAuthUserPayload {
  id?: string;
  email?: string;
  name?: string | null;
  image?: string | null;
}

/**
 * GET /api/auth/google/callback — Exchanges `neon_auth_session_verifier` with Neon Auth,
 * upserts the Google user in Neon PostgreSQL, and issues a unified `orbit_session` cookie.
 */
export async function GET(request: NextRequest) {
  const origin = getRequestOrigin(request);
  const signInError = (code: string) => {
    const res = NextResponse.redirect(new URL(`/sign-in?error=${encodeURIComponent(code)}`, origin));
    clearChallengeCookie(res);
    return res;
  };

  const { searchParams } = new URL(request.url);
  if (searchParams.get('error')) {
    return signInError('google_denied');
  }

  const verifier = searchParams.get('neon_auth_session_verifier');
  if (!verifier) {
    return signInError('missing_verifier');
  }

  const signedChallenge = request.cookies.get(OAUTH_CHALLENGE_COOKIE_NAME)?.value;
  const challengeCookies = readSignedChallengeValue(signedChallenge);

  try {
    const neonAuthBaseUrl = getNeonAuthBaseUrl();
    const verifyUrl = new URL(`${neonAuthBaseUrl}/get-session`);
    verifyUrl.searchParams.set('neon_auth_session_verifier', verifier);

    const headers: Record<string, string> = {
      Origin: origin,
      Accept: 'application/json',
    };
    if (challengeCookies) {
      headers.Cookie = challengeCookies;
    }

    const upstream = await fetch(verifyUrl.toString(), {
      method: 'GET',
      headers,
      cache: 'no-store',
    });

    if (!upstream.ok) {
      return signInError('google_verify_failed');
    }

    const payload = (await upstream.json().catch(() => null)) as {
      user?: NeonAuthUserPayload;
      data?: { user?: NeonAuthUserPayload };
    } | null;

    const googleUser = payload?.user ?? payload?.data?.user;
    if (!googleUser?.email || !googleUser?.id) {
      return signInError('google_profile_missing');
    }

    const user = await upsertGoogleUser({
      email: googleUser.email,
      name: googleUser.name ?? null,
      avatarUrl: googleUser.image ?? null,
      googleSub: googleUser.id,
    });

    const session = await createSession(user.id);
    const response = NextResponse.redirect(new URL('/', origin));
    clearChallengeCookie(response);
    setSessionCookie(response, session.token, session.expiresAt);
    return response;
  } catch {
    return signInError('google_callback_error');
  }
}
