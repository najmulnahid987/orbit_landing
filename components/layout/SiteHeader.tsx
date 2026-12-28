import Link from 'next/link';
import { HEADER_CTA, NAV_ITEMS, SITE_INFO } from '@/data/site-content';
import { getCurrentUser } from '@/lib/auth/session';
import { ActionLink } from '@/components/ui/ActionLink';
import { AuthActions } from '@/components/layout/AuthActions';
import { MobileNav } from '@/components/layout/MobileNav';

function resolveNavHref(href: string): string {
  return href.startsWith('#') ? `/${href}` : href;
}

export async function SiteHeader() {
  const user = await getCurrentUser();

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
            <Link
              key={item.href}
              href={resolveNavHref(item.href)}
              className="text-sm font-medium text-text-muted whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-text underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-soft focus-visible:ring-offset-2 focus-visible:ring-offset-bg rounded-sm"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Zone 3: Auth & primary action (desktop) + mobile menu trigger */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="hidden md:flex items-center gap-2.5">
            <AuthActions user={user} layout="desktop" />
            <ActionLink href={resolveNavHref(HEADER_CTA.href)} variant="primary" size="sm">
              {HEADER_CTA.label}
            </ActionLink>
          </div>
          <MobileNav user={user} />
        </div>
      </div>
    </header>
  );
}
