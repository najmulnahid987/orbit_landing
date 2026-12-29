export type PlatformId = 'windows-x64' | 'linux-x64' | 'macos-arm64';

export type ReleaseState = 'pending' | 'available' | 'error';

export type ReleaseErrorCode =
  | 'rate_limited'
  | 'http_error'
  | 'network_error'
  | 'invalid_payload';

export interface ReleaseAsset {
  platformId: PlatformId;
  label: string;
  architecture: string;
  downloadUrl: string;
  fileName: string;
  installerFormat: string;
  fileSizeBytes: number | null;
  sha256: string | null;
  experimental?: boolean;
}

export interface PlatformBuildManifestAsset {
  fileName: string;
  downloadUrl: string;
  sizeBytes: number | null;
}

export interface ReleaseManifest {
  status: ReleaseState;
  releaseName: string | null;
  tagName: string | null;
  version: string | null;
  publishedAt: string | null;
  releaseNotesUrl: string | null;
  releaseBody: string | null;
  isPublished: boolean;
  checksumsUrl: string | null;
  assets: Record<PlatformId, ReleaseAsset | null>;
  buildManifests?: Partial<Record<PlatformId, PlatformBuildManifestAsset>>;
  isFromCache?: boolean;
  rateLimitResetAt?: string | null;
  errorCode?: ReleaseErrorCode;
  errorMessage?: string;
}
