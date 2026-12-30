import type {
  PlatformBuildManifestAsset,
  PlatformId,
  ReleaseAsset,
  ReleaseErrorCode,
  ReleaseManifest,
} from '../types/release';

export const GITHUB_REPO_OWNER = 'najmulnahid987';
export const GITHUB_REPO_NAME = 'local-bots';
export const GITHUB_RELEASES_API_URL = `https://api.github.com/repos/${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}/releases/latest`;
export const GITHUB_RELEASES_PAGE_URL = `https://github.com/${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}/releases`;
export const RELEASE_CACHE_REVALIDATE_SECONDS = 3600;

const EXPECTED_DOWNLOAD_PREFIX = `/${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}/releases/download/`;
const EXPECTED_TAG_PREFIX = `/${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}/releases/tag/`;
const SEMVER_TAG_PATTERN = /^v?(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)$/;
const SHA256_HEX_PATTERN = /^[a-f0-9]{64}$/i;
const MAX_SHA256SUMS_BYTES = 64 * 1024;
const RELEASE_FETCH_TIMEOUT_MS = 8000;

interface PlatformAssetSpec {
  platformId: PlatformId;
  label: string;
  architecture: string;
  installerFormat: string;
  experimental: boolean;
  expectedFileName: (version: string) => string;
  manifestFileName: string;
}

const PLATFORM_SPECS: readonly PlatformAssetSpec[] = [
  {
    platformId: 'windows-x64',
    label: 'Windows x64',
    architecture: 'x64',
    installerFormat: 'NSIS (.exe)',
    experimental: false,
    expectedFileName: (version) => `Orbit-${version}-win-x64-setup.exe`,
    manifestFileName: 'build-manifest-win32-x64.json',
  },
  {
    platformId: 'linux-x64',
    label: 'Linux x64',
    architecture: 'x64',
    installerFormat: 'Debian (.deb)',
    experimental: false,
    expectedFileName: (version) => `Orbit-${version}-linux-amd64.deb`,
    manifestFileName: 'build-manifest-linux-x64.json',
  },
  {
    platformId: 'macos-arm64',
    label: 'macOS Apple Silicon',
    architecture: 'ARM64',
    installerFormat: 'DMG (.dmg)',
    experimental: true,
    expectedFileName: (version) => `Orbit-${version}-mac-arm64.dmg`,
    manifestFileName: 'build-manifest-darwin-arm64.json',
  },
] as const;

interface RawGitHubAsset {
  name?: unknown;
  browser_download_url?: unknown;
  size?: unknown;
  digest?: unknown;
}

interface RawGitHubRelease {
  name?: unknown;
  tag_name?: unknown;
  html_url?: unknown;
  body?: unknown;
  draft?: unknown;
  prerelease?: unknown;
  published_at?: unknown;
  assets?: unknown;
}

export interface ReleaseCacheEntry {
  manifest: ReleaseManifest;
  fetchedAtMs: number;
}

const GLOBAL_CACHE_SYMBOL = Symbol.for('orbit.landing.releaseCache');

interface GlobalWithReleaseCache {
  [GLOBAL_CACHE_SYMBOL]?: ReleaseCacheEntry | null;
}

function getDefaultCacheEntry(): ReleaseCacheEntry | null {
  return (globalThis as GlobalWithReleaseCache)[GLOBAL_CACHE_SYMBOL] ?? null;
}

function setDefaultCacheEntry(entry: ReleaseCacheEntry | null): void {
  (globalThis as GlobalWithReleaseCache)[GLOBAL_CACHE_SYMBOL] = entry;
}

export function resetReleaseCacheForTests(): void {
  setDefaultCacheEntry(null);
}

export function createEmptyAssets(): Record<PlatformId, ReleaseAsset | null> {
  return {
    'windows-x64': null,
    'linux-x64': null,
    'macos-arm64': null,
  };
}

export function createPendingManifest(): ReleaseManifest {
  return {
    status: 'pending',
    releaseName: null,
    tagName: null,
    version: null,
    publishedAt: null,
    releaseNotesUrl: null,
    releaseBody: null,
    isPublished: false,
    checksumsUrl: null,
    assets: createEmptyAssets(),
  };
}

export function createErrorManifest(
  errorCode: ReleaseErrorCode,
  errorMessage: string,
  rateLimitResetAt: string | null = null
): ReleaseManifest {
  return {
    status: 'error',
    releaseName: null,
    tagName: null,
    version: null,
    publishedAt: null,
    releaseNotesUrl: null,
    releaseBody: null,
    isPublished: false,
    checksumsUrl: null,
    assets: createEmptyAssets(),
    rateLimitResetAt,
    errorCode,
    errorMessage,
  };
}

