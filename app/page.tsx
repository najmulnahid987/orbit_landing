import Image from 'next/image';
import {
  ArrowDown,
  ChevronDown,
  ExternalLink,
  Layers,
  Shield,
  Sparkles,
} from 'lucide-react';
import {
  AI_PROVIDERS,
  ARCHITECTURE_COLUMNS,
  FAQ_ITEMS,
  FEATURES,
  GITHUB_LINKS,
  HIERARCHY_LEVELS,
  KNOWLEDGE_PIPELINE,
  LOCAL_PROVIDER,
  SITE_INFO,
} from '@/data/site-content';
import { getLatestRelease } from '@/lib/releases';
import { DownloadSection } from '@/components/sections/DownloadSection';
import { HomeArchitectureDiagram } from '@/components/sections/HomeArchitectureDiagram';
import { ActionLink } from '@/components/ui/ActionLink';
import { Reveal } from '@/components/ui/Reveal';
import { ScreenshotFrame } from '@/components/ui/ScreenshotFrame';
import { SectionHeading } from '@/components/ui/SectionHeading';

export default async function HomePage() {
  const release = await getLatestRelease();
  const hasPublishedRelease = release.status === 'available' && release.isPublished;

  return (
    <div className="bg-bg">
      {/* A. Hero */}
      <section
        aria-labelledby="hero-heading"
        className="relative overflow-hidden border-b border-border py-16 md:py-24 lg:py-28"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-40 mx-auto h-80 max-w-4xl rounded-full bg-accent/10 blur-3xl"
        />
        <div className="site-container relative space-y-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
            <div className="space-y-6 lg:col-span-7">
              <div className="inline-flex items-center gap-2.5 rounded-control border border-border-strong bg-surface px-3 py-1.5 text-xs text-text-muted">
                <Image
                  src="/images/orbit-icon.png"
                  alt=""
                  width={18}
                  height={18}
                  className="rounded-sm"
                />
                <span>
                  {hasPublishedRelease && release.version
                    ? `Orbit v${release.version} · Desktop Workspace`
                    : 'Local-First Desktop AI Workspace'}
                </span>
              </div>

              <h1 id="hero-heading" className="text-text">
                Isolated knowledge bases, specialized bots, and your choice of AI models.
              </h1>

              <p className="max-w-[58ch] text-base leading-relaxed text-text-muted sm:text-[17px]">
                {SITE_INFO.positioning}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <ActionLink href="#download" variant="primary" size="lg">
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {hasPublishedRelease && release.version
                      ? `Download v${release.version}`
                      : 'View Desktop Downloads'}
                  </span>
                </ActionLink>
                <ActionLink href={GITHUB_LINKS.repository} variant="secondary" size="lg" external>
                  <span>View on GitHub</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </ActionLink>
              </div>

              <p className="text-xs text-text-subtle">
                Windows x64 (Primary) · Linux x64 Ubuntu 24.04 DEB · macOS Apple Silicon
                (Experimental Preview)
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-card border border-border bg-surface p-5 sm:p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-border pb-3.5">
                  <span className="font-mono text-xs text-accent-soft">
                    MODEL &amp; STORAGE PROFILE
                  </span>
                  <span className="font-mono text-xs text-text-subtle">Electron Desktop</span>
                </div>

                <dl className="space-y-4 text-sm">
                  <div>
                    <dt className="text-xs text-text-subtle">BYOK Cloud Providers</dt>
                    <dd className="mt-1 font-medium text-text">{AI_PROVIDERS.join(' · ')}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-text-subtle">Local Inference</dt>
                    <dd className="mt-1 font-medium text-text">
                      {LOCAL_PROVIDER} (no API key or keyring required)
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-text-subtle">Local Data Engine</dt>
                    <dd className="mt-1 text-text-muted">
                      SQLite WAL + FTS5 Porter Search + OS Credential Vault
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-text-subtle">Offline OCR</dt>
                    <dd className="mt-1 text-text-muted">
                      Bundled Tesseract OCR (English &amp; Bengali)
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>

          <Reveal>
            <ScreenshotFrame
              src="/images/orbit-workspace-canvas.png"
              alt="Orbit desktop application showing the Knowledge Base Canvas with connected bots and document overview"
              caption="Orbit desktop workspace: Knowledge Base Canvas showing shared document context and connected specialized bots."
              priority
            />
          </Reveal>
        </div>
      </section>

      {/* B. Product Overview */}
      <section
        aria-labelledby="overview-heading"
        className="section-spacing border-b border-border bg-bg-subtle"
      >
        <div className="site-container space-y-12">
          <SectionHeading
            id="overview-heading"
            eyebrow="Workspace Hierarchy"
            title="Built around strict Knowledge Base boundaries"
            description="Every conversation stays grounded inside a clear three-tier structure on your computer, preventing documents or context from leaking across separate projects."
          />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {HIERARCHY_LEVELS.map((item) => (
              <Reveal key={item.level}>
                <article className="h-full rounded-card border border-border bg-surface p-6 space-y-3">
                  <p className="font-mono text-xs text-accent-soft">{item.level}</p>
                  <h3 className="text-lg font-semibold text-text">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-text-muted">{item.description}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* C. Features */}
      <section
        id="features"
        aria-labelledby="features-heading"
        className="section-spacing scroll-mt-20 border-b border-border bg-bg"
      >
        <div className="site-container space-y-12">
          <SectionHeading
            id="features-heading"
            eyebrow="Core Capabilities"
            title="Designed for multi-model work and local documents"
            description="Every capability in Orbit runs directly from the desktop application without requiring a cloud account or intermediate proxy."
          />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature, index) => (
              <Reveal key={feature.id} delay={Math.min(index * 0.04, 0.2)}>
                <article className="flex h-full flex-col justify-between rounded-card border border-border bg-surface p-6">
                  <div className="space-y-3">
                    <p className="font-mono text-xs text-accent-soft">{feature.eyebrow}</p>
                    <h3 className="text-lg font-semibold text-text">{feature.title}</h3>
                    <p className="text-sm leading-relaxed text-text-muted">
                      {feature.description}
                    </p>
                  </div>
                  <ul className="mt-5 space-y-2 border-t border-border pt-4 text-xs text-text-subtle">
                    {feature.details.map((detail) => (
                      <li key={detail} className="flex items-start gap-2">
                        <Sparkles
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-soft"
                          aria-hidden="true"
                        />
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* D. Knowledge Management */}
      <section
        id="knowledge"
        aria-labelledby="knowledge-heading"
        className="section-spacing scroll-mt-20 border-b border-border bg-bg-subtle"
      >
        <div className="site-container space-y-12">
          <SectionHeading
            id="knowledge-heading"
            eyebrow="Knowledge Pipeline"
            title="Local document ingestion, OCR, and FTS5 retrieval"
            description="Documents are parsed locally inside a background Electron worker process and indexed per Knowledge Base using deterministic chunking and SQLite FTS5."
          />

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {KNOWLEDGE_PIPELINE.map((stage) => (
              <Reveal key={stage.step}>
                <article className="h-full rounded-card border border-border bg-surface p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-accent-soft">
                      STAGE {stage.step}
                    </span>
                    <Layers className="h-4 w-4 text-text-subtle" aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-semibold text-text">{stage.title}</h3>
                  <p className="text-sm leading-relaxed text-text-muted">{stage.description}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* E. Local-First Architecture & Privacy */}
      <section
        id="architecture"
        aria-labelledby="architecture-heading"
        className="section-spacing scroll-mt-20 border-b border-border bg-bg"
      >
        <div className="site-container space-y-12">
          <SectionHeading
            id="architecture-heading"
            eyebrow="Security & Privacy Model"
            title="Clear boundaries between local storage and cloud APIs"
            description="Orbit keeps your workspace database, files, and encrypted credentials on disk. External network traffic occurs only when you send prompts to a cloud AI provider."
          />

          <Reveal>
            <HomeArchitectureDiagram />
          </Reveal>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {ARCHITECTURE_COLUMNS.map((col) => (
              <article
                key={col.heading}
                className="rounded-card border border-border bg-surface p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-lg font-semibold text-text">{col.heading}</h3>
                  <span className="rounded-control border border-border-strong bg-bg-subtle px-2.5 py-1 font-mono text-[11px] text-accent-soft">
                    {col.badge}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-text-muted">{col.summary}</p>
                <ul className="space-y-2.5 border-t border-border pt-4 text-sm text-text-muted">
                  {col.points.map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <Shield
                        className="mt-1 h-3.5 w-3.5 shrink-0 text-accent-soft"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* F. Download Section */}
      <DownloadSection release={release} />

      {/* G. FAQ */}
      <section
        id="faq"
        aria-labelledby="faq-heading"
        className="section-spacing scroll-mt-20 border-t border-border bg-bg-subtle"
      >
        <div className="site-container space-y-10">
          <SectionHeading
            id="faq-heading"
            eyebrow="Frequently Asked Questions"
            title="Platforms, local inference, security, and installation"
            description="Factual answers about desktop builds, credential storage, and how Orbit handles your data."
          />

          <div className="divide-y divide-border rounded-card border border-border bg-surface">
            {FAQ_ITEMS.map((item) => (
              <details key={item.id} className="group p-5 sm:p-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-base font-medium text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-soft rounded-sm">
                  <span>{item.question}</span>
                  <ChevronDown
                    className="h-4 w-4 shrink-0 text-text-muted transition-transform duration-150 group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <p className="mt-3 max-w-[74ch] text-sm leading-relaxed text-text-muted">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
