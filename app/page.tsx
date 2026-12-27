import { getLatestRelease } from '@/lib/releases';
import { SUPPORTED_PLATFORMS } from '@/data/site-content';
import { ActionLink } from '@/components/ui/ActionLink';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ScreenshotFrame } from '@/components/ui/ScreenshotFrame';
import { Reveal } from '@/components/ui/Reveal';

const RESERVED_ANCHORS = [
  { id: 'features', label: 'Core features section (scheduled for Step 3)' },
  { id: 'knowledge', label: 'Knowledge management section (scheduled for Step 4)' },
  { id: 'architecture', label: 'Privacy and architecture section (scheduled for Step 4)' },
  { id: 'faq', label: 'Frequently asked questions section (scheduled for Step 4)' },
] as const;

export default async function HomePage() {
  const release = await getLatestRelease();

  return (
    <div className="bg-bg">
      {/* Temporary Step 2 Foundation Verification Shell */}
      <section className="section-spacing border-b border-border">
        <div className="site-container space-y-10">
          <SectionHeading
            as="h1"
            eyebrow="Step 2 foundation preview"
            title="Orbit design system, layout shell and navigation"
            description="This temporary page verifies the global tokens, font pairing, sticky header, mobile drawer, reusable UI components, footer structure and pending release resolver before building the homepage sections in Steps 3 and 4."
          />

          <div className="flex flex-wrap items-center gap-4">
            <ActionLink href="#download" variant="primary" size="md">
              Download
            </ActionLink>
            <ActionLink href="#architecture" variant="secondary" size="md">
              Jump to architecture
            </ActionLink>
            <ActionLink href="#features" variant="text" size="md">
              Preview anchor links
            </ActionLink>
          </div>

          <Reveal>
            <ScreenshotFrame
              alt="Orbit desktop workspace screenshot placeholder"
              caption="Reusable 16:10 desktop frame prepared for verified Orbit captures."
            />
          </Reveal>
        </div>
      </section>

      {/* Reserved section anchors for navigation verification */}
      <section className="py-16 md:py-20 border-b border-border bg-bg-subtle">
        <div className="site-container space-y-6">
          <h2 className="text-xl font-semibold text-text">Reserved navigation targets</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {RESERVED_ANCHORS.map((anchor) => (
              <div
                key={anchor.id}
                id={anchor.id}
                className="scroll-mt-24 rounded-card border border-border bg-surface p-5"
              >
                <p className="tabular-data text-[13px] text-accent-soft">#{anchor.id}</p>
                <p className="mt-1.5 text-sm text-text-muted">{anchor.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pending release resolver check */}
      <section id="download" className="scroll-mt-20 py-16 md:py-20">
        <div className="site-container space-y-4">
          <h2 className="text-xl font-semibold text-text">Download resolver status</h2>
          <div className="rounded-card border border-border bg-surface p-5 text-sm text-text-muted space-y-2">
            <p>
              Manifest state:{' '}
              <span className="tabular-data text-text">{release.status}</span>
            </p>
            <p>
              Version:{' '}
              <span className="tabular-data text-text">
                {release.version ?? 'null (awaiting GitHub Releases integration)'}
              </span>
            </p>
            <p>
              Target platforms:{' '}
              <span className="text-text">
                {SUPPORTED_PLATFORMS.map((platform) => platform.label).join(' · ')}
              </span>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
