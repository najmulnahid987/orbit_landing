import Link from 'next/link';
import { HEADER_CTA, NAV_ITEMS, SITE_INFO } from '@/data/site-content';
import { ActionLink } from '@/components/ui/ActionLink';
import { MobileNav } from '@/components/layout/MobileNav';

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 h-16 border-b border-border bg-bg/90 backdrop-blur-md">
      <div className="site-container flex h-full items-center justify-between gap-8">
        {/* Zone 1: Single-element typographic wordmark */}
        <Link
          href="/"
          className="font-display text-lg font-semibold tracking-tight text-text whitespace-nowrap shrink-0 transition-opacity duration-150 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-soft focus-visible:ring-offset-2 focus-visible:ring-offset-bg rounded-sm"
        >
          {SITE_INFO.name}
        </Link>

        {/* Zone 2: Concise single-line anchor navigation (desktop) */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-text-muted whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-text underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-soft focus-visible:ring-offset-2 focus-visible:ring-offset-bg rounded-sm"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action (desktop) + mobile menu trigger */}
        <div className="flex items-center shrink-0">
          <div className="hidden md:block">
            <ActionLink href={HEADER_CTA.href} variant="primary" size="sm">
              {HEADER_CTA.label}
            </ActionLink>
          </div>
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
