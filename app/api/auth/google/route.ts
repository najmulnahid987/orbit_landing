import { NextRequest, NextResponse } from 'next/server';
import { extractCookiePairs, getNeonAuthBaseUrl, getRequestOrigin } from '@/lib/auth/neon-oauth';
import { setChallengeCookie } from '@/lib/auth/session';

/**
 * GET /api/auth/google — Initiates Google OAuth via Neon Auth and redirects to Google consent.
 */
export async function GET(request: NextRequest) {
  const origin = getRequestOrigin(request);
  const errorRedirectUrl = new URL('/sign-in?error=google_init_failed', origin);

  try {
    const neonAuthBaseUrl = getNeonAuthBaseUrl();
    const callbackURL = `${origin}/api/auth/google/callback`;

    const upstream = await fetch(`${neonAuthBaseUrl}/sign-in/social`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: origin,
      },
      body: JSON.stringify({
        provider: 'google',
        callbackURL,
      }),
      cache: 'no-store',
    });

    if (!upstream.ok) {
      return NextResponse.redirect(errorRedirectUrl);
    }

    const payload = (await upstream.json().catch(() => null)) as { url?: string } | null;
    if (!payload?.url) {
      return NextResponse.redirect(errorRedirectUrl);
    }

    const challengeCookies = extractCookiePairs(upstream.headers);
    const response = NextResponse.redirect(payload.url);

    if (challengeCookies) {
      setChallengeCookie(response, challengeCookies);
    }

    return response;
  } catch {
    return NextResponse.redirect(errorRedirectUrl);
  }
}
