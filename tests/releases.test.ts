import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { SiteFooter } from '../components/layout/SiteFooter.tsx';
import { DownloadSection } from '../components/sections/DownloadSection.tsx';
import { HeroDownloadCta } from '../components/sections/HeroDownloadCta.tsx';
import { HomeArchitectureDiagram } from '../components/sections/HomeArchitectureDiagram.tsx';
import {
  FAQ_ITEMS,
  FOOTER_NAVIGATION,
  FOOTER_RESOURCES,
} from '../data/site-content.ts';
import {
  DEFAULT_SERVER_PLATFORM_INFO,
  detectClientPlatform,
} from '../lib/platform-detection.ts';
import {
  GITHUB_RELEASES_PAGE_URL,
  RELEASE_CACHE_REVALIDATE_SECONDS,
  extractAssetSha256,
  extractVersionFromTag,
  fetchLatestRelease,
  isTrustedReleaseAssetUrl,
  mapGitHubReleasePayload,
  parseSha256Sums,
  resetReleaseCacheForTests,
} from '../lib/releases.ts';

function buildVerifiedV1ReleasePayload(overrides = {}) {
  return {
    name: 'Orbit v1.0.0',
    tag_name: 'v1.0.0',
    html_url: 'https://github.com/najmulnahid987/local-bots/releases/tag/v1.0.0',
    body: '# Orbit v1.0.0',
    draft: false,
    prerelease: false,
    published_at: '2026-12-29T18:00:00Z',
    assets: [
      {
        name: 'Orbit-1.0.0-win-x64-setup.exe',
        size: 170657449,
        digest: 'sha256:e4e940350f10fea3cae6f50fb0f33433573889b97f4850817272f34f3966af7f',
        browser_download_url:
          'https://github.com/najmulnahid987/local-bots/releases/download/v1.0.0/Orbit-1.0.0-win-x64-setup.exe',
      },
      {
        name: 'build-manifest-win32-x64.json',
        size: 2730,
        browser_download_url:
          'https://github.com/najmulnahid987/local-bots/releases/download/v1.0.0/build-manifest-win32-x64.json',
      },
      {
        name: 'Orbit-1.0.0-linux-amd64.deb',
        size: 124953124,
        digest: 'sha256:b98410b70ae0452904343bc380c0332d39077d8c6ee706695b27042854d555da',
        browser_download_url:
          'https://github.com/najmulnahid987/local-bots/releases/download/v1.0.0/Orbit-1.0.0-linux-amd64.deb',
      },
      {
        name: 'build-manifest-linux-x64.json',
        size: 2004,
        browser_download_url:
          'https://github.com/najmulnahid987/local-bots/releases/download/v1.0.0/build-manifest-linux-x64.json',
      },
      {
        name: 'Orbit-1.0.0-mac-arm64.dmg',
        size: 166632520,
        digest: 'sha256:af495b001251bbf6e5b9209ba57cfcd0191097b26b521d3c506a550903474dde',
        browser_download_url:
          'https://github.com/najmulnahid987/local-bots/releases/download/v1.0.0/Orbit-1.0.0-mac-arm64.dmg',
      },
      {
        name: 'build-manifest-darwin-arm64.json',
        size: 5915,
        browser_download_url:
          'https://github.com/najmulnahid987/local-bots/releases/download/v1.0.0/build-manifest-darwin-arm64.json',
      },
      {
        name: 'SHA256SUMS.txt',
        size: 573,
        browser_download_url:
          'https://github.com/najmulnahid987/local-bots/releases/download/v1.0.0/SHA256SUMS.txt',
      },
    ],
    ...overrides,
  };
}

