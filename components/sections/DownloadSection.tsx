import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  FileCheck2,
  ShieldAlert,
} from 'lucide-react';
import {
  GITHUB_LINKS,
  LINUX_DEB_DEPENDENCIES,
  SUPPORTED_PLATFORMS,
} from '../../data/site-content';
import type { PlatformId, ReleaseManifest } from '../../types/release';
import { CopyChecksumButton } from '../ui/CopyChecksumButton';

export interface DownloadSectionProps {
  release: ReleaseManifest;
}

const PLATFORM_SUBTITLE: Record<PlatformId, string> = {
  'windows-x64': 'Windows x64 — NSIS installer',
  'linux-x64': 'Ubuntu/Debian x64 — DEB package',
  'macos-arm64': 'Apple Silicon ARM64 — DMG',
};

const PLATFORM_BADGE: Record<PlatformId, string> = {
  'windows-x64': 'STABLE',
  'linux-x64': 'SUPPORTED',
  'macos-arm64': 'EXPERIMENTAL',
};

const PLATFORM_BUTTON_LABEL: Record<PlatformId, string> = {
  'windows-x64': 'Download for Windows (.exe)',
  'linux-x64': 'Download for Linux (.deb)',
  'macos-arm64': 'Download for macOS (.dmg)',
};

function formatBytes(bytes: number | null): string {
  if (bytes === null || !Number.isFinite(bytes) || bytes <= 0) {
    return 'Size unavailable';
  }
  const megabytes = bytes / (1024 * 1024);
  return `${megabytes.toFixed(1)} MB (${bytes.toLocaleString('en-US')} bytes)`;
}

