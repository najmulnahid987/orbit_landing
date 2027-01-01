import { getCurrentUser } from '@/lib/auth/session';
import { getLatestRelease } from '@/lib/releases';
import { Navbar } from '@/components/layout/Navbar';

export async function SiteHeader() {
  const [user, release] = await Promise.all([getCurrentUser(), getLatestRelease()]);

  return <Navbar user={user} release={release} />;
}
