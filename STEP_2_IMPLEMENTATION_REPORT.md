# Orbit Official Website — Step 2 Implementation Report

Step 2 establishes Orbit's design system, root layout, navigation, footer, reusable UI primitives, centralized content config, and download release abstraction without implementing the final homepage sections.

---

## 1. Files Created

- `components/providers/MotionProvider.tsx` — Lightweight client wrapper around `<MotionConfig reducedMotion="user">`.
- `components/layout/SiteHeader.tsx` — Sticky 3-zone desktop header (`Orbit` wordmark, anchor links, `Download` button).
- `components/layout/MobileNav.tsx` — Accessible client-side mobile navigation drawer using `useIsMobile()`.
- `components/layout/SiteFooter.tsx` — Minimal dark footer with navigation, supported platforms, and reserved resource slots.
- `components/ui/ActionLink.tsx` — Reusable accessible CTA/link component (`primary`, `secondary`, `text` variants) using `class-variance-authority` and `cn()`.
- `components/ui/SectionHeading.tsx` — Reusable section heading component with optional eyebrow, description, heading tag, and alignment control.
- `components/ui/ScreenshotFrame.tsx` — Reusable desktop screenshot frame with consistent aspect ratio (`16/10` default), optional caption, and honest empty pending state.
- `components/ui/Reveal.tsx` — Compositor-only (`opacity` + `transform`) viewport reveal wrapper using `motion/react`.
- `types/release.ts` — TypeScript types (`PlatformId`, `ReleaseState`, `ReleaseAsset`, `ReleaseManifest`).
- `lib/releases.ts` — Server-side `getLatestRelease()` resolver returning a typed `pending` manifest.
- `data/site-content.ts` — Centralized factual Orbit product info, nav links, supported platforms, provider names, and reserved footer resources.
- `app/page.tsx` — Temporary Step 2 verification page confirming layout shell, tokens, UI primitives, navigation anchors, and pending release state.
- `STEP_2_IMPLEMENTATION_REPORT.md` — This report.

## 2. Files Modified

- `app/globals.css` — Configured Tailwind CSS v4 `@theme inline` tokens, typography defaults, dark color scheme, layout utilities, focus rings, and reduced-motion scroll behavior.
- `app/layout.tsx` — Loaded `Plus Jakarta Sans`, `DM Sans`, and `JetBrains Mono` via `next/font/google`, configured metadata and dark viewport theme color, added skip link, and wired `MotionProvider`, `SiteHeader`, and `SiteFooter`.
- `metadata.json` — Replaced empty starter `name` and `description` placeholders with Orbit's title and description while preserving `requestFramePermissions` and `majorCapabilities`.

## 3. Design Tokens Implemented (`app/globals.css`)

Defined using Tailwind CSS v4 `@theme inline`:

| Token | Value |
|---|---|
| `--color-bg` | `#09090d` |
| `--color-bg-subtle` | `#0d0d14` |
| `--color-surface` | `#12121b` |
| `--color-surface-elevated` | `#181824` |
| `--color-border` | `#242433` |
| `--color-border-strong` | `#34354a` |
| `--color-text` | `#f3f4f8` |
| `--color-text-muted` | `#a7aab9` |
| `--color-text-subtle` | `#7e8296` |
| `--color-accent` | `#5e50e6` |
| `--color-accent-hover` | `#6e61ee` |
| `--color-accent-soft` | `#a89fff` |
| `--color-accent-blue` | `#6b8afd` |

Radius tokens: `--radius-card: 12px`, `--radius-control: 8px`.  
Layout utilities: `.site-container` (`max-width: 1200px`, responsive horizontal padding `20px` / `24px` / `32px`), `.section-spacing` (`py-20 md:py-28 lg:py-32`), and `.tabular-data` (monospace + `tabular-nums`).

## 4. Typography Implementation

Loaded via `next/font/google` in `app/layout.tsx` with system fallbacks in `app/globals.css`:

- **Headings (`--font-display`):** `Plus Jakarta Sans` (`500`, `600`, `700`). Responsive `clamp()` sizing on `h1`–`h3`, tight negative tracking, `text-wrap: balance`.
- **Body (`--font-sans`):** `DM Sans` (`400`, `500`, `600`). Comfortable `15px` base / `1.65` line-height with subtle dark-mode tracking compensation (`0.005em`).
- **Technical text (`--font-mono`):** `JetBrains Mono` (`400`, `500`) with `font-variant-numeric: tabular-nums`.

Remote Google Font fetching succeeded during the Next.js production build.

## 5. Header & Mobile Navigation Behavior

- **`SiteHeader` (`Server Component`):** Sticky `h-16` (`64px`) dark translucent bar (`bg-bg/90 backdrop-blur-md border-b border-border`).
  - Left: single-element `Orbit` typographic wordmark (no fabricated logo).
  - Center: `Features` (`#features`), `Knowledge` (`#knowledge`), `Architecture` (`#architecture`), `FAQ` (`#faq`).
  - Right: `Download` (`#download`) button via `ActionLink`.
- **`MobileNav` (`Client Component`):**
  - Renders below `md` (`768px`) with a `44px × 44px` menu toggle button (`aria-expanded`, `aria-controls`, `aria-label`).
  - Closes on navigation item click, on `Escape` key press, and when resizing across the `768px` breakpoint (`matchMedia` listener + `useIsMobile()` visibility guard).
  - Locks `document.body.style.overflow` while open to prevent background scrolling.
  - All mobile links and the CTA meet minimum `44px` touch target height.

## 6. Footer Implementation