export function extractVersionFromTag(tagName: unknown): string | null {
  if (typeof tagName !== 'string') return null;
  const trimmed = tagName.trim();
  const match = SEMVER_TAG_PATTERN.exec(trimmed);
  return match ? match[1] : null;
}

export function isTrustedReleaseAssetUrl(value: unknown): value is string {
  if (typeof value !== 'string' || !value.trim()) return false;
  try {
    const parsed = new URL(value);
    return (
      parsed.protocol === 'https:' &&
      parsed.hostname === 'github.com' &&
      parsed.pathname.startsWith(EXPECTED_DOWNLOAD_PREFIX) &&
      parsed.pathname.length > EXPECTED_DOWNLOAD_PREFIX.length
    );
  } catch {
    return false;
  }
}

export function isTrustedReleasePageUrl(value: unknown): value is string {
  if (typeof value !== 'string' || !value.trim()) return false;
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'https:' || parsed.hostname !== 'github.com') {
      return false;
    }
    return (
      parsed.pathname === `/${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}/releases` ||
      parsed.pathname.startsWith(EXPECTED_TAG_PREFIX)
    );
  } catch {
    return false;
  }
}

export function extractAssetSha256(digest: unknown): string | null {
  if (typeof digest !== 'string') return null;
  const trimmed = digest.trim();
  const match = /^sha256:([a-f0-9]{64})$/i.exec(trimmed);
  return match ? match[1].toLowerCase() : null;
}

export function parseSha256Sums(content: string): Map<string, string> {
  const checksums = new Map<string, string>();
  if (typeof content !== 'string') return checksums;

  const lines = content.split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    const match = /^([a-f0-9]{64})\s+\*?(.+)$/i.exec(line);
    if (!match) continue;

    const hash = match[1].toLowerCase();
    const rawFile = match[2].trim().replace(/^\.\//, '');
    if (rawFile && SHA256_HEX_PATTERN.test(hash)) {
      const normalizedName = rawFile.split('/').pop() ?? rawFile;
      checksums.set(normalizedName, hash);
    }
  }

  return checksums;
}

function getPositiveFileSize(size: unknown): number | null {
  return typeof size === 'number' && Number.isFinite(size) && size > 0
    ? Math.trunc(size)
    : null;
}

function parseRateLimitResetAt(headers: Headers): string | null {
  const rawReset = headers.get('x-ratelimit-reset');
  if (!rawReset) return null;
  const epochSeconds = Number(rawReset);
  if (!Number.isFinite(epochSeconds) || epochSeconds <= 0) return null;
  return new Date(epochSeconds * 1000).toISOString();
}

