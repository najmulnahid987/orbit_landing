import type { ReactNode } from 'react';
import { AI_PROVIDERS, LOCAL_PROVIDER } from '@/data/site-content';

interface ProviderTile {
  id: string;
  label: string;
  renderMark: () => ReactNode;
}

const GHOST_CELLS_ROW_TOP = [
  't-0',
  't-1',
  't-2',
  't-3',
  't-4',
  't-5',
  't-6',
] as const;

const GHOST_CELLS_ROW_BOTTOM = [
  'b-0',
  'b-1',
  'b-2',
  'b-3',
  'b-4',
  'b-5',
  'b-6',
] as const;

const FEATURED_PROVIDER_TILES: readonly ProviderTile[] = [
  {
    id: 'anthropic',
    label: 'Anthropic (Claude)',
    renderMark: () => (
      <svg
        viewBox="0 0 32 32"
        className="h-7 w-7 sm:h-8 sm:w-8"
        fill="none"
        aria-hidden="true"
      >
        <g stroke="#6b6861" strokeWidth="2.35" strokeLinecap="round">
          <line x1="16" y1="5" x2="16" y2="11" />
          <line x1="16" y1="21" x2="16" y2="27" />
          <line x1="5" y1="16" x2="11" y2="16" />
          <line x1="21" y1="16" x2="27" y2="16" />
          <line x1="8.2" y1="8.2" x2="12.5" y2="12.5" />
          <line x1="19.5" y1="19.5" x2="23.8" y2="23.8" />
          <line x1="23.8" y1="8.2" x2="19.5" y2="12.5" />
          <line x1="12.5" y1="19.5" x2="8.2" y2="23.8" />
          <line x1="10.6" y1="6.4" x2="13.5" y2="11.6" />
          <line x1="18.5" y1="20.4" x2="21.4" y2="25.6" />
          <line x1="25.6" y1="10.6" x2="20.4" y2="13.5" />
          <line x1="11.6" y1="18.5" x2="6.4" y2="21.4" />
        </g>
      </svg>
    ),
  },
  {
    id: 'openai',
    label: 'OpenAI',
    renderMark: () => (
      <svg
        viewBox="0 0 24 24"
        className="h-7 w-7 text-text sm:h-8 sm:w-8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M11.98 3.25a3.85 3.85 0 0 0-3.34 1.94L5.85 10a3.85 3.85 0 0 0 1.4 5.26l.96.55" />
        <path d="M18.14 6.8a3.85 3.85 0 0 0-5.26-1.4L8.07 8.18a3.85 3.85 0 0 0-1.93 3.34v1.1" />
        <path d="M19.5 13.7a3.85 3.85 0 0 0-1.41-5.26l-4.81-2.78a3.85 3.85 0 0 0-3.85 0l-.96.56" />
        <path d="M12.02 20.75a3.85 3.85 0 0 0 3.34-1.94l2.79-4.81a3.85 3.85 0 0 0-1.4-5.26l-.96-.55" />
        <path d="M5.86 17.2a3.85 3.85 0 0 0 5.26 1.4l4.81-2.78a3.85 3.85 0 0 0 1.93-3.34v-1.1" />
        <path d="M4.5 10.3a3.85 3.85 0 0 0 1.41 5.26l4.81 2.78a3.85 3.85 0 0 0 3.85 0l.96-.56" />
      </svg>
    ),
  },
  {
    id: 'openrouter',
    label: 'OpenRouter',
    renderMark: () => (
      <svg
        viewBox="0 0 32 32"
        className="h-7 w-7 text-text sm:h-8 sm:w-8"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M7 16h4.2c2.1 0 3.4-1.2 4.9-3.1l2.8-3.4c1.1-1.3 2.4-2 4.4-2H25"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M22.2 4.9L25.6 7.5l-3.4 2.7"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M7 16h4.2c2.1 0 3.4 1.2 4.9 3.1l2.8 3.4c1.1 1.3 2.4 2 4.4 2H25"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M22.2 21.8l3.4 2.7-3.4 2.6"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    id: 'xai',
    label: 'xAI (Grok)',
    renderMark: () => (
      <svg
        viewBox="0 0 32 32"
        className="h-6 w-6 text-text sm:h-7 sm:w-7"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M6.5 23.5L13.1 14.3L7.2 6.5h3.5l4.2 5.7l5.2-5.7h3.3l-6.9 9.7l6.2 8.3h-3.5l-4.5-6.1l-4.8 6.1H6.5z" />
        <rect x="23" y="6.5" width="2.4" height="17" rx="0.5" />
      </svg>
    ),
  },
  {
    id: 'google',
    label: 'Google Gemini',
    renderMark: () => (
      <svg
        viewBox="0 0 32 32"
        className="h-7 w-7 sm:h-8 sm:w-8"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="orbit-gemini-mark" x1="6" y1="6" x2="26" y2="26" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#9c988f" />
            <stop offset="100%" stopColor="#4a4742" />
          </linearGradient>
        </defs>
        <path
          d="M16 4.5C17.2 11.4 20.6 14.8 27.5 16C20.6 17.2 17.2 20.6 16 27.5C14.8 20.6 11.4 17.2 4.5 16C11.4 14.8 14.8 11.4 16 4.5Z"
          fill="url(#orbit-gemini-mark)"
        />
      </svg>
    ),
  },
] as const;

export function ProviderEcosystemSection() {
  const providerList = [...AI_PROVIDERS.slice(0, -1), `and ${AI_PROVIDERS[AI_PROVIDERS.length - 1]}`].join(', ');

  return (
    <div className="flex h-full flex-col justify-between overflow-hidden rounded-[22px] border border-border bg-bg-subtle">
      {/* Top editorial copy */}
      <div className="px-6 pt-8 sm:px-9 sm:pt-9 md:px-10 md:pt-10">
        <h2
          id="knowledge-heading"
          className="font-display text-[clamp(1.45rem,2.4vw,1.875rem)] font-normal leading-[1.2] tracking-[-0.022em] text-text"
        >
          Use your own plans and API keys.
        </h2>
        <p className="mt-3 max-w-[54ch] text-sm leading-[1.6] text-text-muted sm:text-[15px]">
          Use Claude or ChatGPT plans where supported, or add API keys for{' '}
          {providerList}—plus local models through {LOCAL_PROVIDER} with zero API keys.
        </p>
      </div>

          {/* Lower tiled icon showcase with soft edge fade */}
          <div className="relative mt-7 overflow-hidden px-4 pb-6 pt-2 sm:mt-8 sm:px-0 sm:pb-8">
            <div className="grid grid-cols-5 gap-2.5 sm:-mx-7 sm:grid-cols-7 sm:gap-4">
              {/* Row 1: subtle ambient tiles */}
              {GHOST_CELLS_ROW_TOP.map((cellKey, index) => (
                <div
                  key={cellKey}
                  aria-hidden="true"
                  className={`${index === 0 || index === 6 ? 'hidden sm:block' : 'block'
                    } aspect-square rounded-[14px] bg-[#ebe7de]/75 sm:rounded-[18px]`}
                />
              ))}

              {/* Row 2: outer ghost tile + 5 highlighted provider tiles + outer ghost tile */}
              <div
                aria-hidden="true"
                className="hidden aspect-square rounded-[18px] bg-[#ebe7de]/65 sm:block"
              />
              {FEATURED_PROVIDER_TILES.map((provider) => (
                <div
                  key={provider.id}
                  role="img"
                  aria-label={provider.label}
                  title={provider.label}
                  className="flex aspect-square items-center justify-center rounded-[14px] border border-border/80 bg-surface shadow-[0_2px_10px_-4px_rgba(22,21,19,0.08)] transition-transform duration-200 hover:-translate-y-0.5 sm:rounded-[18px]"
                >
                  {provider.renderMark()}
                </div>
              ))}
              <div
                aria-hidden="true"
                className="hidden aspect-square rounded-[18px] bg-[#ebe7de]/65 sm:block"
              />

              {/* Row 3: subtle ambient tiles */}
              {GHOST_CELLS_ROW_BOTTOM.map((cellKey, index) => (
                <div
                  key={cellKey}
                  aria-hidden="true"
                  className={`${index === 0 || index === 6 ? 'hidden sm:block' : 'block'
                    } aspect-square rounded-[14px] bg-[#ebe7de]/65 sm:rounded-[18px]`}
                />
              ))}
            </div>

        {/* Soft warm vignette fading outer edges into card background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(243,240,234,0.65) 0%, rgba(243,240,234,0) 24%, rgba(243,240,234,0) 76%, rgba(243,240,234,0.85) 100%), linear-gradient(90deg, rgba(243,240,234,0.92) 0%, rgba(243,240,234,0) 14%, rgba(243,240,234,0) 86%, rgba(243,240,234,0.92) 100%)',
          }}
        />
      </div>
    </div>
  );
}
