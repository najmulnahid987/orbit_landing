export type PlatformId = 'windows-x64' | 'linux-x64' | 'macos-arm64';

export type ReleaseState = 'pending' | 'available' | 'error';

export interface ReleaseAsset {
  platformId: PlatformId;
  label: string;
  architecture: string;
  downloadUrl: string;
  fileName: string;
  installerFormat: string;
  fileSizeBytes: number | null;
  sha256: string | null;
}

export interface ReleaseManifest {
  status: ReleaseState;
  version: string | null;
  publishedAt: string | null;
  releaseNotesUrl: string | null;
  assets: Record<PlatformId, ReleaseAsset | null>;
  errorMessage?: string;
}