export function mapGitHubReleasePayload(
  payload: unknown,
  checksumMap?: ReadonlyMap<string, string>
): ReleaseManifest {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return createErrorManifest(
      'invalid_payload',
      'GitHub Releases returned a malformed payload.'
    );
  }

  const release = payload as RawGitHubRelease;

  // Never expose drafts or prereleases as stable public downloads.
  if (release.draft === true || release.prerelease === true) {
    return createPendingManifest();
  }

  const rawTagName =
    typeof release.tag_name === 'string' && release.tag_name.trim()
      ? release.tag_name.trim()
      : null;
  const version = extractVersionFromTag(rawTagName);

  if (!rawTagName || !version || !Array.isArray(release.assets)) {
    return createErrorManifest(
      'invalid_payload',
      'Published release metadata is missing required version or asset fields.'
    );
  }

  const assetByName = new Map<string, RawGitHubAsset>();
  for (const item of release.assets) {
    if (!item || typeof item !== 'object') continue;
    const rawAsset = item as RawGitHubAsset;
    if (typeof rawAsset.name === 'string' && rawAsset.name.trim()) {
      assetByName.set(rawAsset.name.trim(), rawAsset);
    }
  }

  const assets = createEmptyAssets();
  const buildManifests: Partial<Record<PlatformId, PlatformBuildManifestAsset>> = {};

  for (const spec of PLATFORM_SPECS) {
    const expectedInstallerName = spec.expectedFileName(version);
    const matchedInstaller = assetByName.get(expectedInstallerName);
    const fileSizeBytes = matchedInstaller ? getPositiveFileSize(matchedInstaller.size) : null;

    if (
      matchedInstaller &&
      isTrustedReleaseAssetUrl(matchedInstaller.browser_download_url) &&
      fileSizeBytes !== null
    ) {
      const sha256 =
        extractAssetSha256(matchedInstaller.digest) ??
        checksumMap?.get(expectedInstallerName) ??
        null;

      assets[spec.platformId] = {
        platformId: spec.platformId,
        label: spec.label,
        architecture: spec.architecture,
        downloadUrl: matchedInstaller.browser_download_url,
        fileName: expectedInstallerName,
        installerFormat: spec.installerFormat,
        fileSizeBytes,
        sha256,
        experimental: spec.experimental,
      };
    }

    const matchedManifest = assetByName.get(spec.manifestFileName);
    if (matchedManifest && isTrustedReleaseAssetUrl(matchedManifest.browser_download_url)) {
      buildManifests[spec.platformId] = {
        fileName: spec.manifestFileName,
        downloadUrl: matchedManifest.browser_download_url,
        sizeBytes: getPositiveFileSize(matchedManifest.size),
      };
    }
  }

  // At least one mandatory stable platform installer (Windows x64 or Linux x64) must exist.
  if (!assets['windows-x64'] && !assets['linux-x64']) {
    return createErrorManifest(
      'invalid_payload',
      'Published release did not contain required Windows or Linux desktop installers.'
    );
  }

  const rawChecksums = assetByName.get('SHA256SUMS.txt');
  const checksumsUrl =
    rawChecksums && isTrustedReleaseAssetUrl(rawChecksums.browser_download_url)
      ? rawChecksums.browser_download_url
      : null;

  const releaseNotesUrl = isTrustedReleasePageUrl(release.html_url)
    ? release.html_url
    : GITHUB_RELEASES_PAGE_URL;

  const releaseName =
    typeof release.name === 'string' && release.name.trim()
      ? release.name.trim()
      : `Orbit ${rawTagName}`;

  const publishedAt =
    typeof release.published_at === 'string' && !Number.isNaN(Date.parse(release.published_at))
      ? release.published_at
      : null;

  const releaseBody =
    typeof release.body === 'string' && release.body.trim() ? release.body : null;

  return {
    status: 'available',
    releaseName,
    tagName: rawTagName,
    version,
    publishedAt,
    releaseNotesUrl,
    releaseBody,
    isPublished: true,
    checksumsUrl,
    assets,
    buildManifests,
  };
}

export interface FetchReleaseOptions {
  fetchImpl?: typeof fetch;
  revalidateSeconds?: number;
  nowMs?: number;
  useCache?: boolean;
  token?: string | null;
}

type NextFetchRequestInit = RequestInit & {
  next?: {
    revalidate?: number;
  };
};

async function fetchSha256SumsMap(
  checksumsUrl: string,
  fetchImpl: typeof fetch,
  revalidateSeconds: number
): Promise<Map<string, string> | undefined> {
  if (!isTrustedReleaseAssetUrl(checksumsUrl)) return undefined;

  try {
    const requestInit: NextFetchRequestInit = {
      headers: {
        Accept: 'text/plain',
        'User-Agent': 'orbit-landing-site',
      },
      signal: AbortSignal.timeout(RELEASE_FETCH_TIMEOUT_MS),
      next: { revalidate: revalidateSeconds },
    };

    const response = await fetchImpl(checksumsUrl, requestInit);
    if (!response.ok) return undefined;

    const text = await response.text();
    if (Buffer.byteLength(text, 'utf8') > MAX_SHA256SUMS_BYTES) {
      return undefined;
    }

    return parseSha256Sums(text);
  } catch {
    return undefined;
  }
}

function getStaleCachedManifest(
  cached: ReleaseCacheEntry | null,
  useCache: boolean
): ReleaseManifest | null {
  if (!useCache || !cached) return null;
  if (cached.manifest.status !== 'available' && cached.manifest.status !== 'pending') {
    return null;
  }
  return {
    ...cached.manifest,
    isFromCache: true,
  };
}

function readServerReleaseToken(explicitToken?: string | null): string | null {
  if (typeof explicitToken === 'string') {
    const trimmed = explicitToken.trim();
    return trimmed ? trimmed : null;
  }
  if (explicitToken === null) {
    return null;
  }
  const envToken = process.env.GITHUB_RELEASES_TOKEN;
  if (typeof envToken === 'string' && envToken.trim()) {
    return envToken.trim();
  }
  return null;
}

