'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type MouseEvent,
} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AuthActions } from '@/components/layout/AuthActions';
import { MobileNav, type HeaderNavLink } from '@/components/layout/MobileNav';
import {
  DEFAULT_SERVER_PLATFORM_INFO,
  detectClientPlatform,
  type ClientPlatformInfo,
} from '@/lib/platform-detection';
import { cn } from '@/lib/utils';
import type { AuthUser } from '@/lib/auth/types';
import type { PlatformId, ReleaseAsset, ReleaseManifest } from '@/types/release';

export interface NavbarProps {
  user: AuthUser | null;
  release: ReleaseManifest;
}

const NAV_LINKS: readonly HeaderNavLink[] = [
  { id: 'overview', label: 'Features', href: '/#overview' },
  { id: 'canvas', label: 'How it works', href: '/#canvas' },
  { id: 'download', label: 'Download', href: '/#download' },
  { id: 'quick-chat', label: 'About', href: '/#quick-chat' },
] as const;

const OBSERVED_SECTION_IDS = ['overview', 'canvas', 'quick-chat', 'knowledge', 'download'] as const;
const SCROLL_ENTER_THRESHOLD_PX = 52;
const SCROLL_EXIT_THRESHOLD_PX = 24;

function subscribeNoop(): () => void {
  return () => {};
}

let cachedUaKey: string | null = null;
let cachedPlatformSnapshot: ClientPlatformInfo = DEFAULT_SERVER_PLATFORM_INFO;

function getClientPlatformSnapshot(): ClientPlatformInfo {
  if (typeof navigator === 'undefined') {
    return DEFAULT_SERVER_PLATFORM_INFO;
  }
  const ua = navigator.userAgent || '';
  const navWithUaData = navigator as Navigator & {
    userAgentData?: { platform?: string };
  };
  const hint = navWithUaData.userAgentData?.platform ?? navigator.platform ?? '';
  const key = `${ua}|${hint}`;
  if (key === cachedUaKey) {
    return cachedPlatformSnapshot;
  }
  cachedUaKey = key;
  cachedPlatformSnapshot = detectClientPlatform(ua, hint);
  return cachedPlatformSnapshot;
}

function getServerPlatformSnapshot(): ClientPlatformInfo {
  return DEFAULT_SERVER_PLATFORM_INFO;
}

function resolveRecommendedAsset(
  release: ReleaseManifest,
  preferredId: PlatformId
): ReleaseAsset | null {
  return (
    release.assets[preferredId] ??
    release.assets['windows-x64'] ??
    release.assets['linux-x64'] ??
    release.assets['macos-arm64'] ??
    null
  );
}

function scrollToSection(sectionId: string): boolean {
  const target = document.getElementById(sectionId);
  if (!target) return false;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({
    behavior: prefersReducedMotion ? 'auto' : 'smooth',
    block: 'start',
  });
  return true;
}

