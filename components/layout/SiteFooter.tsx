import Link from 'next/link';
import {
  FOOTER_NAVIGATION,
  FOOTER_RESOURCES,
  GITHUB_LINKS,
  SITE_INFO,
} from '@/data/site-content';

function resolveFooterHref(href: string): string {
  return href.startsWith('#') ? `/${href}` : href;
}

export function SiteFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-bg-subtle">
      <div className="site-container py-14 md:py-16 lg:py-20">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-8 lg:gap-12">
          {/* A. Brand area */}
          <div className="space-y-4 md:col-span-4 lg:col-span-5">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 whitespace-nowrap rounded-sm font-display text-base font-semibold tracking-tight text-text transition-opacity duration-150 hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg-subtle"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/orbit-icon.png"
                alt=""
                width={24}
                height={24}
                className="h-6 w-6 rounded-md"
              />
              <span>{SITE_INFO.name}</span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-text-muted">
              Description placeholder
            </p>
          </div>

          {/* B. Navigation area */}
          <nav
            aria-label="Footer navigation"
            className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:col-span-7 md:col-start-6 lg:col-span-6 lg:col-start-7"
          >
            <div className="space-y-3">
              <h3 className="font-sans text-xs font-semibold uppercase tracking-[var(--tracking-label)] text-text">
                Column heading
              </h3>
              <ul className="space-y-1 text-sm">
                {FOOTER_NAVIGATION.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={resolveFooterHref(item.href)}
                      className="inline-flex min-h-[44px] items-center rounded-sm text-text-muted transition-colors duration-150 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg-subtle sm:min-h-[36px]"
                    >
                      Link placeholder
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="font-sans text-xs font-semibold uppercase tracking-[var(--tracking-label)] text-text">
                Column heading
              </h3>
              <ul className="space-y-1 text-sm">
                {FOOTER_RESOURCES.map((resource) => (
                  <li key={resource.label}>
                    {resource.href ? (
                      <a
                        href={resource.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center rounded-sm text-text-muted transition-colors duration-150 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg-subtle sm:min-h-[36px]"
                      >
                        {resource.label}
                      </a>
                    ) : (
                      <span className="inline-flex min-h-[44px] items-center text-text-subtle sm:min-h-[36px]">
                        {resource.label}
                        <span className="sr-only"> ({resource.statusNote})</span>
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        </div>

        {/* C. Bottom bar */}
        <div className="mt-12 flex flex-col gap-3 border-t border-border pt-6 text-xs text-text-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {currentYear} {SITE_INFO.name}
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <a
              href={GITHUB_LINKS.repository}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center rounded-sm text-text-muted transition-colors duration-150 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg-subtle sm:min-h-[32px]"
            >
              GitHub
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
