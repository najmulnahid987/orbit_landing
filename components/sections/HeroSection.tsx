import { Monitor } from 'lucide-react';
import type { ReleaseManifest } from '@/types/release';
import { HeroDownloadCta } from '@/components/sections/HeroDownloadCta';
import { Reveal } from '@/components/ui/Reveal';

export interface HeroSectionProps {
  release: ReleaseManifest;
}

export function HeroSection({ release }: HeroSectionProps) {
  return (
    <section
      aria-labelledby="hero-heading"
      className="border-b border-border bg-bg py-14 sm:py-20 md:py-24 lg:py-28"
    >
      <div className="site-container">
        <div className="w-full">
          {/* Title + Subtitle in editorial two-tone hierarchy */}
          <h1
            id="hero-heading"
            className="font-display text-[clamp(1.375rem,2.1vw,1.875rem)] font-normal leading-[1.26] tracking-[-0.02em] text-text"
          >
            <span className="block text-text">
              Stop wasting AI tokens on document chunking. Let Orbit do the heavy lifting.
            </span>
            <span className="mt-1 block text-text-muted">
              Orbit chunks documents internally, using zero AI tokens for chunking.
            </span>
          </h1>

          {/* Supporting description with two-tone inline emphasis */}
          <p className="mt-5 w-full text-sm leading-[1.65] text-text sm:text-[15px]">
            <span>
              Connect your documents to multiple specialized bots, each powered by the AI provider and model you choose.
              Branch conversations to explore different directions while preserving their context.
              Organize your bots, documents, and conversations on an interactive canvas to see your entire workflow at a glance.{' '}
            </span>
            <span className="text-text-subtle">
              Use Claude or ChatGPT plans where supported, your API keys, or local models.
            </span>
          </p>

          {/* CTA area (left-aligned to match editorial hero axis) */}
          <div className="mt-8">
            <HeroDownloadCta release={release} align="left" />
          </div>
        </div>

        {/* Product preview placeholder */}
        <Reveal className="mt-12 w-full sm:mt-14 md:mt-16">
          <figure aria-label="Product preview placeholder" className="w-full">
            <div className="overflow-hidden rounded-card border border-border bg-surface p-2 shadow-card sm:p-3">
              <div className="flex aspect-[16/10] w-full flex-col overflow-hidden rounded-component border border-border bg-bg-subtle">
                <div className="flex h-9 shrink-0 items-center justify-between border-b border-border bg-surface px-3.5 sm:px-4">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-2 w-2 rounded-full bg-border-strong" />
                    <span className="h-2 w-2 rounded-full bg-border-strong" />
                    <span className="h-2 w-2 rounded-full bg-border-strong" />
                  </div>
                  <span className="h-2 w-20 rounded-button bg-border" aria-hidden="true" />
                </div>

                <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
                  <span className="flex h-11 w-11 items-center justify-center rounded-component border border-border bg-surface text-text-subtle shadow-subtle">
                    <Monitor className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <p className="text-sm font-medium text-text-muted">
                    Product preview placeholder
                  </p>
                </div>
              </div>
            </div>
          </figure>
        </Reveal>
      </div>
    </section>
  );
}