export function Navbar({ user, release }: NavbarProps) {
  const pathname = usePathname();
  const isHomePage = pathname === '/';
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);

  const clientPlatform = useSyncExternalStore(
    subscribeNoop,
    getClientPlatformSnapshot,
    getServerPlatformSnapshot
  );

  const isReleaseAvailable = release.status === 'available' && release.isPublished;
  const recommendedAsset = useMemo(() => {
    if (!isReleaseAvailable || clientPlatform.isMobile) return null;
    return resolveRecommendedAsset(release, clientPlatform.recommendedPlatformId);
  }, [isReleaseAvailable, clientPlatform.isMobile, clientPlatform.recommendedPlatformId, release]);

  const downloadHref = recommendedAsset ? recommendedAsset.downloadUrl : '/#download';
  const downloadFileName = recommendedAsset ? recommendedAsset.fileName : undefined;

  // Hysteresis scroll listener avoids state flicker and unnecessary re-renders.
  useEffect(() => {
    const syncScroll = () => {
      const y = window.scrollY;
      setIsScrolled((prev) => {
        if (!prev && y >= SCROLL_ENTER_THRESHOLD_PX) return true;
        if (prev && y <= SCROLL_EXIT_THRESHOLD_PX) return false;
        return prev;
      });
      if (y < 120) {
        setActiveSection(null);
      }
    };

    syncScroll();
    window.addEventListener('scroll', syncScroll, { passive: true });
    return () => window.removeEventListener('scroll', syncScroll);
  }, []);

  // Track visible homepage section for active indicator.
  useEffect(() => {
    if (!isHomePage) return;

    const syncFromHash = () => {
      const hashId = window.location.hash.replace(/^#/, '');
      if (OBSERVED_SECTION_IDS.includes(hashId as (typeof OBSERVED_SECTION_IDS)[number])) {
        setActiveSection(hashId);
      }
    };
    syncFromHash();

    const elements = OBSERVED_SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null
    );

    if (elements.length === 0 || typeof IntersectionObserver === 'undefined') {
      window.addEventListener('hashchange', syncFromHash);
      return () => window.removeEventListener('hashchange', syncFromHash);
    }

    const visibleRatios = new Map<string, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          visibleRatios.set(
            entry.target.id,
            entry.isIntersecting ? entry.intersectionRatio : 0
          );
        }

        let bestId: string | null = null;
        let bestRatio = 0;
        for (const id of OBSERVED_SECTION_IDS) {
          const ratio = visibleRatios.get(id) ?? 0;
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        }

        if (bestId) {
          setActiveSection(bestId);
        } else if (window.scrollY < 160) {
          setActiveSection(null);
        }
      },
      {
        rootMargin: '-96px 0px -45% 0px',
        threshold: [0, 0.15, 0.35, 0.6],
      }
    );

    for (const el of elements) observer.observe(el);
    window.addEventListener('hashchange', syncFromHash);

    return () => {
      observer.disconnect();
      window.removeEventListener('hashchange', syncFromHash);
    };
  }, [isHomePage]);

  const handleNavClick = useCallback(
    (event: MouseEvent<HTMLAnchorElement>, sectionId: string) => {
      if (!isHomePage) return;
      if (scrollToSection(sectionId)) {
        event.preventDefault();
        setActiveSection(sectionId);
        window.history.replaceState(null, '', `/#${sectionId}`);
      }
    },
    [isHomePage]
  );

  const handleDownloadAnchorClick = useCallback(
    (event: MouseEvent<HTMLAnchorElement>) => {
      if (downloadFileName || !isHomePage) return;
      if (scrollToSection('download')) {
        event.preventDefault();
        setActiveSection('download');
        window.history.replaceState(null, '', '/#download');
      }
    },
    [downloadFileName, isHomePage]
  );

  return (
    <header
      data-scrolled={isScrolled ? 'true' : 'false'}
      className={cn(
        'pointer-events-none sticky top-0 z-50 h-16 w-full transition-[padding] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none md:h-[76px]',
        isScrolled ? 'pt-3 md:pt-3.5' : 'pt-0'
      )}
    >
      <div
        className={cn(
          'pointer-events-auto mx-auto flex items-center justify-between border transition-[max-width,width,height,padding,border-radius,background-color,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
          isScrolled
            ? 'h-[54px] w-[calc(100%-1.5rem)] max-w-[540px] rounded-full border-border/90 bg-surface/92 px-3.5 shadow-card backdrop-blur-md sm:px-4 md:w-[calc(100%-2rem)] md:max-w-[720px] lg:max-w-[820px] lg:px-5'
            : 'h-16 w-full max-w-[1200px] rounded-none border-transparent bg-bg/0 px-5 shadow-none sm:px-6 md:h-[76px] lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-6 lg:px-8'
        )}
      >
        {/* Left — Brand */}
        <Link
          href="/"
          onClick={() => setActiveSection(null)}
          className={cn(
            'inline-flex items-center justify-self-start whitespace-nowrap shrink-0 rounded-sm font-display font-semibold tracking-tight text-text transition-[opacity,gap,font-size] duration-300 hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg motion-reduce:transition-none',
            isScrolled ? 'gap-2 text-[15px] sm:text-base' : 'gap-2 text-[17px] sm:gap-2.5'
          )}
        >
          <Image
            src="/images/orbit-icon.png"
            alt=""
            width={24}
            height={24}
            className={cn(
              'rounded-md transition-[width,height] duration-300 motion-reduce:transition-none',
              isScrolled ? 'h-5 w-5 sm:h-[22px] sm:w-[22px]' : 'h-[22px] w-[22px] sm:h-6 sm:w-6'
            )}
            priority
          />
          <span>orbit</span>
        </Link>

        {/* Center — Navigation Links (tablet & desktop) */}
        <nav
          aria-label="Primary navigation"
          className={cn(
            'hidden md:flex md:items-center md:justify-center transition-[gap] duration-300 motion-reduce:transition-none',
            isScrolled ? 'md:gap-4 lg:gap-5' : 'md:gap-5 lg:gap-7'
          )}
        >
          {NAV_LINKS.map((item) => {
            const isActive = isHomePage && activeSection === item.id;
            return (
              <Link
                key={item.id}
                href={item.href}
                aria-current={isActive ? 'location' : undefined}
                onClick={(event) => handleNavClick(event, item.id)}
                className={cn(
                  'relative whitespace-nowrap shrink-0 rounded-sm py-1.5 font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
                  isScrolled ? 'text-[13px] lg:text-[13.5px]' : 'text-[13.5px] lg:text-sm',
                  'after:absolute after:inset-x-0 after:bottom-0 after:h-[1.5px] after:rounded-full after:bg-text after:transition-opacity after:duration-200',
                  isActive
                    ? 'text-text after:opacity-100'
                    : 'text-text-muted hover:text-text after:opacity-0'
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right — Auth + Primary Action (desktop/tablet) + Mobile CTA & Menu */}
        <div className="flex items-center justify-self-end gap-2 shrink-0 sm:gap-2.5">
          <div className="hidden md:flex md:items-center md:gap-2">
            <AuthActions user={user} layout="desktop" compact={isScrolled} />
            {downloadFileName ? (
              <a
                href={downloadHref}
                download={downloadFileName}
                aria-label={`Download Orbit (${downloadFileName})`}
                className={cn(
                  'inline-flex items-center justify-center whitespace-nowrap shrink-0 rounded-button bg-button-primary font-medium text-button-primary-text transition-[background-color,height,padding,transform] duration-200 hover:-translate-y-px hover:bg-button-primary-hover active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg motion-reduce:transition-none',
                  isScrolled ? 'h-8 px-3.5 text-[13px]' : 'h-9 px-4 text-[13.5px] lg:text-sm'
                )}
              >
                Download Orbit
              </a>
            ) : (
              <Link
                href={downloadHref}
                onClick={handleDownloadAnchorClick}
                className={cn(
                  'inline-flex items-center justify-center whitespace-nowrap shrink-0 rounded-button bg-button-primary font-medium text-button-primary-text transition-[background-color,height,padding,transform] duration-200 hover:-translate-y-px hover:bg-button-primary-hover active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg motion-reduce:transition-none',
                  isScrolled ? 'h-8 px-3.5 text-[13px]' : 'h-9 px-4 text-[13.5px] lg:text-sm'
                )}
              >
                Download Orbit
              </Link>
            )}
          </div>

          {/* Mobile compact Primary Action + Menu Trigger */}
          <div className="flex items-center gap-1.5 md:hidden">
            {downloadFileName ? (
              <a
                href={downloadHref}
                download={downloadFileName}
                aria-label={`Download Orbit (${downloadFileName})`}
                className={cn(
                  'inline-flex items-center justify-center whitespace-nowrap shrink-0 rounded-button bg-button-primary font-medium text-button-primary-text transition-[background-color,height,padding] duration-200 hover:bg-button-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
                  isScrolled ? 'h-9 px-3 text-xs' : 'h-10 px-3.5 text-xs sm:text-[13px]'
                )}
              >
                Download Orbit
              </a>
            ) : (
              <Link
                href={downloadHref}
                onClick={handleDownloadAnchorClick}
                className={cn(
                  'inline-flex items-center justify-center whitespace-nowrap shrink-0 rounded-button bg-button-primary font-medium text-button-primary-text transition-[background-color,height,padding] duration-200 hover:bg-button-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
                  isScrolled ? 'h-9 px-3 text-xs' : 'h-10 px-3.5 text-xs sm:text-[13px]'
                )}
              >
                Download Orbit
              </Link>
            )}
            <MobileNav
              user={user}
              links={NAV_LINKS}
              isScrolled={isScrolled}
              activeSection={isHomePage ? activeSection : null}
              onNavClick={handleNavClick}
              downloadHref={downloadHref}
              downloadFileName={downloadFileName}
              onDownloadClick={handleDownloadAnchorClick}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
