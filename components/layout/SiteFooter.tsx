import Link from 'next/link';
import {
  FOOTER_NAVIGATION,
  FOOTER_RESOURCES,
  SITE_INFO,
  SUPPORTED_PLATFORMS,
} from '@/data/site-content';

function resolveFooterHref(href: string): string {
  return href.startsWith('#') ? `/${href}` : href;
}

export function SiteFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-bg-subtle">
      <div className="site-container py-14 md:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-8">
          {/* Brand summary */}
          <div className="md:col-span-5 space-y-3">
            <Link
              href="/"
              className="inline-block font-display text-base font-semibold tracking-tight text-text whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-soft focus-visible:ring-offset-2 focus-visible:ring-offset-bg-subtle rounded-sm"
            >
              {SITE_INFO.name}
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-text-muted">
              {SITE_INFO.footerDescription}
            </p>
          </div>

          {/* Site navigation */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="font-sans text-[13px] font-medium text-text">Product</h3>
            <ul className="space-y-2.5 text-sm">
              {FOOTER_NAVIGATION.map((item) => (
                <li key={item.href}>
                  <Link
                    href={resolveFooterHref(item.href)}
                    className="inline-flex min-h-[28px] items-center text-text-muted transition-colors duration-150 hover:text-text underline-offset-4 hover:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Supported desktop platforms */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="font-sans text-[13px] font-medium text-text">Platforms</h3>
            <ul className="space-y-2.5 text-sm text-text-muted">
              {SUPPORTED_PLATFORMS.map((platform) => (
                <li key={platform.id} className="leading-snug">
                  {platform.label}
                </li>
              ))}
            </ul>
          </div>

          {/* Verified external resources */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="font-sans text-[13px] font-medium text-text">Resources</h3>
            <ul className="space-y-2.5 text-sm">
              {FOOTER_RESOURCES.map((resource) => (
                <li key={resource.label}>
                  {resource.href ? (
                    <a
                      href={resource.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[28px] items-center text-text-muted transition-colors duration-150 hover:text-text underline-offset-4 hover:underline"
                    >
                      {resource.label}
                    </a>
                  ) : (
                    <span className="text-text-subtle">
                      {resource.label}
                      <span className="sr-only"> ({resource.statusNote})</span>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-border pt-6 text-[13px] text-text-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {currentYear} {SITE_INFO.name}
          </p>
          <p>{SUPPORTED_PLATFORMS.map((p) => p.shortLabel).join(' · ')}</p>
        </div>
      </div>
    </footer>
  );
}