test('1-4. platform download buttons use direct installer URLs and never redirect primary downloads to GitHub webpage', () => {
  const manifest = mapGitHubReleasePayload(buildVerifiedV1ReleasePayload());
  const html = renderToStaticMarkup(
    React.createElement(DownloadSection, { release: manifest })
  );

  // 1. Windows direct installer URL
  assert.match(
    html,
    /<a[^>]*href="https:\/\/github\.com\/najmulnahid987\/local-bots\/releases\/download\/v1\.0\.0\/Orbit-1\.0\.0-win-x64-setup\.exe"[^>]*download="Orbit-1\.0\.0-win-x64-setup\.exe"[^>]*>.*?Download for Windows \(\.exe\)/
  );

  // 2. Linux direct installer URL
  assert.match(
    html,
    /<a[^>]*href="https:\/\/github\.com\/najmulnahid987\/local-bots\/releases\/download\/v1\.0\.0\/Orbit-1\.0\.0-linux-amd64\.deb"[^>]*download="Orbit-1\.0\.0-linux-amd64\.deb"[^>]*>.*?Download for Linux \(\.deb\)/
  );

  // 3. macOS direct installer URL
  assert.match(
    html,
    /<a[^>]*href="https:\/\/github\.com\/najmulnahid987\/local-bots\/releases\/download\/v1\.0\.0\/Orbit-1\.0\.0-mac-arm64\.dmg"[^>]*download="Orbit-1\.0\.0-mac-arm64\.dmg"[^>]*>.*?Download for macOS \(\.dmg\)/
  );

  // 4. Primary Hero CTA must point directly to installer asset, never GitHub releases page
  const heroHtml = renderToStaticMarkup(
    React.createElement(HeroDownloadCta, { release: manifest })
  );
  assert.match(
    heroHtml,
    /href="https:\/\/github\.com\/najmulnahid987\/local-bots\/releases\/download\/v1\.0\.0\/Orbit-1\.0\.0-win-x64-setup\.exe"/
  );
  assert.doesNotMatch(
    heroHtml,
    /href="https:\/\/github\.com\/najmulnahid987\/local-bots\/releases\/tag\//
  );

  // And primary platform card buttons in DownloadSection do not target the releases HTML page
  assert.doesNotMatch(
    html,
    /href="https:\/\/github\.com\/najmulnahid987\/local-bots\/releases"[^>]*>Download for (Windows|Linux|macOS)/
  );
});

test('5. missing Windows/Linux/macOS assets are handled accurately without broken links', () => {
  // Missing optional macOS keeps Windows and Linux active
  const noMacPayload = buildVerifiedV1ReleasePayload({
    assets: buildVerifiedV1ReleasePayload().assets.filter(
      (a) => !a.name.includes('mac') && !a.name.includes('darwin')
    ),
  });
  const noMac = mapGitHubReleasePayload(noMacPayload);
  assert.equal(noMac.status, 'available');
  assert.ok(noMac.assets['windows-x64']);
  assert.ok(noMac.assets['linux-x64']);
  assert.equal(noMac.assets['macos-arm64'], null);

  const noMacHtml = renderToStaticMarkup(
    React.createElement(DownloadSection, { release: noMac })
  );
  assert.match(noMacHtml, /Download for Windows \(\.exe\)/);
  assert.match(noMacHtml, /Download for Linux \(\.deb\)/);
  assert.match(noMacHtml, /Not included in this release/);
  assert.doesNotMatch(noMacHtml, /Download for macOS \(\.dmg\)/);

  // Missing Linux only keeps Windows downloadable and disables Linux
  const noLinux = mapGitHubReleasePayload(
    buildVerifiedV1ReleasePayload({
      assets: buildVerifiedV1ReleasePayload().assets.filter(
        (a) => !a.name.includes('linux')
      ),
    })
  );
  assert.equal(noLinux.assets['linux-x64'], null);
  const noLinuxHtml = renderToStaticMarkup(
    React.createElement(DownloadSection, { release: noLinux })
  );
  assert.doesNotMatch(noLinuxHtml, /Download for Linux \(\.deb\)/);

  // Missing both mandatory platforms fails payload validation
  const macOnly = mapGitHubReleasePayload(
    buildVerifiedV1ReleasePayload({
      assets: buildVerifiedV1ReleasePayload().assets.filter(
        (a) => a.name.includes('mac') || a.name.includes('darwin') || a.name === 'SHA256SUMS.txt'
      ),
    })
  );
  assert.equal(macOnly.status, 'error');
  assert.equal(macOnly.errorCode, 'invalid_payload');
});

