import { getLatestRelease } from '@/lib/releases';
import { CanvasDemoSection } from '@/components/sections/CanvasDemoSection';
import { ChunkingDemoSection } from '@/components/sections/ChunkingDemoSection';
import { DownloadSection } from '@/components/sections/DownloadSection';
import { FaqSection } from '@/components/sections/FaqSection';
import { FounderNoteSection } from '@/components/sections/FounderNoteSection';
import { HeroSection } from '@/components/sections/HeroSection';
import { ProviderEcosystemSection } from '@/components/sections/ProviderEcosystemSection';
import { WorkspaceBotsCard } from '@/components/sections/WorkspaceBotsCard';

export default async function HomePage() {
  const release = await getLatestRelease();

  return (
    <div className="bg-bg">
      {/* A. Hero */}
      <HeroSection release={release} />

      {/* B. Product Overview — Interactive Orbit Chunking Demonstration */}
      <ChunkingDemoSection />

      {/* B2. Interactive Orbit Canvas Demonstration */}
      <CanvasDemoSection />

      {/* B3. Founder Note — A Quick Chat */}
      <FounderNoteSection />

      {/* D. Providers & Workspace Bots — Side-by-Side Feature Showcase */}
      <section
        id="knowledge"
        aria-labelledby="knowledge-heading"
        className="section-spacing scroll-mt-24 border-b border-border bg-bg"
      >
        <div className="site-container">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
            <div className="lg:col-span-7">
              <ProviderEcosystemSection />
            </div>
            <div className="lg:col-span-5">
              <WorkspaceBotsCard />
            </div>
          </div>
        </div>
      </section>

      {/* F. Download Section */}
      <DownloadSection release={release} />

      {/* G. FAQ */}
      <FaqSection />
    </div>
  );
}
