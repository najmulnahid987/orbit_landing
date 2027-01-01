'use client';

import { useEffect, useId, useState, useSyncExternalStore, type MouseEvent } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import type { AuthUser } from '@/lib/auth/types';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import { AuthActions } from '@/components/layout/AuthActions';

export interface HeaderNavLink {
  id: string;
  label: string;
  href: string;
}

interface MobileNavProps {
  user?: AuthUser | null;
  links?: readonly HeaderNavLink[];
  isScrolled?: boolean;
  activeSection?: string | null;
  onNavClick?: (event: MouseEvent<HTMLAnchorElement>, sectionId: string) => void;
  downloadHref?: string;
  downloadFileName?: string;
  onDownloadClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
}

const DEFAULT_LINKS: readonly HeaderNavLink[] = [
  { id: 'overview', label: 'Features', href: '/#overview' },
  { id: 'canvas', label: 'How it works', href: '/#canvas' },
  { id: 'download', label: 'Download', href: '/#download' },
  { id: 'quick-chat', label: 'About', href: '/#quick-chat' },
];

function subscribeNoop(): () => void {
  return () => {};
}

function getClientMounted(): boolean {
  return true;
}

function getServerMounted(): boolean {
  return false;
}

export function MobileNav({
  user = null,
  links = DEFAULT_LINKS,
  isScrolled = false,
  activeSection = null,
  onNavClick,
  downloadHref = '/#download',
  downloadFileName,
  onDownloadClick,
}: MobileNavProps) {
  const [isOpen, setIsOpen] = useState(false);
  const isMobile = useIsMobile();
  const isMounted = useSyncExternalStore(subscribeNoop, getClientMounted, getServerMounted);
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
        className={cn(
          'inline-flex items-center justify-center rounded-button border border-border bg-surface text-text transition-[width,height,background-color] duration-200 hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
          isScrolled ? 'h-9 w-9 min-h-[36px] min-w-[36px]' : 'h-10 w-10'
        )}
      >
        {isMenuVisible ? (
          <X className="h-4.5 w-4.5" aria-hidden="true" />
        ) : (
          <Menu className="h-4.5 w-4.5" aria-hidden="true" />
        )}
      </button>

      {isMounted
        ? createPortal(
            <AnimatePresence>
              {isMenuVisible ? (
                <>
                  <motion.div
                    aria-hidden="true"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.16 }}
                    onClick={closeMenu}
                    className="fixed inset-0 z-40 h-[100dvh] bg-text/20 backdrop-blur-[2px]"
                  />
                  <motion.nav
                    id={menuId}
                    aria-label="Mobile navigation"
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className={cn(
                      'fixed z-40 overflow-y-auto overscroll-contain border border-border bg-bg px-5 pb-6 pt-3 shadow-card',
                      isScrolled
                        ? 'inset-x-3 top-[74px] max-h-[calc(100dvh-5.5rem)] rounded-card'
                        : 'inset-x-0 top-16 max-h-[calc(100dvh-4rem)] rounded-none border-x-0 border-t-0'
                    )}
                  >
                    <ul className="flex flex-col divide-y divide-border">
                      {links.map((item) => {
                        const isActive = activeSection === item.id;
                        return (
                          <li key={item.id}>
                            <Link
                              href={item.href}
                              aria-current={isActive ? 'location' : undefined}
                              onClick={(event) => {
                                onNavClick?.(event, item.id);
                                closeMenu();
                              }}
                              className={cn(
                                'flex min-h-[44px] items-center justify-between text-[15px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-inset',
                                isActive ? 'text-text' : 'text-text-muted hover:text-text'
                              )}
                            >
                              <span>{item.label}</span>
                              {isActive ? (
                                <span
                                  className="h-1.5 w-1.5 rounded-full bg-text"
                                  aria-hidden="true"
                                />
                              ) : null}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                    <div className="mt-4 space-y-2.5 pt-2">
                      <AuthActions user={user} layout="mobile" onAction={closeMenu} />
                      {downloadFileName ? (
                        <a
                          href={downloadHref}
                          download={downloadFileName}
                          onClick={closeMenu}
                          aria-label={`Download Orbit (${downloadFileName})`}
                          className="inline-flex min-h-[44px] w-full items-center justify-center rounded-button bg-button-primary px-5 text-[15px] font-medium text-button-primary-text transition-colors duration-150 hover:bg-button-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
                        >
                          Download Orbit
                        </a>
                      ) : (
                        <Link
                          href={downloadHref}
                          onClick={(event) => {
                            onDownloadClick?.(event);
                            closeMenu();
                          }}
                          className="inline-flex min-h-[44px] w-full items-center justify-center rounded-button bg-button-primary px-5 text-[15px] font-medium text-button-primary-text transition-colors duration-150 hover:bg-button-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
                        >
                          Download Orbit
                        </Link>
                      )}
                    </div>
                  </motion.nav>
                </>
              ) : null}
            </AnimatePresence>,
            document.body
          )
        : null}
    </div>
  );
}
