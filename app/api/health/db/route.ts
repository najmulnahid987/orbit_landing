import { NextResponse } from 'next/server';
import { checkDatabaseConnection } from '@/lib/db';

export const dynamic = 'force-dynamic';

/**
 * GET /api/health/db — Verifies live connectivity to the Neon PostgreSQL database.
 */
export async function GET() {
  try {
    const health = await checkDatabaseConnection();
    return NextResponse.json({ ok: true, ...health }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown database error';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
