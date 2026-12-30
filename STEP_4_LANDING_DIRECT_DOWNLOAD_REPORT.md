# Orbit Landing Page — Step 4 Direct Download & Rate-Limit Recovery Report

**Target Repository:** `najmulnahid987/orbit_landing` (`https://github.com/najmulnahid987/orbit_landing`)  
**Application Reference Repository (Read-Only):** `najmulnahid987/local-bots` (`https://github.com/najmulnahid987/local-bots`)  
**Branch:** `release/orbit-v1.0.0-landing`  
**Implementation Commit:** `7637ce0015ba7403d1ecef2423ee1a3c936cbb96`  
**Pull Request:** [`najmulnahid987/orbit_landing#1`](https://github.com/najmulnahid987/orbit_landing/pull/1) (`OPEN`, **NOT MERGED**)  
**Date:** December 30, 2026  
**Final Verdict:** **`DIRECT DOWNLOAD READY WITH LIMITATIONS`**

---

## 1. Original Screenshot Problem & Root Cause Audit

- **Symptom Observed in Screenshot:** `"Unable to fetch latest release metadata"` / `"GitHub Releases API rate limit reached."`, with all three platform download buttons rendered unavailable.
- **Root Causes Identified in `lib/releases.ts` & `app/page.tsx`:**
  1. **Unauthenticated Shared-IP Rate Limit Exhaustion (`60 req/hr`):** `fetchLatestRelease()` previously sent anonymous GitHub REST requests (`https://api.github.com/repos/najmulnahid987/local-bots/releases/latest`) with no optional `GITHUB_RELEASES_TOKEN` header support. Combined with `300`-second revalidation on a dynamically server-rendered route (`SiteHeader` invokes `cookies()`), repeated refreshes/builds on the same IP exhausted GitHub's 60/hr unauthenticated quota.
  2. **No Last-Known-Good Stale Fallback:** When GitHub returned `HTTP 403` (`x-ratelimit-remaining: 0`), `fetchLatestRelease()` immediately returned `status: 'error'` instead of serving a previously fetched valid `available` or `pending` manifest from a durable server-side cache, wiping out the download cards.
  3. **Short Cache TTL (`300s`):** A 5-minute TTL caused unnecessary upstream API hits relative to infrequent desktop release updates.
  4. **Previous Download UX Friction:** Platform buttons previously used `target="_blank"` `ActionLink` styling alongside prominent top-right `"All Releases on GitHub"` buttons, lacked OS-aware Hero detection, and did not provide copyable SHA-256 buttons next to installer metadata.

---

## 2. Direct Download Experience Redesign (`HeroDownloadCta` & `DownloadSection`)

1. **OS-Aware Hero CTA (`components/sections/HeroDownloadCta.tsx` + `lib/platform-detection.ts`):**
   - Pure client detection via `detectClientPlatform()` and `React.useSyncExternalStore` (never accesses `navigator` or `window` during SSR).
   - **Desktop visitors (when published):** Renders a prominent primary direct-download `<a href={asset.downloadUrl} download={asset.fileName}>` button tailored to Windows (default/fallback), Linux, or macOS (`Experimental`), plus version, file size, and a visible `"Choose another platform"` anchor scrolling to `#download`.
   - **Mobile visitors:** Explains clearly that `"Orbit is a desktop application."` and links to `#download` instead of showing a fake mobile installer.
   - **Pending / Error states:** Displays `"Orbit's first public release is being prepared."` (or temporary feed notice) alongside `"Choose another platform"`.
2. **Main Download Section (`components/sections/DownloadSection.tsx`):**
   - Headline: **`"Get Orbit for your desktop."`**
   - Supporting copy: **`"Your AI workspace. On your computer. Your data stays under your control."`**
   - **Windows x64 (`STABLE` badge, visually prominent primary card):** `"Windows x64 — NSIS installer"`, `"Download for Windows (.exe)"`, version, file size, copyable SHA-256 (`CopyChecksumButton.tsx`), and unsigned Authenticode / SmartScreen warning.
   - **Linux x64 (`SUPPORTED` badge):** `"Ubuntu/Debian x64 — DEB package"`, `"Download for Linux (.deb)"`, version, file size, copyable SHA-256, Ubuntu 24.04 LTS x64 CI verification info, `sudo apt install` snippet, and expandable Debian runtime dependency list.
   - **macOS Apple Silicon (`EXPERIMENTAL` badge):** `"Apple Silicon ARM64 — DMG"`, `"Download for macOS (.dmg)"`, version, file size, copyable SHA-256, and unsigned/unnotarized Gatekeeper & Keychain ACL warnings.
   - `"All Releases on GitHub"` demoted to a quiet secondary link.

---

## 3. Direct URL Behavior, API Caching, Rate-Limit Fix & Checksums

- **Direct Download Anchors:** Published platform buttons render real `<a href={asset.downloadUrl} download={asset.fileName}>` elements pointing strictly to HTTPS `https://github.com/najmulnahid987/local-bots/releases/download/...` assets with no `target="_blank"` tab hijack to GitHub's release webpage.
- **Single Shared Server Fetch + `3600s` Cache (`lib/releases.ts`):**
  - `HomePage` calls `getLatestRelease()` once per request and shares `release` across both `HeroDownloadCta` and `DownloadSection`.
  - Uses `RELEASE_CACHE_REVALIDATE_SECONDS = 3600` (`next: { revalidate: 3600 }`, avoiding `cache: 'no-store'`).
- **Durable In-Memory Last-Known-Good Fallback (`globalThis` singleton store):**
  - Serves cached `available` or `pending` manifests within the `3600s` TTL without upstream calls.
  - When upstream returns `429`, `403` rate limit (`x-ratelimit-remaining: 0`, `x-ratelimit-reset`, or body rate-limit text), `5xx`, malformed JSON, or network error, **returns the last-known-good cached manifest (`isFromCache: true`) instead of overwriting valid release state with an error**.
  - Only when **no** cached release exists does it return `status: 'error'` with parsed `rateLimitResetAt` and a graceful temporary-service banner + secondary GitHub Releases link.
- **Optional Server Token (`GITHUB_RELEASES_TOKEN`):**
  - Reads optional `process.env.GITHUB_RELEASES_TOKEN` on the server only (documented in `.env.example`), attaches `Authorization: Bearer ...` strictly to `api.github.com` requests, never forwards it to asset URLs, and never exposes it in `ReleaseManifest` or `NEXT_PUBLIC_` variables.
- **Draft vs Published Behavior:**
  - `404` -> `pending` (`"Orbit's first public release is being prepared."`, disabled `"Coming soon — Release not yet published"` card controls, draft `untagged-...` URL never exposed).
  - `draft === true` or `prerelease === true` -> rejected to `pending`.
  - Checksums resolved via verified GitHub asset `digest` (`sha256:...`), otherwise server-side `SHA256SUMS.txt` fetch (`max 64 KB`), otherwise `"Checksum unavailable"`.

---

## 4. Tests, Build & Validation Results

| Check | Result | Exact Details |
|---|---|---|
| `npm test` (`tests/releases.test.ts`) | **`PASS`** | **`11/11` test blocks passed (`0` failed)** proving all 15 Part H requirements (direct Windows/Linux/macOS URLs, no webpage redirect on primary buttons, missing assets, draft gating, active buttons, rate-limit cache reuse vs uncached fallback, server-only `GITHUB_RELEASES_TOKEN`, URL validation, SSR-safe OS & mobile detection, accessible labels, live API non-draft exposure). |
| `npx tsc --noEmit` | **`PASS`** | Exit `0`, zero errors. |
| `npm run lint` | **`PASS`** | Exit `0`, zero ESLint errors/warnings (`eslint .`). |
| `npm run build` | **`PASS`** | Next.js `15.5.31` production build compiled in `7.5s` (`/` dynamic route `8.39 kB`, `160 kB` first load JS). |
| Live Browser Viewport Checks (`375px`, `768px`, `1440px`) | **`BLOCKED`** | Chrome remote debugging (`DevToolsActivePort`) was unavailable in this session, so live browser visual inspection was not executed (responsive breakpoints, touch-target min heights, `overflow-x: clip`, and accessible markup were verified via code & server-render assertions). |

---

## 5. Branch, Commit, PR & Production Deployment Requirements

- **Branch:** `release/orbit-v1.0.0-landing`
- **Commit (Code & Tests):** `7637ce0015ba7403d1ecef2423ee1a3c936cbb96`
- **Pull Request:** https://github.com/najmulnahid987/orbit_landing/pull/1 (**OPEN**, unmerged)
- **`local-bots` Status:** Untouched (`Orbit v1.0.0` remains an **unpublished DRAFT**).
- **Production Hosting Recommendations:**
  - Set optional server-only `GITHUB_RELEASES_TOKEN` (fine-grained public-read PAT) in hosting environment variables so `api.github.com` lookups get `5,000 req/hr` per token instead of `60 req/hr` shared IP quota.
  - Deploy with standard Next.js server / Cloud Run (`output: 'standalone'`) or Vercel alongside Neon env vars (`DATABASE_URL`, `AUTH_SECRET`, `NEON_AUTH_BASE_URL`, `APP_URL`).
  - Publish **Orbit `v1.0.0`** on `najmulnahid987/local-bots` when ready so the landing page transitions automatically from `pending` to `available` and activates direct installer downloads.

---

**Final Verdict:** **`DIRECT DOWNLOAD READY WITH LIMITATIONS`**
