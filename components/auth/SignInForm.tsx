'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight, Loader2, Mail } from 'lucide-react';

interface SignInFormProps {
  initialError?: string | null;
}

export function SignInForm({ initialError = null }: SignInFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(initialError);

  async function handleEmailSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const trimmed = email.trim();
    if (!trimmed) {
      setError('Please enter your email address.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/auth/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmed }),
      });

      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; error?: string }
        | null;

      if (!response.ok || !data?.ok) {
        setError(data?.error ?? 'Unable to sign in with email. Please try again.');
        setIsSubmitting(false);
        return;
      }

      router.push('/');
      router.refresh();
    } catch {
      setError('Network error while signing in. Please try again.');
      setIsSubmitting(false);
    }
  }

  return (
    <div className="rounded-card border border-border bg-surface p-6 shadow-card sm:p-8">
      <div className="space-y-2.5">
        <p className="inline-flex items-center rounded-button border border-border bg-bg-subtle px-3 py-1 text-xs font-medium tracking-[var(--tracking-label)] text-text-subtle">
          Account access
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-text sm:text-[28px]">
          Sign in to Orbit
        </h1>
        <p className="text-sm text-text-muted">
          Continue with Google or sign in instantly with your email—no password or email
          verification required.
        </p>
      </div>

      {error ? (
        <div
          role="alert"
          className="mt-5 rounded-component border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900"
        >
          {error}
        </div>
      ) : null}

      <div className="mt-6 space-y-5">
        <a
          href="/api/auth/google"
          className="inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-button border border-border-strong bg-button-secondary px-5 text-sm font-medium text-text transition-colors duration-150 hover:bg-button-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        >
          <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#EA4335"
              d="M12 10.2v3.9h5.5c-.24 1.25-.96 2.31-2.04 3.02l3.3 2.56c1.92-1.77 3.03-4.38 3.03-7.48 0-.72-.06-1.41-.19-2.08H12z"
            />
            <path
              fill="#34A853"
              d="M12 22c2.7 0 4.96-.9 6.62-2.42l-3.3-2.56c-.91.61-2.07.98-3.32.98-2.55 0-4.71-1.72-5.48-4.04H3.11v2.64C4.76 19.88 8.12 22 12 22z"
            />
            <path
              fill="#4A90E2"
              d="M6.52 13.96A5.99 5.99 0 0 1 6.2 12c0-.68.12-1.34.32-1.96V7.4H3.11A9.97 9.97 0 0 0 2 12c0 1.61.39 3.13 1.11 4.6l3.41-2.64z"
            />
            <path
              fill="#FBBC05"
              d="M12 6c1.47 0 2.79.51 3.83 1.5l2.87-2.87C16.95 2.99 14.7 2 12 2 8.12 2 4.76 4.12 3.11 7.4l3.41 2.64C7.29 7.72 9.45 6 12 6z"
            />
          </svg>
          <span>Continue with Google</span>
        </a>

        <div className="relative flex items-center py-1">
          <div className="flex-1 border-t border-border" />
          <span className="px-3 text-xs uppercase tracking-wider text-text-subtle">
            or email
          </span>
          <div className="flex-1 border-t border-border" />
        </div>

        <form onSubmit={handleEmailSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <label htmlFor="sign-in-email" className="block text-sm font-medium text-text">
              Email address
            </label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-subtle"
                aria-hidden="true"
              />
              <input
                id="sign-in-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                disabled={isSubmitting}
                className="h-11 w-full rounded-input border border-border-strong bg-bg-subtle pl-10 pr-3.5 text-sm text-text placeholder:text-text-subtle transition-colors duration-150 focus:border-text focus:outline-none focus:ring-2 focus:ring-focus-ring/20 disabled:opacity-60"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-button bg-button-primary px-5 text-sm font-medium text-button-primary-text transition-colors duration-150 hover:bg-button-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Signing in...</span>
              </>
            ) : (
              <>
                <span>Continue with Email</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </button>
        </form>
      </div>

      <p className="mt-6 text-center text-xs text-text-subtle">
        <Link
          href="/"
          className="inline-flex min-h-[36px] items-center rounded-sm text-text-muted underline-offset-4 hover:text-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
        >
          Back to Orbit home
        </Link>
      </p>
    </div>
  );
}
