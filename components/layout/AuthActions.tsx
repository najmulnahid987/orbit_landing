'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';
import type { AuthUser } from '@/lib/auth/types';
import { ActionLink } from '@/components/ui/ActionLink';

interface AuthActionsProps {
  user: AuthUser | null;
  layout?: 'desktop' | 'mobile';
  onAction?: () => void;
}

export function AuthActions({ user, layout = 'desktop', onAction }: AuthActionsProps) {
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
      <ActionLink
        href="/sign-in"
        variant="secondary"
        size={layout === 'mobile' ? 'lg' : 'sm'}
        onClick={onAction}
        className={layout === 'mobile' ? 'w-full' : undefined}
      >
        Sign in
      </ActionLink>
    );
  }

  const displayLabel = user.name || user.email;

  if (layout === 'mobile') {
    return (
      <div className="space-y-3 rounded-control border border-border bg-surface p-3.5">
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
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-control border border-border-strong bg-surface-elevated px-4 text-sm font-medium text-text transition-colors duration-150 hover:bg-border/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-soft disabled:opacity-60"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>{isSigningOut ? 'Signing out...' : 'Sign out'}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <div
        title={`${user.email} (${user.authProvider})`}
        className="flex h-9 max-w-[190px] items-center gap-2 rounded-control border border-border bg-surface px-3 text-xs text-text-muted"
      >
        <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" aria-hidden="true" />
        <span className="truncate text-text">{displayLabel}</span>
      </div>
      <button
        type="button"
        onClick={handleSignOut}
        disabled={isSigningOut}
        className="inline-flex h-9 items-center justify-center gap-1.5 rounded-control border border-border-strong bg-surface px-3 text-xs font-medium text-text transition-colors duration-150 hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-soft focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:opacity-60"
      >
        <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{isSigningOut ? 'Signing out...' : 'Sign out'}</span>
      </button>
    </div>
  );
}
