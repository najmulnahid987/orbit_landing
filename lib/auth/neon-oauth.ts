import type { NextRequest } from 'next/server';

export function getNeonAuthBaseUrl(): string {
  const baseUrl = process.env.NEON_AUTH_BASE_URL?.trim();
  if (!baseUrl) {
    throw new Error('NEON_AUTH_BASE_URL environment variable is not configured.');
  }
  return baseUrl.replace(/\/+$/, '');
}

/**
 * Resolves the public origin for OAuth callback URLs (supports reverse proxies and localhost).
 */
export function getRequestOrigin(request: NextRequest): string {
  const forwardedHost = request.headers.get('x-forwarded-host')?.split(',')[0]?.trim();
  const forwardedProto = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim();

  if (forwardedHost) {
    const proto = forwardedProto || 'https';
    return `${proto}://${forwardedHost}`;
  }

  return new URL(request.url).origin;
}

/**
 * Extracts `name=value` cookie pairs from a fetch Response's `Set-Cookie` headers.
 */
export function extractCookiePairs(headers: Headers): string {
  const rawList =
    typeof headers.getSetCookie === 'function'
      ? headers.getSetCookie()
      : headers.get('set-cookie')
        ? [headers.get('set-cookie') as string]
        : [];

  return rawList
    .map((entry) => entry.split(';')[0]?.trim())
    .filter((pair): pair is string => Boolean(pair && pair.includes('=')))
    .join('; ');
}