function formatReleaseDate(isoDate: string | null): string | null {
  if (!isoDate) return null;
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export function DownloadSection({ release }: DownloadSectionProps) {
  const formattedDate = formatReleaseDate(release.publishedAt);
  const isAvailable = release.status === 'available' && release.isPublished;
  const isError = release.status === 'error';

  return (
    <section
      id="download"
      aria-labelledby="download-heading"
      className="section-spacing scroll-mt-24 border-b border-border bg-bg-subtle"
    >
      <div className="site-container space-y-10 md:space-y-12">
        {/* Section Header + Operational Release Links */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="heading-stack max-w-2xl items-start">
            <p className="inline-flex items-center rounded-button border border-border bg-surface px-3 py-1 text-xs font-medium tracking-[var(--tracking-label)] text-text-subtle">
              Eyebrow placeholder
            </p>
            <h2 id="download-heading" className="text-text">
              Section heading goes here
            </h2>
            <p className="max-w-[58ch] text-base leading-relaxed text-text-muted">
              Section description goes here
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-text-muted">
            {isAvailable && release.releaseNotesUrl ? (
              <a
                href={release.releaseNotesUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-sm underline-offset-4 hover:text-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
              >
                <span>Release notes</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ) : null}
            {isAvailable && release.checksumsUrl ? (
              <a
                href={release.checksumsUrl}
                download="SHA256SUMS.txt"
                className="inline-flex items-center gap-1.5 rounded-sm underline-offset-4 hover:text-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
              >
                <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>SHA256SUMS.txt</span>
              </a>
            ) : null}
            <a
              href={GITHUB_LINKS.releases}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-sm text-text-subtle underline-offset-4 hover:text-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
            >
              <span>All Releases on GitHub</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Release Status Banner */}
        {isAvailable ? (
          <div className="rounded-card border border-border bg-surface p-5 shadow-subtle sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-text">
                    {release.releaseName ?? `Orbit v${release.version}`} — Ready for direct
                    download
                  </p>
                  <p className="text-sm text-text-muted">
                    Select your operating system below to download the official installer
                    directly and verify its SHA-256 checksum.
                  </p>
                </div>
              </div>
              <div className="tabular-data flex shrink-0 flex-wrap items-center gap-2 text-xs text-text-muted">
                {release.version ? (
                  <span className="rounded-button border border-border bg-bg-subtle px-3 py-1 font-medium text-text">
                    v{release.version}
                  </span>
                ) : null}
                {formattedDate ? (
                  <span className="rounded-button border border-border bg-bg-subtle px-3 py-1">
                    {formattedDate}
                  </span>
                ) : null}
              </div>
            </div>
          </div>
        ) : isError ? (
          <div
            role="status"
            className="rounded-card border border-amber-300 bg-surface p-5 shadow-subtle sm:p-6"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <AlertTriangle
                  className="mt-0.5 h-5 w-5 shrink-0 text-amber-700"
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-text">
                    Download service temporarily unavailable
                  </p>
                  <p className="text-sm text-text-muted">
                    {release.errorMessage ??
                      'We could not reach the live GitHub Releases feed just now. Please try again shortly or open the repository releases page directly.'}
                  </p>
                </div>
              </div>
              <a
                href={GITHUB_LINKS.releases}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-button border border-border-strong bg-button-secondary px-4 text-sm font-medium text-text transition-colors duration-150 hover:bg-button-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
              >
                <span>Open GitHub Releases</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        ) : (
          <div
            role="status"
            className="rounded-card border border-border bg-surface p-5 shadow-subtle sm:p-6"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <Clock
                  className="mt-0.5 h-5 w-5 shrink-0 text-text-subtle"
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-text">
                    Get Orbit for your desktop.
                  </p>
                  <p className="text-sm text-text-muted">
                    Orbit&apos;s first public release is being prepared. Direct download
                    buttons and SHA-256 checksums will activate here automatically once
                    published.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Platform Cards */}
        <div className="grid grid-cols-1 gap-6 md:mx-auto md:max-w-2xl lg:mx-0 lg:max-w-none lg:grid-cols-3">
          {SUPPORTED_PLATFORMS.map((platform) => {
            const asset = isAvailable ? release.assets[platform.id] : null;
            const manifest = isAvailable ? release.buildManifests?.[platform.id] : undefined;
            const isWindows = platform.id === 'windows-x64';
            const isLinux = platform.id === 'linux-x64';
            const isExperimental = platform.id === 'macos-arm64';

            const cardClass = isWindows
              ? 'border-border-strong bg-surface shadow-card'
              : 'border-border bg-surface shadow-subtle';

            const badgeClass = isExperimental
              ? 'border-amber-300 bg-amber-50 text-amber-900'
              : isWindows
                ? 'border-border-strong bg-button-primary text-button-primary-text'
                : 'border-border bg-bg-subtle text-text-muted';

            return (
              <article
                key={platform.id}
                className={`flex flex-col justify-between rounded-card border p-6 ${cardClass}`}
              >
                <div className="space-y-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold text-text">{platform.label}</h3>
                      <p className="mt-0.5 text-xs text-text-muted">
                        {PLATFORM_SUBTITLE[platform.id]}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-button border px-2.5 py-0.5 text-[11px] font-semibold tracking-wider ${badgeClass}`}
                    >
                      {PLATFORM_BADGE[platform.id]}
                    </span>
                  </div>

                  {/* Direct Download Action */}
                  <div>
                    {isAvailable && asset ? (
                      <a
                        href={asset.downloadUrl}
                        download={asset.fileName}
                        aria-label={`${PLATFORM_BUTTON_LABEL[platform.id]} (${asset.fileName})`}
                        className={
                          isWindows
                            ? 'inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-button bg-button-primary px-4 text-sm font-medium text-button-primary-text transition-colors duration-150 hover:bg-button-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface xl:text-[15px]'
                            : isLinux
                              ? 'inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-button border border-border-strong bg-button-secondary px-4 text-sm font-medium text-text transition-colors duration-150 hover:bg-button-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface xl:text-[15px]'
                              : 'inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-button border border-amber-300 bg-amber-50 px-4 text-sm font-medium text-amber-950 transition-colors duration-150 hover:bg-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface xl:text-[15px]'
                        }
                      >
                        <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{PLATFORM_BUTTON_LABEL[platform.id]}</span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        disabled
                        aria-disabled="true"
                        className="inline-flex min-h-[46px] w-full cursor-not-allowed items-center justify-center gap-2 rounded-button border border-border bg-bg-subtle px-4 text-sm font-medium text-text-subtle"
                      >
                        {isAvailable
                          ? 'Not included in this release'
                          : isError
                            ? 'Check GitHub Releases above'
                            : 'Coming soon — Release not yet published'}
                      </button>
                    )}
                  </div>

                  {/* Release Metadata & Checksum Layout */}
                  {isAvailable && asset ? (
                    <dl className="space-y-2.5 rounded-component border border-border bg-bg-subtle p-4 text-xs">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                        <dt className="text-text-subtle">Version</dt>
                        <dd className="tabular-data font-medium text-text">
                          v{release.version}
                        </dd>
                      </div>
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                        <dt className="text-text-subtle">File size</dt>
                        <dd className="tabular-data text-text-muted">
                          {formatBytes(asset.fileSizeBytes)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-text-subtle">Package file</dt>
                        <dd className="mt-0.5 break-all font-mono text-[11px] text-text">
                          {asset.fileName}
                        </dd>
                      </div>
                      <div className="border-t border-border pt-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-text-subtle">SHA-256</dt>
                          {asset.sha256 ? (
                            <CopyChecksumButton
                              checksum={asset.sha256}
                              fileName={asset.fileName}
                            />
                          ) : null}
                        </div>
                        <dd className="mt-1.5 break-all font-mono text-[11px] text-text-muted">
                          {asset.sha256 ?? 'Checksum unavailable'}
                        </dd>
                      </div>
                    </dl>
                  ) : null}

                  <p className="text-sm leading-relaxed text-text-muted">{platform.notes}</p>

                  {isWindows ? (
                    <p className="flex items-start gap-2 text-xs leading-relaxed text-text-subtle">
                      <ShieldAlert
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-text-muted"
                        aria-hidden="true"
                      />
                      <span>
                        Unsigned Authenticode installer: Windows Defender SmartScreen may
                        warn about an unknown publisher. Verify the SHA-256 hash before
                        running.
                      </span>
                    </p>
                  ) : null}

                  {isLinux ? (
                    <div className="space-y-2 text-xs text-text-subtle">
                      <p>
                        Verified in CI on Ubuntu 24.04 LTS x64. Install via:{' '}
                        <code className="break-all text-text-muted">
                          sudo apt install ./{asset?.fileName ?? 'Orbit-linux-amd64.deb'}
                        </code>
                      </p>
                      <details>
                        <summary className="inline-flex min-h-[36px] cursor-pointer items-center rounded-sm py-1 font-medium text-text-muted transition-colors hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring">
                          Required Debian runtime dependencies
                        </summary>
                        <p className="mt-1.5 font-mono text-[11px] leading-relaxed text-text-subtle">
                          {LINUX_DEB_DEPENDENCIES.join(', ')}
                        </p>
                      </details>
                    </div>
                  ) : null}

                  {isExperimental ? (
                    <p className="flex items-start gap-2 text-xs leading-relaxed text-amber-900">
                      <AlertTriangle
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700"
                        aria-hidden="true"
                      />
                      <span>
                        Unsigned and unnotarized preview: macOS Gatekeeper warns or blocks
                        opening by default, and Keychain ACL persistence across updates is
                        unverified.
                      </span>
                    </p>
                  ) : null}
                </div>

                {manifest ? (
                  <div className="mt-5 border-t border-border pt-3 text-center">
                    <a
                      href={manifest.downloadUrl}
                      download={manifest.fileName}
                      className="rounded-sm text-xs text-text-subtle underline-offset-4 hover:text-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                    >
                      {manifest.fileName}
                    </a>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
