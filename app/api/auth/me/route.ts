import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';

export const dynamic = 'force-dynamic';

/**
 * GET /api/auth/me — Returns the currently authenticated user or `null`.
 */
export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json({ user }, { status: 200 });
}
