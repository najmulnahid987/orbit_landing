import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth/session';
import { SignInForm } from '@/components/auth/SignInForm';

export const metadata: Metadata = {
  title: 'Sign in — Orbit',
  description: 'Sign in to Orbit with Google or instant email access.',
};

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  google_init_failed: 'Could not start Google sign-in. Please try again.',
  google_denied: 'Google sign-in was cancelled or denied.',
  missing_verifier: 'Google sign-in callback was missing a verification token.',
  google_verify_failed: 'Could not verify your Google session with Neon Auth.',
  google_profile_missing: 'Google account did not return an email address.',
  google_callback_error: 'An unexpected error occurred during Google sign-in.',
};

interface SignInPageProps {
  searchParams: Promise<{ error?: string }>;
}

export default async function SignInPage({ searchParams }: SignInPageProps) {
  const user = await getCurrentUser();
  if (user) {
    redirect('/');
  }

  const params = await searchParams;
  const initialError = params.error
    ? (OAUTH_ERROR_MESSAGES[params.error] ?? 'Unable to complete sign-in. Please try again.')
    : null;

  return (
    <section className="section-spacing">
      <div className="site-container">
        <div className="mx-auto max-w-md">
          <SignInForm initialError={initialError} />
        </div>
      </div>
    </section>
  );
}