export async function fetchLatestRelease(
  options: FetchReleaseOptions = {}
): Promise<ReleaseManifest> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const revalidateSeconds = options.revalidateSeconds ?? RELEASE_CACHE_REVALIDATE_SECONDS;
  const nowMs = options.nowMs ?? Date.now();
  const useCache = options.useCache ?? !options.fetchImpl;
  const existingCache = useCache ? getDefaultCacheEntry() : null;

  if (
    existingCache &&
    nowMs - existingCache.fetchedAtMs < revalidateSeconds * 1000 &&
    (existingCache.manifest.status === 'available' || existingCache.manifest.status === 'pending')
  ) {
    return {
      ...existingCache.manifest,
      isFromCache: true,
    };
  }

  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'orbit-landing-site',
  };
  const token = readServerReleaseToken(options.token);
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const requestInit: NextFetchRequestInit = {
      headers,
      signal: AbortSignal.timeout(RELEASE_FETCH_TIMEOUT_MS),
      next: { revalidate: revalidateSeconds },
    };

    const response = await fetchImpl(GITHUB_RELEASES_API_URL, requestInit);

    if (response.status === 404) {
      const pendingManifest = createPendingManifest();
      if (useCache) {
        setDefaultCacheEntry({ manifest: pendingManifest, fetchedAtMs: nowMs });
      }
      return pendingManifest;
    }

    if (response.status === 429) {
      const cached = getStaleCachedManifest(existingCache, useCache);
      if (cached) return cached;

      const resetAt = parseRateLimitResetAt(response.headers);
      return createErrorManifest(
        'rate_limited',
        'Live release lookup is temporarily rate-limited by GitHub.',
        resetAt
      );
    }

    if (response.status === 403) {
      const remaining = response.headers.get('x-ratelimit-remaining');
      const resetAt = parseRateLimitResetAt(response.headers);
      let isRateLimit = remaining === '0' || resetAt !== null;
      if (!isRateLimit) {
        try {
          const text = await response.text();
          isRateLimit = text.toLowerCase().includes('rate limit');
        } catch {
          isRateLimit = false;
        }
      }

      const cached = getStaleCachedManifest(existingCache, useCache);
      if (cached) return cached;

      if (isRateLimit) {
        return createErrorManifest(
          'rate_limited',
          'Live release lookup hit GitHub’s temporary API limit.',
          resetAt
        );
      }

      return createErrorManifest(
        'http_error',
        'Unable to read release metadata from GitHub (HTTP 403).'
      );
    }

    if (!response.ok) {
      const cached = getStaleCachedManifest(existingCache, useCache);
      if (cached) return cached;

      return createErrorManifest(
        'http_error',
        `Unable to retrieve Orbit release information from GitHub (HTTP ${response.status}).`
      );
    }

    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      const cached = getStaleCachedManifest(existingCache, useCache);
      if (cached) return cached;

      return createErrorManifest(
        'invalid_payload',
        'GitHub Releases returned unreadable JSON.'
      );
    }

    let manifest = mapGitHubReleasePayload(payload);

    if (manifest.status === 'available' && manifest.checksumsUrl) {
      const needsChecksumFallback = (
        Object.values(manifest.assets) as Array<ReleaseAsset | null>
      ).some((asset) => asset !== null && asset.sha256 === null);

      if (needsChecksumFallback) {
        const checksumMap = await fetchSha256SumsMap(
          manifest.checksumsUrl,
          fetchImpl,
          revalidateSeconds
        );
        if (checksumMap && checksumMap.size > 0) {
          manifest = mapGitHubReleasePayload(payload, checksumMap);
        }
      }
    }

    if (useCache && (manifest.status === 'available' || manifest.status === 'pending')) {
      setDefaultCacheEntry({ manifest, fetchedAtMs: nowMs });
    } else if (manifest.status === 'error') {
      const cached = getStaleCachedManifest(existingCache, useCache);
      if (cached) return cached;
    }

    return manifest;
  } catch {
    const cached = getStaleCachedManifest(existingCache, useCache);
    if (cached) return cached;

    return createErrorManifest(
      'network_error',
      'Could not reach GitHub Releases right now. Use the recovery link below to check releases directly.'
    );
  }
}

/**
 * Resolves the latest published desktop release metadata for Orbit
 * from GitHub's public Releases API (server-side only, 3600s revalidate
 * with durable in-memory last-known-good fallback).
 */
export async function getLatestRelease(): Promise<ReleaseManifest> {
  return fetchLatestRelease();
}
