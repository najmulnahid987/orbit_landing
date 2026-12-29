import assert from 'node:assert/strict';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { SiteFooter } from '../components/layout/SiteFooter.tsx';
import { DownloadSection } from '../components/sections/DownloadSection.tsx';
import { HomeArchitectureDiagram } from '../components/sections/HomeArchitectureDiagram.tsx';
import {
  FAQ_ITEMS,
  FOOTER_NAVIGATION,
  FOOTER_RESOURCES,
} from '../data/site-content.ts';
import {
  GITHUB_RELEASES_PAGE_URL,
  extractAssetSha256,
  extractVersionFromTag,
  fetchLatestRelease,
  isTrustedReleaseAssetUrl,
  mapGitHubReleasePayload,
  parseSha256Sums,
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

test('1 & 2. maps a valid GitHub release JSON and extracts version from tag_name', () => {
  assert.equal(extractVersionFromTag('v1.0.0'), '1.0.0');
  assert.equal(extractVersionFromTag('1.2.3-rc.1'), '1.2.3-rc.1');
  assert.equal(extractVersionFromTag('latest'), null);

  const mapped = mapGitHubReleasePayload(buildVerifiedV1ReleasePayload());
  assert.equal(mapped.status, 'available');
  assert.equal(mapped.isPublished, true);
  assert.equal(mapped.releaseName, 'Orbit v1.0.0');
  assert.equal(mapped.tagName, 'v1.0.0');
  assert.equal(mapped.version, '1.0.0');
  assert.equal(mapped.publishedAt, '2026-12-29T18:00:00Z');
  assert.equal(
    mapped.releaseNotesUrl,
    'https://github.com/najmulnahid987/local-bots/releases/tag/v1.0.0'
  );
  assert.equal(
    mapped.checksumsUrl,
    'https://github.com/najmulnahid987/local-bots/releases/download/v1.0.0/SHA256SUMS.txt'
  );
});

test('3, 4 & 5. maps Windows, Linux, and optional experimental macOS assets accurately', () => {
  const mapped = mapGitHubReleasePayload(buildVerifiedV1ReleasePayload());

  const win = mapped.assets['windows-x64'];
  assert.ok(win);
  assert.equal(win.fileName, 'Orbit-1.0.0-win-x64-setup.exe');
  assert.equal(win.fileSizeBytes, 170657449);
  assert.equal(
    win.sha256,
    'e4e940350f10fea3cae6f50fb0f33433573889b97f4850817272f34f3966af7f'
  );
  assert.equal(win.experimental, false);

  const linux = mapped.assets['linux-x64'];
  assert.ok(linux);
  assert.equal(linux.fileName, 'Orbit-1.0.0-linux-amd64.deb');
  assert.equal(linux.fileSizeBytes, 124953124);
  assert.equal(
    linux.sha256,
    'b98410b70ae0452904343bc380c0332d39077d8c6ee706695b27042854d555da'
  );
  assert.equal(linux.experimental, false);

  const mac = mapped.assets['macos-arm64'];
  assert.ok(mac);
  assert.equal(mac.fileName, 'Orbit-1.0.0-mac-arm64.dmg');
  assert.equal(mac.fileSizeBytes, 166632520);
  assert.equal(
    mac.sha256,
    'af495b001251bbf6e5b9209ba57cfcd0191097b26b521d3c506a550903474dde'
  );
  assert.equal(mac.experimental, true);
});

test('6. handles missing optional macOS asset while keeping Windows and Linux available', () => {
  const payload = buildVerifiedV1ReleasePayload({
    assets: buildVerifiedV1ReleasePayload().assets.filter(
      (a) => !a.name.includes('mac') && !a.name.includes('darwin')
    ),
  });
  const mapped = mapGitHubReleasePayload(payload);
  assert.equal(mapped.status, 'available');
  assert.ok(mapped.assets['windows-x64']);
  assert.ok(mapped.assets['linux-x64']);
  assert.equal(mapped.assets['macos-arm64'], null);
});

test('7. handles missing mandatory platform asset safely', () => {
  // Missing Linux only: Linux must not be exposed as downloadable
  const winOnlyPayload = buildVerifiedV1ReleasePayload({
    assets: buildVerifiedV1ReleasePayload().assets.filter(
      (a) => !a.name.includes('linux')
    ),
  });
  const winOnly = mapGitHubReleasePayload(winOnlyPayload);
  assert.equal(winOnly.status, 'available');
  assert.ok(winOnly.assets['windows-x64']);
  assert.equal(winOnly.assets['linux-x64'], null);

  // Missing both Windows and Linux: release payload must error rather than expose only macOS
  const macOnlyPayload = buildVerifiedV1ReleasePayload({
    assets: buildVerifiedV1ReleasePayload().assets.filter(
      (a) => a.name.includes('mac') || a.name.includes('darwin') || a.name === 'SHA256SUMS.txt'
    ),
  });
  const macOnly = mapGitHubReleasePayload(macOnlyPayload);
  assert.equal(macOnly.status, 'error');
  assert.equal(macOnly.errorCode, 'invalid_payload');
  assert.equal(macOnly.assets['macos-arm64'], null);
});

test('8. parses SHA256SUMS.txt and resolves fallback checksums server-side', async () => {
  const shaText = [
    'e4e940350f10fea3cae6f50fb0f33433573889b97f4850817272f34f3966af7f  Orbit-1.0.0-win-x64-setup.exe',
    'b98410b70ae0452904343bc380c0332d39077d8c6ee706695b27042854d555da *./Orbit-1.0.0-linux-amd64.deb',
    'not-a-valid-hash  broken.txt',
  ].join('\n');

  const parsed = parseSha256Sums(shaText);
  assert.equal(
    parsed.get('Orbit-1.0.0-win-x64-setup.exe'),
    'e4e940350f10fea3cae6f50fb0f33433573889b97f4850817272f34f3966af7f'
  );
  assert.equal(
    parsed.get('Orbit-1.0.0-linux-amd64.deb'),
    'b98410b70ae0452904343bc380c0332d39077d8c6ee706695b27042854d555da'
  );
  assert.equal(parsed.has('broken.txt'), false);
  assert.equal(
    extractAssetSha256('sha256:ABCDEF0123456789ABCDEF0123456789ABCDEF0123456789ABCDEF0123456789'),
    'abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789'
  );

  // Strip GitHub digest metadata so fetchLatestRelease exercises SHA256SUMS.txt fetch
  const payloadNoDigest = buildVerifiedV1ReleasePayload({
    assets: buildVerifiedV1ReleasePayload().assets.map((asset) => ({
      ...asset,
      digest: undefined,
    })),
  });

  const mockFetch: typeof fetch = async (url) => {
    if (String(url).endsWith('/releases/latest')) {
      return new Response(JSON.stringify(payloadNoDigest), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    }
    if (String(url).endsWith('/SHA256SUMS.txt')) {
      return new Response(shaText, { status: 200 });
    }
    return new Response('Not Found', { status: 404 });
  };

  const resolved = await fetchLatestRelease({ fetchImpl: mockFetch });
  assert.equal(resolved.status, 'available');
  assert.equal(
    resolved.assets['windows-x64']?.sha256,
    'e4e940350f10fea3cae6f50fb0f33433573889b97f4850817272f34f3966af7f'
  );
  assert.equal(
    resolved.assets['linux-x64']?.sha256,
    'b98410b70ae0452904343bc380c0332d39077d8c6ee706695b27042854d555da'
  );
  // macOS was omitted from shaText, so it stays null (UI renders Checksum unavailable)
  assert.equal(resolved.assets['macos-arm64']?.sha256, null);
});

test('9. handles GitHub API 404 as pending', async () => {
  const result = await fetchLatestRelease({
    fetchImpl: async () => new Response('{"message":"Not Found"}', { status: 404 }),
  });
  assert.equal(result.status, 'pending');
  assert.equal(result.isPublished, false);
  assert.equal(result.version, null);
  assert.equal(result.assets['windows-x64'], null);
  assert.equal(result.assets['linux-x64'], null);
  assert.equal(result.assets['macos-arm64'], null);
});

test('10. handles GitHub API rate limiting cleanly', async () => {
  const rate429 = await fetchLatestRelease({
    fetchImpl: async () => new Response('Rate limited', { status: 429 }),
  });
  assert.equal(rate429.status, 'error');
  assert.equal(rate429.errorCode, 'rate_limited');

  const rate403 = await fetchLatestRelease({
    fetchImpl: async () =>
      new Response('API rate limit exceeded', {
        status: 403,
        headers: { 'x-ratelimit-remaining': '0' },
      }),
  });
  assert.equal(rate403.status, 'error');
  assert.equal(rate403.errorCode, 'rate_limited');
});

test('11 & 12. handles server failures, network errors, and malformed payloads', async () => {
  const server500 = await fetchLatestRelease({
    fetchImpl: async () => new Response('Server error', { status: 500 }),
  });
  assert.equal(server500.status, 'error');
  assert.equal(server500.errorCode, 'http_error');

  const networkErr = await fetchLatestRelease({
    fetchImpl: async () => {
      throw new Error('ECONNRESET');
    },
  });
  assert.equal(networkErr.status, 'error');
  assert.equal(networkErr.errorCode, 'network_error');

  const badJson = await fetchLatestRelease({
    fetchImpl: async () => new Response('not-json', { status: 200 }),
  });
  assert.equal(badJson.status, 'error');
  assert.equal(badJson.errorCode, 'invalid_payload');

  const missingTag = mapGitHubReleasePayload({ assets: [] });
  assert.equal(missingTag.status, 'error');
  assert.equal(missingTag.errorCode, 'invalid_payload');
});

test('13. rejects invalid or untrusted download URLs', () => {
  assert.equal(
    isTrustedReleaseAssetUrl(
      'https://github.com/najmulnahid987/local-bots/releases/download/v1.0.0/Orbit-1.0.0-win-x64-setup.exe'
    ),
    true
  );
  assert.equal(
    isTrustedReleaseAssetUrl(
      'http://github.com/najmulnahid987/local-bots/releases/download/v1.0.0/Orbit-1.0.0-win-x64-setup.exe'
    ),
    false
  );
  assert.equal(
    isTrustedReleaseAssetUrl(
      'https://evil.example.com/najmulnahid987/local-bots/releases/download/v1.0.0/Orbit-1.0.0-win-x64-setup.exe'
    ),
    false
  );
  assert.equal(
    isTrustedReleaseAssetUrl('https://github.com/other/repo/releases/download/v1.0.0/a.exe'),
    false
  );

  const untrustedPayload = buildVerifiedV1ReleasePayload({
    html_url: 'https://evil.example.com/phish',
    assets: buildVerifiedV1ReleasePayload().assets.map((asset) =>
      asset.name === 'Orbit-1.0.0-win-x64-setup.exe'
        ? { ...asset, browser_download_url: 'https://evil.example.com/malware.exe' }
        : asset
    ),
  });
  const mapped = mapGitHubReleasePayload(untrustedPayload);
  assert.equal(mapped.assets['windows-x64'], null);
  assert.ok(mapped.assets['linux-x64']);
  assert.equal(mapped.releaseNotesUrl, GITHUB_RELEASES_PAGE_URL);
});

test('14. never exposes draft or prerelease data as stable download data', () => {
  const draftManifest = mapGitHubReleasePayload(
    buildVerifiedV1ReleasePayload({ draft: true })
  );
  assert.equal(draftManifest.status, 'pending');
  assert.equal(draftManifest.isPublished, false);
  assert.equal(draftManifest.version, null);
  assert.equal(draftManifest.releaseNotesUrl, null);
  assert.equal(draftManifest.assets['windows-x64'], null);
  assert.equal(draftManifest.assets['linux-x64'], null);
  assert.equal(draftManifest.assets['macos-arm64'], null);

  const prereleaseManifest = mapGitHubReleasePayload(
    buildVerifiedV1ReleasePayload({ prerelease: true })
  );
  assert.equal(prereleaseManifest.status, 'pending');
  assert.equal(prereleaseManifest.isPublished, false);
  assert.equal(prereleaseManifest.assets['windows-x64'], null);
});

test('15. renders DownloadSection accurately across pending, available, and error states', () => {
  const pendingHtml = renderToStaticMarkup(
    React.createElement(DownloadSection, {
      release: mapGitHubReleasePayload(buildVerifiedV1ReleasePayload({ draft: true })),
    })
  );
  assert.match(pendingHtml, /First public release is being prepared/);
  assert.doesNotMatch(pendingHtml, /Orbit-1\.0\.0-win-x64-setup\.exe/);
  assert.doesNotMatch(pendingHtml, /untagged-/);

  const availableManifest = mapGitHubReleasePayload(buildVerifiedV1ReleasePayload());
  if (availableManifest.assets['macos-arm64']) {
    availableManifest.assets['macos-arm64'].sha256 = null;
  }
  const availableHtml = renderToStaticMarkup(
    React.createElement(DownloadSection, { release: availableManifest })
  );
  assert.match(availableHtml, /Orbit-1\.0\.0-win-x64-setup\.exe/);
  assert.match(availableHtml, /Orbit-1\.0\.0-linux-amd64\.deb/);
  assert.match(availableHtml, /Orbit-1\.0\.0-mac-arm64\.dmg/);
  assert.match(availableHtml, /Experimental/);
  assert.match(availableHtml, /Gatekeeper/);
  assert.match(availableHtml, /SmartScreen/);
  assert.match(availableHtml, /Checksum unavailable/);

  const errorHtml = renderToStaticMarkup(
    React.createElement(DownloadSection, {
      release: {
        status: 'error',
        releaseName: null,
        tagName: null,
        version: null,
        publishedAt: null,
        releaseNotesUrl: null,
        releaseBody: null,
        isPublished: false,
        checksumsUrl: null,
        assets: { 'windows-x64': null, 'linux-x64': null, 'macos-arm64': null },
        errorCode: 'rate_limited',
        errorMessage: 'GitHub Releases API rate limit exceeded.',
      },
    })
  );
  assert.match(errorHtml, /Unable to fetch latest release metadata/);
  assert.match(errorHtml, /Open GitHub Releases/);
});

test('16. live public GitHub API never exposes unpublished draft v1.0.0 assets', async () => {
  const live = await fetchLatestRelease();
  if (live.status === 'pending') {
    assert.equal(live.isPublished, false);
    assert.equal(live.version, null);
    assert.equal(live.assets['windows-x64'], null);
    assert.equal(live.assets['linux-x64'], null);
    assert.equal(live.assets['macos-arm64'], null);
    return;
  }
  if (live.status === 'error' && live.errorCode === 'rate_limited') {
    assert.equal(live.isPublished, false);
    assert.equal(live.assets['windows-x64'], null);
    assert.equal(live.assets['linux-x64'], null);
    assert.equal(live.assets['macos-arm64'], null);
    return;
  }
  assert.equal(live.status, 'available', live.errorMessage ?? 'Unexpected API error');
  assert.equal(live.isPublished, true);
  assert.ok(live.version);
});

test('17. footer navigation, resource links, FAQ items, and architecture diagram render cleanly with no dead links', () => {
  const footerHtml = renderToStaticMarkup(React.createElement(SiteFooter));
  assert.doesNotMatch(footerHtml, /Link pending/);
  assert.doesNotMatch(footerHtml, /Details pending/);
  assert.doesNotMatch(footerHtml, /Notice pending/);
  for (const nav of FOOTER_NAVIGATION) {
    assert.ok(nav.href.startsWith('#'));
    assert.match(footerHtml, new RegExp(`href="/${nav.href}"`));
  }
  for (const resource of FOOTER_RESOURCES) {
    assert.ok(resource.href && resource.href.startsWith('https://'));
    assert.ok(footerHtml.includes(resource.href));
  }

  const diagramHtml = renderToStaticMarkup(React.createElement(HomeArchitectureDiagram));
  assert.match(diagramHtml, /SQLite \+ FTS5 \+ Files/);
  assert.match(diagramHtml, /Ollama/);
  assert.match(diagramHtml, /xAI/);
  assert.ok(FAQ_ITEMS.length >= 7);
});
