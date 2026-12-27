import type { PlatformId, ReleaseAsset, ReleaseManifest } from '@/types/release';

const EMPTY_ASSETS: Record<PlatformId, ReleaseAsset | null> = {
  'windows-x64': null,
  'linux-x64': null,
  'macos-arm64': null,
};

/**
 * Resolves the latest published desktop release metadata for Orbit.
 *
 * Step 2 returns a typed pending manifest with no external network calls.
 * When GitHub Releases is connected in a later step, replace this resolver
 * body using server-side environment variables only (never NEXT_PUBLIC_*
 * for private tokens). Consumers depend only on the ReleaseManifest shape.
 */
export async function getLatestRelease(): Promise<ReleaseManifest> {
  return {
    status: 'pending',
    version: null,
    publishedAt: null,
    releaseNotesUrl: null,
    assets: { ...EMPTY_ASSETS },
  };
}
