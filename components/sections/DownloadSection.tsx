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
import { SectionHeading } from '../ui/SectionHeading';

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
      className="section-spacing scroll-mt-20 border-t border-border bg-bg"
    >
      <div className="site-container space-y-10">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            id="download-heading"
            eyebrow={isAvailable && release.version ? `Orbit v${release.version}` : 'Desktop Installers'}
            title="Get Orbit for your desktop."
            description="Your AI workspace. On your computer. Your data stays under your control."
          />

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-text-muted">
            {isAvailable && release.releaseNotesUrl ? (
              <a
                href={release.releaseNotesUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 underline-offset-4 hover:text-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-soft rounded-sm"
              >
                <span>Release notes</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ) : null}
            {isAvailable && release.checksumsUrl ? (
              <a
                href={release.checksumsUrl}
                download="SHA256SUMS.txt"
                className="inline-flex items-center gap-1.5 underline-offset-4 hover:text-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-soft rounded-sm"
              >
                <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>SHA256SUMS.txt</span>
              </a>
            ) : null}
            <a
              href={GITHUB_LINKS.releases}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-text-subtle underline-offset-4 hover:text-text-muted hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-soft rounded-sm"
            >
              <span>All Releases on GitHub</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Release Status Banner */}
        {isAvailable ? (
          <div className="rounded-card border border-border-strong bg-surface p-5 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-accent-soft"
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
              <div className="flex flex-wrap items-center gap-2.5 text-xs text-text-muted tabular-data shrink-0">
                {release.version ? (
                  <span className="rounded-control border border-border bg-bg-subtle px-2.5 py-1 text-text">
                    v{release.version}
                  </span>
                ) : null}
                {formattedDate ? (
                  <span className="rounded-control border border-border bg-bg-subtle px-2.5 py-1">
                    {formattedDate}
                  </span>
                ) : null}
              </div>
            </div>
          </div>
        ) : isError ? (
          <div
            role="status"
            className="rounded-card border border-amber-500/35 bg-surface p-5 sm:p-6"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <AlertTriangle
                  className="mt-0.5 h-5 w-5 shrink-0 text-amber-300"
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
                className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-control border border-border-strong bg-bg-subtle px-4 text-sm font-medium text-text transition-colors duration-150 hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-soft"
              >
                <span>Open GitHub Releases</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        ) : (
          <div
            role="status"
            className="rounded-card border border-border bg-surface p-5 sm:p-6"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <Clock
                  className="mt-0.5 h-5 w-5 shrink-0 text-accent-soft"
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-text">
                    Orbit&apos;s first public release is being prepared.
                  </p>
                  <p className="text-sm text-text-muted">
                    Public desktop installers are not published yet. Direct download buttons
                    and SHA-256 checksums will activate here automatically once published.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Platform Cards (Windows primary prominent card first) */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {SUPPORTED_PLATFORMS.map((platform) => {
            const asset = isAvailable ? release.assets[platform.id] : null;
            const manifest = isAvailable ? release.buildManifests?.[platform.id] : undefined;
            const isWindows = platform.id === 'windows-x64';
            const isLinux = platform.id === 'linux-x64';
            const isExperimental = platform.id === 'macos-arm64';

            const cardBorderClass = isWindows
              ? 'border-accent/55 bg-surface shadow-[0_0_0_1px_rgba(94,80,230,0.18)]'
              : 'border-border bg-surface';

            const badgeClass = isExperimental
              ? 'border-amber-500/40 bg-amber-500/10 text-amber-200'
              : isWindows
                ? 'border-accent/50 bg-accent/15 text-accent-soft'
                : 'border-border-strong bg-bg-subtle text-text-muted';

            return (
              <article
                key={platform.id}
                className={`flex flex-col justify-between rounded-card border p-6 ${cardBorderClass}`}
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold text-text">{platform.label}</h3>
                      <p className="mt-0.5 text-xs text-text-muted">
                        {PLATFORM_SUBTITLE[platform.id]}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-control border px-2.5 py-1 text-[11px] font-semibold tracking-wider ${badgeClass}`}
                    >
                      {PLATFORM_BADGE[platform.id]}
                    </span>
                  </div>

                  {/* Direct Download Action */}
                  <div className="pt-1">
                    {isAvailable && asset ? (
                      <a
                        href={asset.downloadUrl}
                        download={asset.fileName}
                        aria-label={`${PLATFORM_BUTTON_LABEL[platform.id]} (${asset.fileName})`}
                        className={
                          isWindows
                            ? 'inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-control bg-accent px-4 text-[15px] font-semibold text-white transition-colors duration-150 hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-soft focus-visible:ring-offset-2 focus-visible:ring-offset-bg'
                            : isLinux
                              ? 'inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-control border border-border-strong bg-surface-elevated px-4 text-[15px] font-semibold text-text transition-colors duration-150 hover:bg-border/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-soft focus-visible:ring-offset-2 focus-visible:ring-offset-bg'
                              : 'inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-control border border-amber-500/40 bg-amber-500/10 px-4 text-[15px] font-medium text-amber-100 transition-colors duration-150 hover:bg-amber-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-bg'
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
                        className="inline-flex min-h-[46px] w-full cursor-not-allowed items-center justify-center gap-2 rounded-control border border-border bg-bg-subtle px-4 text-sm font-medium text-text-subtle"
                      >
                        {isAvailable
                          ? 'Not included in this release'
                          : isError
                            ? 'Check GitHub Releases above'
                            : 'Coming soon — Release not yet published'}
                      </button>
                    )}
                  </div>

                  {/* Metadata + Copyable SHA-256 */}
                  {isAvailable && asset ? (
                    <dl className="space-y-2.5 rounded-control border border-border bg-bg-subtle p-3.5 text-xs">
                      <div className="flex items-baseline justify-between gap-3">
                        <dt className="text-text-subtle">Version</dt>
                        <dd className="tabular-data font-medium text-text">
                          v{release.version}
                        </dd>
                      </div>
                      <div className="flex items-baseline justify-between gap-3">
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
                      <div className="border-t border-border pt-2">
                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-text-subtle">SHA-256</dt>
                          {asset.sha256 ? (
                            <CopyChecksumButton
                              checksum={asset.sha256}
                              fileName={asset.fileName}
                            />
                          ) : null}
                        </div>
                        <dd className="mt-1 break-all font-mono text-[11px] text-text-muted">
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
                        <code className="text-text-muted">
                          sudo apt install ./{asset?.fileName ?? 'Orbit-linux-amd64.deb'}
                        </code>
                      </p>
                      <details>
                        <summary className="cursor-pointer font-medium text-text-muted transition-colors hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-soft rounded-sm">
                          Required Debian runtime dependencies
                        </summary>
                        <p className="mt-1.5 font-mono text-[11px] leading-relaxed text-text-subtle">
                          {LINUX_DEB_DEPENDENCIES.join(', ')}
                        </p>
                      </details>
                    </div>
                  ) : null}

                  {isExperimental ? (
                    <p className="flex items-start gap-2 text-xs leading-relaxed text-amber-200/85">
                      <AlertTriangle
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300"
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
                      className="text-xs text-text-subtle underline-offset-4 hover:text-text-muted hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-soft rounded-sm"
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
