'use client';

import { useSyncExternalStore } from 'react';
import { ArrowDown, Download, ExternalLink, Monitor } from 'lucide-react';
import { GITHUB_LINKS } from '../../data/site-content';
import {
  DEFAULT_SERVER_PLATFORM_INFO,
  detectClientPlatform,
  type ClientPlatformInfo,
} from '../../lib/platform-detection';
import type { PlatformId, ReleaseAsset, ReleaseManifest } from '../../types/release';

export interface HeroDownloadCtaProps {
  release: ReleaseManifest;
  clientInfoOverride?: ClientPlatformInfo;
  align?: 'left' | 'center';
}

const BUTTON_LABEL_BY_PLATFORM: Record<PlatformId, string> = {
  'windows-x64': 'Download for Windows (.exe)',
  'linux-x64': 'Download for Linux (.deb)',
  'macos-arm64': 'Download for macOS (.dmg)',
};

function subscribeNoop(): () => void {
  return () => {};
}

let cachedUaKey: string | null = null;
let cachedSnapshot: ClientPlatformInfo = DEFAULT_SERVER_PLATFORM_INFO;

function getClientPlatformSnapshot(): ClientPlatformInfo {
  if (typeof navigator === 'undefined') {
    return DEFAULT_SERVER_PLATFORM_INFO;
  }
  const ua = navigator.userAgent || '';
  const navWithUaData = navigator as Navigator & {
    userAgentData?: { platform?: string };
  };
  const hint = navWithUaData.userAgentData?.platform ?? navigator.platform ?? '';
  const key = `${ua}|${hint}`;
  if (key === cachedUaKey) {
    return cachedSnapshot;
  }
  cachedUaKey = key;
  cachedSnapshot = detectClientPlatform(ua, hint);
  return cachedSnapshot;
}

function getServerPlatformSnapshot(): ClientPlatformInfo {
  return DEFAULT_SERVER_PLATFORM_INFO;
}

function formatMegabytes(bytes: number | null): string | null {
  if (bytes === null || !Number.isFinite(bytes) || bytes <= 0) return null;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function resolveRecommendedAsset(
  release: ReleaseManifest,
  preferredId: PlatformId
): ReleaseAsset | null {
  return (
    release.assets[preferredId] ??
    release.assets['windows-x64'] ??
    release.assets['linux-x64'] ??
    release.assets['macos-arm64'] ??
    null
  );
}

export function HeroDownloadCta({
  release,
  clientInfoOverride,
  align = 'center',
}: HeroDownloadCtaProps) {
  const detectedInfo = useSyncExternalStore(
    subscribeNoop,
    getClientPlatformSnapshot,
    getServerPlatformSnapshot
  );
  const clientInfo = clientInfoOverride ?? detectedInfo;

  const isAvailable = release.status === 'available' && release.isPublished;
  const recommendedAsset = isAvailable
    ? resolveRecommendedAsset(release, clientInfo.recommendedPlatformId)
    : null;

  const sizeLabel = recommendedAsset ? formatMegabytes(recommendedAsset.fileSizeBytes) : null;
  const rowAlignClass = align === 'center' ? 'justify-center' : 'justify-start';

  if (isAvailable && recommendedAsset) {
    if (clientInfo.isMobile) {
      return (
        <div className="mx-auto max-w-lg space-y-3 rounded-card border border-border bg-surface p-4 text-left shadow-subtle sm:p-5">
          <div className="flex items-start gap-2.5 text-sm text-text-muted">
            <Monitor className="mt-0.5 h-4 w-4 shrink-0 text-accent-soft" aria-hidden="true" />
            <p>
              <span className="font-medium text-text">Orbit is a desktop application.</span>{' '}
              View desktop installers below for Windows, Linux, or experimental macOS ARM64.
            </p>
          </div>
          <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
            <a
              href="#download"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-button bg-button-primary px-5 text-[15px] font-medium text-button-primary-text transition-colors duration-150 hover:bg-button-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg sm:w-auto"
            >
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
              <span>Choose desktop installer</span>
            </a>
            <a
              href={GITHUB_LINKS.repository}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-button border border-border-strong bg-button-secondary px-5 text-[15px] font-medium text-text transition-colors duration-150 hover:bg-button-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg sm:w-auto"
            >
              <span>GitHub</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-3">
        <div className={`flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center ${rowAlignClass}`}>
          <a
            href={recommendedAsset.downloadUrl}
            download={recommendedAsset.fileName}
            aria-label={`${BUTTON_LABEL_BY_PLATFORM[recommendedAsset.platformId]} v${release.version ?? ''}`}
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-button bg-button-primary px-6 text-[15px] font-medium text-button-primary-text transition-colors duration-150 hover:bg-button-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg sm:w-auto"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {BUTTON_LABEL_BY_PLATFORM[recommendedAsset.platformId]}
              {recommendedAsset.platformId === 'macos-arm64' ? ' (Experimental)' : ''}
            </span>
          </a>

          <a
            href={GITHUB_LINKS.repository}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-button border border-border-strong bg-button-secondary px-6 text-[15px] font-medium text-text transition-colors duration-150 hover:bg-button-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg sm:w-auto"
          >
            <span>GitHub</span>
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        <div className={`flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-muted ${rowAlignClass}`}>
          <span className="tabular-data">
            {release.version ? `v${release.version}` : 'Latest stable'}
            {sizeLabel ? ` · ${sizeLabel}` : ''}
            {recommendedAsset.platformId === 'macos-arm64'
              ? ' · Experimental unsigned preview'
              : ''}
          </span>
          <a
            href="#download"
            className="rounded-sm font-medium text-accent-soft underline-offset-4 hover:text-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
          >
            Choose another platform
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center ${rowAlignClass}`}>
      <a
        href="#download"
        className="inline-flex min-h-[46px] w-full items-center justify-center rounded-button bg-button-primary px-6 text-[15px] font-medium text-button-primary-text transition-colors duration-150 hover:bg-button-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg sm:w-auto"
      >
        Primary action
      </a>
      <a
        href={GITHUB_LINKS.repository}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-[46px] w-full items-center justify-center rounded-button border border-border-strong bg-button-secondary px-6 text-[15px] font-medium text-text transition-colors duration-150 hover:bg-button-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg sm:w-auto"
      >
        Secondary action
      </a>
    </div>
  );
}
