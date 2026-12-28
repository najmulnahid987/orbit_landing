'use client';

import { useEffect, useId, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { HEADER_CTA, NAV_ITEMS } from '@/data/site-content';
import type { AuthUser } from '@/lib/auth/types';
import { useIsMobile } from '@/hooks/use-mobile';
import { ActionLink } from '@/components/ui/ActionLink';
import { AuthActions } from '@/components/layout/AuthActions';

interface MobileNavProps {
  user?: AuthUser | null;
}

function resolveNavHref(href: string): string {
  return href.startsWith('#') ? `/${href}` : href;
}

export function MobileNav({ user = null }: MobileNavProps) {
  const [isOpen, setIsOpen] = useState(false);
  const isMobile = useIsMobile();
  const menuId = useId();
  const isMenuVisible = isOpen && isMobile;

  // Reset menu state in an external-system callback when crossing to desktop.
  useEffect(() => {
    const mql = window.matchMedia('(min-width: 768px)');
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setIsOpen(false);
      }
    };
    mql.addEventListener('change', handleChange);
    return () => mql.removeEventListener('change', handleChange);
  }, []);

  // Close on Escape key and lock background scroll while menu is visible.
  useEffect(() => {
    if (!isMenuVisible) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMenuVisible]);

  const closeMenu = () => setIsOpen(false);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isMenuVisible}
        aria-controls={menuId}
        aria-label={isMenuVisible ? 'Close navigation menu' : 'Open navigation menu'}
        className="inline-flex h-11 w-11 items-center justify-center rounded-control border border-border bg-surface text-text transition-colors duration-150 hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-soft focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
      >
        {isMenuVisible ? (
          <X className="h-5 w-5" aria-hidden="true" />
        ) : (
          <Menu className="h-5 w-5" aria-hidden="true" />
        )}
      </button>

      <AnimatePresence>
        {isMenuVisible ? (
          <motion.nav
            id={menuId}
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-0 top-16 z-40 border-b border-border bg-bg px-5 pb-6 pt-3 shadow-lg shadow-black/40"
          >
            <ul className="flex flex-col divide-y divide-border">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={resolveNavHref(item.href)}
                    onClick={closeMenu}
                    className="flex min-h-[44px] items-center text-[15px] font-medium text-text-muted transition-colors duration-150 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-soft focus-visible:ring-inset"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-4 space-y-2.5 pt-2">
              <AuthActions user={user} layout="mobile" onAction={closeMenu} />
              <ActionLink
                href={resolveNavHref(HEADER_CTA.href)}
                variant="primary"
                size="lg"
                onClick={closeMenu}
                className="w-full"
              >
                {HEADER_CTA.label}
              </ActionLink>
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
