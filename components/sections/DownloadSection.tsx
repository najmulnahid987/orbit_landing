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
import type { ReleaseManifest } from '../../types/release';
import { ActionLink } from '../ui/ActionLink';
import { SectionHeading } from '../ui/SectionHeading';

export interface DownloadSectionProps {
  release: ReleaseManifest;
}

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
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            id="download-heading"
            eyebrow="Desktop Installers"
            title="Download Orbit"
            description="Native desktop installers distributed directly through official GitHub Releases with verifiable SHA-256 checksums."
          />

          <div className="flex flex-wrap items-center gap-3">
            {isAvailable && release.releaseNotesUrl ? (
              <ActionLink href={release.releaseNotesUrl} variant="secondary" size="sm" external>
                <span>Release Notes</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </ActionLink>
            ) : null}
            {isAvailable && release.checksumsUrl ? (
              <ActionLink href={release.checksumsUrl} variant="secondary" size="sm" external>
                <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>SHA256SUMS.txt</span>
              </ActionLink>
            ) : null}
            <ActionLink href={GITHUB_LINKS.releases} variant="secondary" size="sm" external>
              <span>All Releases on GitHub</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </ActionLink>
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
                    {release.releaseName ?? `Orbit v${release.version}`}
                  </p>
                  <p className="text-sm text-text-muted">
                    Published release available from GitHub Releases. Verify downloaded
                    installers against <code className="text-text">SHA256SUMS.txt</code> before
                    installation.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-text-muted tabular-data shrink-0">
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
                    Unable to fetch latest release metadata
                  </p>
                  <p className="text-sm text-text-muted">
                    {release.errorMessage ??
                      'GitHub Releases metadata is temporarily unavailable. Check GitHub Releases directly to view published installers.'}
                  </p>
                </div>
              </div>
              <ActionLink href={GITHUB_LINKS.releases} variant="primary" size="sm" external>
                <span>Open GitHub Releases</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </ActionLink>
            </div>
          </div>
        ) : (
          <div
            role="status"
            className="rounded-card border border-border bg-surface p-5 sm:p-6"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <Clock
                  className="mt-0.5 h-5 w-5 shrink-0 text-accent-soft"
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-text">
                    First public release is being prepared
                  </p>
                  <p className="text-sm text-text-muted">
                    No public stable installers have been published yet. Direct download
                    links and verified SHA-256 checksums will appear here automatically once
                    published on GitHub Releases.
                  </p>
                </div>
              </div>
              <ActionLink href={GITHUB_LINKS.releases} variant="secondary" size="sm" external>
                <span>Follow GitHub Releases</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </ActionLink>
            </div>
          </div>
        )}

        {/* Platform Cards */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {SUPPORTED_PLATFORMS.map((platform) => {
            const asset = isAvailable ? release.assets[platform.id] : null;
            const manifest = isAvailable ? release.buildManifests?.[platform.id] : undefined;
            const isExperimental = platform.supportTier === 'experimental';

            return (
              <article
                key={platform.id}
                className="flex flex-col justify-between rounded-card border border-border bg-surface p-6"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold text-text">{platform.label}</h3>
                      <p className="mt-0.5 text-xs text-text-subtle tabular-data">
                        {platform.architecture} · {platform.installerFormat}
                      </p>
                    </div>
                    <span
                      className={
                        isExperimental
                          ? 'shrink-0 rounded-control border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium uppercase tracking-wide text-amber-200'
                          : 'shrink-0 rounded-control border border-border-strong bg-bg-subtle px-2.5 py-1 text-[11px] font-medium text-text-muted'
                      }
                    >
                      {isExperimental ? 'Experimental' : platform.badgeLabel}
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed text-text-muted">{platform.notes}</p>

                  {isAvailable ? (
                    asset ? (
                      <dl className="space-y-2 rounded-control border border-border bg-bg-subtle p-3.5 text-xs">
                        <div>
                          <dt className="text-text-subtle">Installer File</dt>
                          <dd className="mt-0.5 break-all font-mono text-text">
                            {asset.fileName}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-text-subtle">Size</dt>
                          <dd className="mt-0.5 tabular-data text-text-muted">
                            {formatBytes(asset.fileSizeBytes)}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-text-subtle">SHA-256</dt>
                          <dd className="mt-0.5 break-all font-mono text-[11px] text-text-muted">
                            {asset.sha256 ?? 'Checksum unavailable'}
                          </dd>
                        </div>
                      </dl>
                    ) : (
                      <div className="rounded-control border border-border bg-bg-subtle p-3.5 text-xs text-text-muted">
                        Not included in this release asset set.
                      </div>
                    )
                  ) : (
                    <div className="rounded-control border border-border bg-bg-subtle p-3.5 text-xs text-text-muted">
                      {isError
                        ? 'Download link unavailable while GitHub API is unreachable.'
                        : 'Awaiting public release publication.'}
                    </div>
                  )}

                  {platform.id === 'windows-x64' ? (
                    <p className="flex items-start gap-2 text-xs leading-relaxed text-text-subtle">
                      <ShieldAlert
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-text-muted"
                        aria-hidden="true"
                      />
                      <span>
                        Unsigned Windows installer: SmartScreen may prompt until publisher
                        reputation or code signing is added. Verify checksum with{' '}
                        <code className="text-text-muted">Get-FileHash</code>.
                      </span>
                    </p>
                  ) : null}

                  {platform.id === 'linux-x64' ? (
                    <details className="text-xs text-text-subtle">
                      <summary className="cursor-pointer font-medium text-text-muted transition-colors hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-soft rounded-sm">
                        Ubuntu 24.04 x64 package dependencies
                      </summary>
                      <p className="mt-2 font-mono text-[11px] leading-relaxed text-text-subtle">
                        {LINUX_DEB_DEPENDENCIES.join(', ')}
                      </p>
                    </details>
                  ) : null}

                  {platform.id === 'macos-arm64' ? (
                    <p className="flex items-start gap-2 text-xs leading-relaxed text-amber-200/80">
                      <AlertTriangle
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300"
                        aria-hidden="true"
                      />
                      <span>
                        Experimental unsigned &amp; unnotarized Apple Silicon preview: macOS
                        Gatekeeper warns by default, and Keychain ACL persistence across
                        upgrades is unverified.
                      </span>
                    </p>
                  ) : null}
                </div>

                <div className="mt-6 space-y-2 pt-2 border-t border-border">
                  {asset ? (
                    <>
                      <ActionLink
                        href={asset.downloadUrl}
                        variant={isExperimental ? 'secondary' : 'primary'}
                        size="md"
                        external
                        className="w-full"
                      >
                        <Download className="h-4 w-4" aria-hidden="true" />
                        <span>
                          Download {isExperimental ? 'Experimental DMG' : platform.shortLabel}
                        </span>
                      </ActionLink>
                      {manifest ? (
                        <div className="text-center">
                          <ActionLink
                            href={manifest.downloadUrl}
                            variant="text"
                            size="sm"
                            external
                            className="text-xs text-text-subtle hover:text-text-muted"
                          >
                            {manifest.fileName}
                          </ActionLink>
                        </div>
                      ) : null}
                    </>
                  ) : (
                    <span className="inline-flex h-10 w-full items-center justify-center rounded-control border border-border bg-bg-subtle px-4 text-sm font-medium text-text-subtle">
                      {isAvailable
                        ? 'Download not included'
                        : isError
                          ? 'Unavailable'
                          : 'Awaiting public release'}
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
