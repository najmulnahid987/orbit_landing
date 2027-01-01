'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';
import type { AuthUser } from '@/lib/auth/types';
import { cn } from '@/lib/utils';

interface AuthActionsProps {
  user: AuthUser | null;
  layout?: 'desktop' | 'mobile';
  compact?: boolean;
  onAction?: () => void;
}

export function AuthActions({
  user,
  layout = 'desktop',
  compact = false,
  onAction,
}: AuthActionsProps) {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleSignOut() {
    setIsSigningOut(true);
    try {
      await fetch('/api/auth/sign-out', { method: 'POST' });
      onAction?.();
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  }

  if (!user) {
    return (
      <Link
        href="/sign-in"
        onClick={onAction}
        className={cn(
          'inline-flex items-center justify-center whitespace-nowrap shrink-0 rounded-button border border-border-strong bg-button-secondary font-medium text-text transition-[background-color,height,padding] duration-200 hover:bg-button-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
          layout === 'mobile'
            ? 'min-h-[44px] w-full px-5 text-[15px]'
            : compact
              ? 'h-8 px-3.5 text-[13px]'
              : 'h-9 px-4 text-[13.5px] lg:text-sm'
        )}
      >
        Sign in
      </Link>
    );
  }

  const displayLabel = user.name || user.email;

  if (layout === 'mobile') {
    return (
      <div className="space-y-3 rounded-card border border-border bg-surface p-4 shadow-subtle">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-text">{displayLabel}</p>
          <p className="truncate text-xs text-text-subtle">
            {user.email} · {user.authProvider === 'google' ? 'Google' : 'Email'}
          </p>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          disabled={isSigningOut}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-button border border-border-strong bg-button-secondary px-4 text-sm font-medium text-text transition-colors duration-150 hover:bg-button-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring disabled:opacity-60"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>{isSigningOut ? 'Signing out...' : 'Sign out'}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      {!compact ? (
        <div
          title={`${user.email} (${user.authProvider})`}
          className="hidden h-9 max-w-[150px] items-center gap-2 rounded-button border border-border bg-surface px-3 text-xs text-text-muted xl:flex"
        >
          <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-600" aria-hidden="true" />
          <span className="truncate font-medium text-text">{displayLabel}</span>
        </div>
      ) : null}
      <button
        type="button"
        onClick={handleSignOut}
        disabled={isSigningOut}
        title={`${displayLabel} · Sign out`}
        className={cn(
          'inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 rounded-button border border-border-strong bg-button-secondary font-medium text-text transition-[background-color,height,padding] duration-200 hover:bg-button-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:opacity-60',
          compact ? 'h-8 px-3 text-xs' : 'h-9 px-3.5 text-xs'
        )}
      >
        <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{isSigningOut ? 'Signing out...' : 'Sign out'}</span>
      </button>
    </div>
  );
}
