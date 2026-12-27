import type { PlatformId } from '@/types/release';

export interface NavItem {
  label: string;
  href: string;
}

export interface SupportedPlatform {
  id: PlatformId;
  label: string;
  architecture: string;
  shortLabel: string;
}

export interface FooterResource {
  label: string;
  href: string | null;
  statusNote: string;
}

export const SITE_INFO = {
  name: 'Orbit',
  title: 'Orbit — A Local-First AI Workspace',
  description:
    'Connect your own AI providers or run local models. Organize documents into searchable knowledge bases, build custom bots and use AI agents in one desktop workspace.',
  positioning:
    'A local-first AI desktop workspace combining multi-provider AI, local Ollama execution, document-grounded knowledge bases, custom bots, AI agents and branched conversations.',
  footerDescription:
    'A local-first Electron desktop workspace with local SQLite storage, direct provider connections and no Orbit-operated cloud database requirement.',
} as const;

export const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Features', href: '#features' },
  { label: 'Knowledge', href: '#knowledge' },
  { label: 'Architecture', href: '#architecture' },
  { label: 'FAQ', href: '#faq' },
] as const;

export const HEADER_CTA = {
  label: 'Download',
  href: '#download',
} as const;

export const SUPPORTED_PLATFORMS: readonly SupportedPlatform[] = [
  {
    id: 'windows-x64',
    label: 'Windows x64',
    architecture: 'x64',
    shortLabel: 'Windows',
  },
  {
    id: 'linux-x64',
    label: 'Linux x64',
    architecture: 'x64',
    shortLabel: 'Linux',
  },
  {
    id: 'macos-arm64',
    label: 'macOS Apple Silicon',
    architecture: 'ARM64',
    shortLabel: 'macOS',
  },
] as const;

export const AI_PROVIDERS = [
  'OpenAI',
  'Anthropic',
  'Google',
  'Groq',
  'OpenRouter',
  'Perplexity',
] as const;

export const LOCAL_PROVIDER = 'Ollama' as const;

export const FOOTER_NAVIGATION: readonly NavItem[] = [
  ...NAV_ITEMS,
  { label: 'Download', href: '#download' },
] as const;

/**
 * Reserved external resource entries. Keep href as null until verified URLs
 * are supplied so the site never renders invented or broken links.
 */
export const FOOTER_RESOURCES: readonly FooterResource[] = [
  { label: 'GitHub', href: null, statusNote: 'Link pending' },
  { label: 'Documentation', href: null, statusNote: 'Link pending' },
  { label: 'License', href: null, statusNote: 'Details pending' },
  { label: 'Privacy', href: null, statusNote: 'Notice pending' },
] as const;