test('6. draft and prerelease payloads remain pending for public visitors and never expose draft URLs', () => {
  const draftManifest = mapGitHubReleasePayload(
    buildVerifiedV1ReleasePayload({
      draft: true,
      html_url: 'https://github.com/najmulnahid987/local-bots/releases/tag/untagged-07b9b0e599602f36dc32',
    })
  );
  assert.equal(draftManifest.status, 'pending');
  assert.equal(draftManifest.isPublished, false);
  assert.equal(draftManifest.version, null);

  const pendingHtml = renderToStaticMarkup(
    React.createElement(DownloadSection, { release: draftManifest })
  );
  assert.match(pendingHtml, /Get Orbit for your desktop\./);
  assert.match(pendingHtml, /Orbit&#x27;s first public release is being prepared\./);
  assert.match(pendingHtml, /Coming soon — Release not yet published/);
  assert.doesNotMatch(pendingHtml, /untagged-/);
  assert.doesNotMatch(pendingHtml, /Orbit-1\.0\.0-win-x64-setup\.exe/);

  const prerelease = mapGitHubReleasePayload(
    buildVerifiedV1ReleasePayload({ prerelease: true })
  );
  assert.equal(prerelease.status, 'pending');
});

test('7. published release activates platform cards, version, sizes, and copyable checksums', () => {
  assert.equal(extractVersionFromTag('v1.0.0'), '1.0.0');
  assert.equal(extractVersionFromTag('latest'), null);

  const manifest = mapGitHubReleasePayload(buildVerifiedV1ReleasePayload());
  const html = renderToStaticMarkup(
    React.createElement(DownloadSection, { release: manifest })
  );

  assert.match(html, /STABLE/);
  assert.match(html, /SUPPORTED/);
  assert.match(html, /EXPERIMENTAL/);
  assert.match(html, /v1\.0\.0/);
  assert.match(html, /162\.8 MB/);
  assert.match(html, /119\.2 MB/);
  assert.match(html, /158\.9 MB/);
  assert.match(html, /e4e940350f10fea3cae6f50fb0f33433573889b97f4850817272f34f3966af7f/);
  assert.match(html, /Copy SHA-256 checksum for Orbit-1\.0\.0-win-x64-setup\.exe/);
  assert.match(html, /SmartScreen/);
  assert.match(html, /Gatekeeper/);
  assert.match(html, /Ubuntu 24\.04 LTS x64/);
});

test('8. API rate limiting serves cached release data when available instead of failing', async () => {
  resetReleaseCacheForTests();
  const payload = buildVerifiedV1ReleasePayload();
  let calls = 0;

  const seedFetch: typeof fetch = async () => {
    calls += 1;
    return new Response(JSON.stringify(payload), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  };

  // Seed cache at t = 1_000_000
  const first = await fetchLatestRelease({
    fetchImpl: seedFetch,
    useCache: true,
    nowMs: 1_000_000,
    revalidateSeconds: RELEASE_CACHE_REVALIDATE_SECONDS,
  });
  assert.equal(first.status, 'available');
  assert.equal(calls, 1);

  // Within 3600s cache TTL: must reuse cache without calling GitHub API again
  const warmHit = await fetchLatestRelease({
    fetchImpl: async () => {
      throw new Error('Should not hit network inside revalidate window');
    },
    useCache: true,
    nowMs: 1_000_000 + 600_000,
    revalidateSeconds: RELEASE_CACHE_REVALIDATE_SECONDS,
  });
  assert.equal(warmHit.status, 'available');
  assert.equal(warmHit.isFromCache, true);
  assert.equal(warmHit.assets['windows-x64']?.fileName, 'Orbit-1.0.0-win-x64-setup.exe');

  // After 3600s TTL when GitHub returns 403 rate limit: preserve last-known-good cached data!
  const staleFallback = await fetchLatestRelease({
    fetchImpl: async () =>
      new Response('API rate limit exceeded', {
        status: 403,
        headers: {
          'x-ratelimit-remaining': '0',
          'x-ratelimit-reset': '1767050000',
        },
      }),
    useCache: true,
    nowMs: 1_000_000 + RELEASE_CACHE_REVALIDATE_SECONDS * 1000 + 1000,
    revalidateSeconds: RELEASE_CACHE_REVALIDATE_SECONDS,
  });

  assert.equal(staleFallback.status, 'available');
  assert.equal(staleFallback.isFromCache, true);
  assert.equal(staleFallback.assets['windows-x64']?.fileName, 'Orbit-1.0.0-win-x64-setup.exe');
  resetReleaseCacheForTests();
});

test('9. API rate limiting produces a graceful fallback when no cache exists', async () => {
  resetReleaseCacheForTests();

  const rateLimited = await fetchLatestRelease({
    useCache: true,
    nowMs: 2_000_000,
    fetchImpl: async () =>
      new Response('API rate limit exceeded', {
        status: 403,
        headers: {
          'x-ratelimit-remaining': '0',
          'x-ratelimit-reset': '1767050000',
        },
      }),
  });

  assert.equal(rateLimited.status, 'error');
  assert.equal(rateLimited.errorCode, 'rate_limited');
  assert.ok(rateLimited.rateLimitResetAt);

  const errorHtml = renderToStaticMarkup(
    React.createElement(DownloadSection, { release: rateLimited })
  );
  assert.match(errorHtml, /Download service temporarily unavailable/);
  assert.match(errorHtml, /Open GitHub Releases/);
  resetReleaseCacheForTests();
});

test('10. server-side GITHUB_RELEASES_TOKEN is never exposed in client data or NEXT_PUBLIC_ variables', async () => {
  resetReleaseCacheForTests();
  const seenAuthByUrl = new Map<string, string | null>();
  const secretToken = 'ghp_secret_unit_test_token_only';

  const payload = buildVerifiedV1ReleasePayload({
    assets: buildVerifiedV1ReleasePayload().assets.map((asset) => ({
      ...asset,
      digest: undefined,
    })),
  });

  const manifest = await fetchLatestRelease({
    token: secretToken,
    fetchImpl: async (url, init) => {
      const urlStr = String(url);
      const auth =
        init?.headers && typeof init.headers === 'object' && !Array.isArray(init.headers)
          ? ((init.headers as Record<string, string>).Authorization ?? null)
          : null;
      seenAuthByUrl.set(urlStr, auth);

      if (urlStr.endsWith('/releases/latest')) {
        return new Response(JSON.stringify(payload), { status: 200 });
      }
      return new Response(
        'e4e940350f10fea3cae6f50fb0f33433573889b97f4850817272f34f3966af7f  Orbit-1.0.0-win-x64-setup.exe',
        { status: 200 }
      );
    },
  });

  // Sent to api.github.com ONLY, never forwarded to asset download host, never in manifest
  assert.equal(
    seenAuthByUrl.get('https://api.github.com/repos/najmulnahid987/local-bots/releases/latest'),
    `Bearer ${secretToken}`
  );
  assert.equal(
    seenAuthByUrl.get(
      'https://github.com/najmulnahid987/local-bots/releases/download/v1.0.0/SHA256SUMS.txt'
    ),
    null
  );
  assert.equal(JSON.stringify(manifest).includes(secretToken), false);

  // Also ensure no source file uses NEXT_PUBLIC_GITHUB
  const releasesSource = fs.readFileSync(
    path.resolve(process.cwd(), 'lib', 'releases.ts'),
    'utf8'
  );
  assert.equal(releasesSource.includes('NEXT_PUBLIC_'), false);
});

test('11. invalid external download URLs are rejected and SHA256SUMS.txt parsing handles edge cases', () => {
  assert.equal(
    isTrustedReleaseAssetUrl(
      'https://github.com/najmulnahid987/local-bots/releases/download/v1.0.0/Orbit-1.0.0-win-x64-setup.exe'
    ),
    true
  );
  assert.equal(isTrustedReleaseAssetUrl('http://github.com/najmulnahid987/local-bots/releases/download/v1.0.0/a.exe'), false);
  assert.equal(isTrustedReleaseAssetUrl('https://evil.example.com/Orbit-1.0.0-win-x64-setup.exe'), false);

  const untrusted = mapGitHubReleasePayload(
    buildVerifiedV1ReleasePayload({
      html_url: 'https://evil.example.com/releases/tag/v1.0.0',
      assets: buildVerifiedV1ReleasePayload().assets.map((asset) =>
        asset.name === 'Orbit-1.0.0-win-x64-setup.exe'
          ? { ...asset, browser_download_url: 'https://evil.example.com/trojan.exe' }
          : asset
      ),
    })
  );
  assert.equal(untrusted.assets['windows-x64'], null);
  assert.equal(untrusted.releaseNotesUrl, GITHUB_RELEASES_PAGE_URL);

  const sums = parseSha256Sums(
    'e4e940350f10fea3cae6f50fb0f33433573889b97f4850817272f34f3966af7f  Orbit-1.0.0-win-x64-setup.exe\nbad  x.exe'
  );
  assert.equal(sums.size, 1);
  assert.equal(
    extractAssetSha256('sha256:E4E940350F10FEA3CAE6F50FB0F33433573889B97F4850817272F34F3966AF7F'),
    'e4e940350f10fea3cae6f50fb0f33433573889b97f4850817272f34f3966af7f'
  );
});

test('12 & 13. client platform detection is SSR-safe and mobile visitors receive desktop explanation instead of fake installers', () => {
  assert.deepEqual(detectClientPlatform(undefined, undefined), DEFAULT_SERVER_PLATFORM_INFO);
  assert.equal(
    detectClientPlatform('Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 'Windows')
      .recommendedPlatformId,
    'windows-x64'
  );
  assert.equal(
    detectClientPlatform('Mozilla/5.0 (X11; Ubuntu; Linux x86_64)', 'Linux')
      .recommendedPlatformId,
    'linux-x64'
  );
  assert.equal(
    detectClientPlatform('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 'macOS')
      .recommendedPlatformId,
    'macos-arm64'
  );

  const mobile = detectClientPlatform(
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15',
    'iOS'
  );
  assert.equal(mobile.isMobile, true);

  const manifest = mapGitHubReleasePayload(buildVerifiedV1ReleasePayload());
  const mobileHeroHtml = renderToStaticMarkup(
    React.createElement(HeroDownloadCta, {
      release: manifest,
      clientInfoOverride: mobile,
    })
  );
  assert.match(mobileHeroHtml, /Orbit is a desktop application\./);
  assert.match(mobileHeroHtml, /Choose desktop installer/);
  assert.doesNotMatch(mobileHeroHtml, /\.apk|\.ipa/);

  const linuxHeroHtml = renderToStaticMarkup(
    React.createElement(HeroDownloadCta, {
      release: manifest,
      clientInfoOverride: {
        isMobile: false,
        recommendedPlatformId: 'linux-x64',
        isDetected: true,
      },
    })
  );
  assert.match(linuxHeroHtml, /Download for Linux \(\.deb\)/);
  assert.match(linuxHeroHtml, /Choose another platform/);
});

test('14. download actions have accessible labels and footer/architecture links remain intact', () => {
  const manifest = mapGitHubReleasePayload(buildVerifiedV1ReleasePayload());
  const heroHtml = renderToStaticMarkup(
    React.createElement(HeroDownloadCta, { release: manifest })
  );
  assert.match(heroHtml, /aria-label="Download for Windows \(\.exe\) v1\.0\.0"/);

  const sectionHtml = renderToStaticMarkup(
    React.createElement(DownloadSection, { release: manifest })
  );
  assert.match(
    sectionHtml,
    /aria-label="Download for Windows \(\.exe\) \(Orbit-1\.0\.0-win-x64-setup\.exe\)"/
  );
  assert.match(
    sectionHtml,
    /aria-label="Copy SHA-256 checksum for Orbit-1\.0\.0-win-x64-setup\.exe"/
  );

  const footerHtml = renderToStaticMarkup(React.createElement(SiteFooter));
  for (const nav of FOOTER_NAVIGATION) {
    assert.match(footerHtml, new RegExp(`href="/${nav.href}"`));
  }
  for (const resource of FOOTER_RESOURCES) {
    assert.ok(resource.href && resource.href.startsWith('https://'));
    assert.ok(footerHtml.includes(resource.href));
  }

  const diagramHtml = renderToStaticMarkup(React.createElement(HomeArchitectureDiagram));
  assert.match(diagramHtml, /SQLite \+ FTS5 \+ Files/);
  assert.ok(FAQ_ITEMS.length >= 7);
});

test('15. HTTP 404 returns pending state cleanly and live API never exposes unpublished draft', async () => {
  resetReleaseCacheForTests();
  const pendingResult = await fetchLatestRelease({
    useCache: false,
    fetchImpl: async () => new Response('{"message":"Not Found"}', { status: 404 }),
  });
  assert.equal(pendingResult.status, 'pending');
  assert.equal(pendingResult.isPublished, false);

  const live = await fetchLatestRelease({ useCache: false });
  if (live.status === 'pending' || live.status === 'error') {
    assert.equal(live.isPublished, false);
    assert.equal(live.assets['windows-x64'], null);
  } else {
    assert.equal(live.status, 'available');
    assert.equal(live.isPublished, true);
  }
});