`SiteFooter` (`Server Component`) includes:

- `Orbit` wordmark and short local-first product summary.
- Product anchor links (`Features`, `Knowledge`, `Architecture`, `FAQ`, `Download`).
- Supported desktop platforms: `Windows x64`, `Linux x64`, `macOS Apple Silicon`.
- Reserved resource labels (`GitHub`, `Documentation`, `License`, `Privacy`) with `href: null` in `data/site-content.ts` — rendered as non-interactive muted text with screen-reader status notes (no invented URLs or fake social links).
- Copyright line (`© 2026 Orbit`) and quiet platform summary.

## 7. Reusable Components

- **`ActionLink`:** `primary`, `secondary`, and `text` variants (`sm`, `md`, `lg` sizes), `whitespace-nowrap shrink-0`, visible `focus-visible` ring, handles `#anchors`, internal Next.js `<Link>`, and external URLs safely.
- **`SectionHeading`:** Supports optional `eyebrow`, `title`, optional `description`, `as` (`h1` | `h2` | `h3`), and `align` (`left` | `center`).
- **`ScreenshotFrame`:** Supports `16/10`, `16/9`, and `4/3` aspect ratios, optional `caption`, Next.js `<Image>` with `referrerPolicy="no-referrer"` when `src` is provided, and a restrained empty pending state when `src` is absent.
- **`Reveal`:** `motion/react` client wrapper animating only `opacity` and `y`, triggered once via `viewport={{ once: true, amount: 'some' }}`, governed by `<MotionConfig reducedMotion="user">`.

## 8. Download Abstraction

- `types/release.ts` defines `PlatformId = 'windows-x64' | 'linux-x64' | 'macos-arm64'`, `ReleaseState = 'pending' | 'available' | 'error'`, `ReleaseAsset`, and `ReleaseManifest` (including `version`, `publishedAt`, `releaseNotesUrl`, `assets`, `downloadUrl`, `fileName`, `installerFormat`, `fileSizeBytes`, `sha256`, and optional `errorMessage`).
- `lib/releases.ts` exports `getLatestRelease(): Promise<ReleaseManifest>`, returning:
  - `status: 'pending'`
  - `version: null`
  - `publishedAt: null`
  - `releaseNotesUrl: null`
  - `assets: { 'windows-x64': null, 'linux-x64': null, 'macos-arm64': null }`
- No GitHub API requests, invented URLs, invented versions, or `NEXT_PUBLIC_` secrets were added.

## 9. Accessibility & Responsive Checks

Implemented in code:
- Semantic landmarks (`<header>`, `<nav aria-label="...">`, `<main id="main-content">`, `<footer>`), skip-to-content link, `lang="en"`, high-contrast focus-visible outlines, ARIA attributes on `MobileNav`, `role="img"` / `aria-label` on `ScreenshotFrame` empty state.
- `prefers-reduced-motion` honored in both CSS (`scroll-behavior: auto`) and Motion (`<MotionConfig reducedMotion="user">`).
- `overflow-x: clip` on `body`, compact `64px` sticky header across breakpoints, `44px` mobile touch targets, responsive container and grid rules targeting `375px`, `768px`, `1024px`, and `1440px`.

**Not directly verified in this turn:** Interactive live-browser checks (clicking through the mobile drawer at `375px`, testing `Escape` key in a running browser, toggling OS reduced-motion live, inspecting runtime browser console errors, and visually inspecting rendered layout at `375px`/`768px`/`1024px`/`1440px`). Please verify those interactively in the preview pane before or during Step 3.

## 10. Lint, TypeScript & Build Results

- **Production build (`compile_applet` / `next build`):** **Passed** — compiled successfully, including `next/font/google` font loading.
- **TypeScript (`npx tsc --noEmit`):** **Passed** — exit code `0`, zero errors.
- **ESLint (`lint_applet` / `eslint .`):** **Failed with 1 pre-existing error in preserved starter file `hooks/use-mobile.ts` (line 14: `react-hooks/set-state-in-effect`).**
  - All files created or modified in Step 2 passed ESLint with **0 errors and 0 warnings**.
  - `components/layout/MobileNav.tsx` initially triggered the same `react-hooks/set-state-in-effect` rule and was refactored to reset menu state inside a `matchMedia` `change` event callback with a derived visibility guard (`isOpen && isMobile`).

## 11. Remaining Issues & Notes

1. Pre-existing starter file `hooks/use-mobile.ts` triggers `react-hooks/set-state-in-effect` under ESLint (`eslint-config-next` 16). It was left untouched per the instruction to preserve existing files. If you would like `eslint .` to exit cleanly with code `0`, approve updating `hooks/use-mobile.ts` to use `useSyncExternalStore` in the next step.
2. Live browser console inspection and interactive viewport testing at `375px`, `768px`, `1024px`, and `1440px` were not executed automatically from this environment.
3. Temporary verification content currently lives in `app/page.tsx` and will be replaced as homepage sections are implemented in Steps 3 and 4.
4. Reserved footer links (`GitHub`, `Documentation`, `License`, `Privacy`), real Orbit screenshots, and GitHub Releases configuration remain intentionally unpopulated pending real assets and URLs.

## 12. Preserved Files Confirmation

No existing working files were deleted. `lib/utils.ts`, `hooks/use-mobile.ts`, `next.config.ts`, `tsconfig.json`, `postcss.config.mjs`, `eslint.config.mjs`, `.eslintrc.json`, `.env.example`, and `package.json` were preserved without modification. No npm dependencies were added or removed.
