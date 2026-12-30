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
  installerFormat: string;
  supportTier: 'primary' | 'supported' | 'experimental';
  badgeLabel: string;
  notes: string;
}

export interface FooterResource {
  label: string;
  href: string | null;
  statusNote: string;
}

export interface FeatureItem {
  id: string;
  title: string;
  eyebrow: string;
  description: string;
  details: readonly string[];
}

export interface KnowledgeStage {
  step: string;
  title: string;
  description: string;
}

export interface ArchitectureColumn {
  heading: string;
  badge: string;
  summary: string;
  points: readonly string[];
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const GITHUB_LINKS = {
  repository: 'https://github.com/najmulnahid987/local-bots',
  releases: 'https://github.com/najmulnahid987/local-bots/releases',
  readme: 'https://github.com/najmulnahid987/local-bots#readme',
  security: 'https://github.com/najmulnahid987/local-bots/blob/main/SECURITY.md',
} as const;

export const SITE_INFO = {
  name: 'Orbit',
  title: 'Orbit — A Local-First AI Workspace',
  description:
    'A local-first Electron desktop workspace for isolated knowledge bases, multi-provider BYOK or local Ollama inference, specialized bots, and bounded read-only agents.',
  positioning:
    'Organize local documents into isolated knowledge bases, connect your own AI provider keys or run local Ollama models, and deploy specialized bots in one desktop application.',
  footerDescription:
    'A local-first Electron desktop workspace powered by SQLite, OS-native credential vaults, direct provider endpoints, and optional local Ollama inference.',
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
    installerFormat: 'NSIS (.exe)',
    supportTier: 'primary',
    badgeLabel: 'Primary Release',
    notes:
      'Unsigned Authenticode installer. Windows Defender SmartScreen may display an "Unknown publisher" warning until verified via SHA-256.',
  },
  {
    id: 'linux-x64',
    label: 'Linux x64',
    architecture: 'x64',
    shortLabel: 'Linux',
    installerFormat: 'Debian (.deb)',
    supportTier: 'supported',
    badgeLabel: 'Supported Target',
    notes:
      'Tested in CI on Ubuntu 24.04 LTS (glibc). Cloud BYOK keys require GNOME Keyring (libsecret) or KDE Wallet; local Ollama runs without a keyring.',
  },
  {
    id: 'macos-arm64',
    label: 'macOS Apple Silicon',
    architecture: 'ARM64',
    shortLabel: 'macOS',
    installerFormat: 'DMG (.dmg)',
    supportTier: 'experimental',
    badgeLabel: 'Experimental',
    notes:
      'Experimental unsigned and unnotarized Apple Silicon preview. macOS Gatekeeper may block launch until explicitly allowed by the user.',
  },
] as const;

export const LINUX_DEB_DEPENDENCIES = [
  'libgtk-3-0',
  'libnotify4',
  'libnss3',
  'libxss1',
  'libxtst6',
  'xdg-utils',
  'libatspi2.0-0',
  'libuuid1',
  'libsecret-1-0',
  'tesseract-ocr',
  'tesseract-ocr-eng',
  'tesseract-ocr-ben',
] as const;

export const AI_PROVIDERS = [
  'OpenAI',
  'Anthropic',
  'Google',
  'Groq',
  'xAI',
  'OpenRouter',
  'Perplexity',
] as const;

export const LOCAL_PROVIDER = 'Ollama' as const;

export const HIERARCHY_LEVELS = [
  {
    level: '01 · Local User Profile',
    title: 'Single Desktop Workspace Root',
    description:
      'Lives on your machine inside application userData with no Orbit cloud account or remote synchronization server.',
  },
  {
    level: '02 · Isolated Knowledge Bases',
    title: 'Strict Cross-KB Query Firewall',
    description:
      'Each Knowledge Base owns its managed document originals, extraction chunks, and FTS5 index. Retrieval is hard-locked per Knowledge Base.',
  },
  {
    level: '03 · Specialized Bots',
    title: 'Independent Threads, Shared KB Context',
    description:
      'Every Bot belongs to one parent Knowledge Base and keeps its own system instructions, model settings, tool permissions, and conversation branches.',
  },
] as const;

export const FEATURES: readonly FeatureItem[] = [
  {
    id: 'multi-provider-byok',
    title: 'Multi-Provider BYOK',
    eyebrow: 'Direct HTTPS · No Proxy',
    description:
      'Connect your own API keys for OpenAI, Anthropic, Google Gemini, Groq, xAI, OpenRouter, and Perplexity over direct TLS connections.',
    details: [
      'Keys encrypted at rest via OS safeStorage',
      'Direct requests to official endpoints',
      'Per-Bot model and policy configuration',
    ],
  },
  {
    id: 'local-ollama',
    title: 'Local AI via Ollama',
    eyebrow: 'On-Device Inference',
    description:
      'Use local models served by Ollama with endpoint validation and no cloud API keys or desktop keyring session required.',
    details: [
      'Works alongside cloud BYOK bots',
      'No cloud credential dependency',
      'Ideal for air-gapped or private drafts',
    ],
  },
  {
    id: 'document-ingestion',
    title: 'Rich Format Extraction & OCR',
    eyebrow: 'Background Worker Parsing',
    description:
      'Import PDFs, Office suites, structured data, email files, logs, and code into a background Electron utility worker without blocking the UI.',
    details: [
      'PDF, DOCX, XLSX, PPTX, CSV, TSV, Markdown, TXT',
      'JSON, JSONL, YAML, TOML, XML, INI, HTML, EML, JS/TS, Python, SQL',
      'Offline Tesseract OCR for English (eng) and Bengali (ben)',
    ],
  },
  {
    id: 'scoped-search',
    title: 'Scoped FTS5 Retrieval & Citations',
    eyebrow: 'BM25 + Porter Stemming',
    description:
      'Deterministic paragraph-aware chunking feeds SQLite FTS5 indexing so replies cite local sources with claim provenance.',
    details: [
      'Authoritative Main-process KB resolution',
      'SHA-256 duplicate detection per KB',
      '<retrieved_context> untrusted content boundaries',
    ],
  },
  {
    id: 'bots-branching',
    title: 'Specialized Bots & Branching',
    eyebrow: 'Conversation Continuity',
    description:
      'Organize work with canonical per-Bot workspaces, segment tracking, bot lineage, saved memories, and conversation branching.',
    details: [
      'Strict single-parent Knowledge Base binding',
      'Independent conversation threads per Bot',
      'Structured backup export without API secrets',
    ],
  },
  {
    id: 'bounded-agents',
    title: 'Bounded Read-Only Agents',
    eyebrow: '5-Turn Safety Cap',
    description:
      'Bots can run bounded task workflows with safe workspace tools protected by path traversal checks, timeouts, and approval modals.',
    details: [
      'Hard 5-iteration reasoning loop cap',
      '30-second per-tool execution timeout',
      'Canonical fs.realpathSync checks blocking .env and .git',
    ],
  },
] as const;

export const KNOWLEDGE_PIPELINE: readonly KnowledgeStage[] = [
  {
    step: '01',
    title: 'Validated Local Storage',
    description:
      'Imported documents are checksummed with streaming SHA-256 to flag duplicates inside the same Knowledge Base while storing managed originals on disk.',
  },
  {
    step: '02',
    title: 'Worker Extraction & OCR',
    description:
      'Pure-JavaScript extractors process text and Office files in a separate Electron utilityProcess, while scanned PDFs route through bundled Tesseract OCR (English & Bengali).',
  },
  {
    step: '03',
    title: 'Deterministic Chunking & FTS5',
    description:
      'Content splits on paragraph, heading, and page boundaries into 500-token chunks with 50-token overlap, synchronized atomically into SQLite FTS5.',
  },
  {
    step: '04',
    title: 'Isolated Context Retrieval',
    description:
      'When prompting a Bot, the Electron Main process resolves its parent knowledge_base_id server-side and hard-locks every query inside that Knowledge Base only.',
  },
] as const;

export const ARCHITECTURE_COLUMNS: readonly ArchitectureColumn[] = [
  {
    heading: 'What Stays Strictly Local',
    badge: 'Local SQLite + OS Vault',
    summary:
      'Your workspace state, imported files, search index, and credentials remain on your computer with zero Orbit backend.',
    points: [
      'Relational data and FTS5 search index persist in local SQLite (better-sqlite3 in WAL mode with foreign_keys = ON).',
      'API keys are encrypted at rest via Electron safeStorage (Windows DPAPI, macOS Keychain, Linux libsecret) and fail closed instead of falling back to plaintext.',
      'Sandboxed Renderer process (contextIsolation: true, nodeIntegration: false, sandbox: true) with strict CSP (connect-src \'self\') and Zod-validated IPC.',
      'Local Ollama prompts and offline document ingestion/OCR require zero external internet access.',
    ],
  },
  {
    heading: 'When Outbound Requests Happen',
    badge: 'Direct BYOK HTTPS Only',
    summary:
      'Orbit has no user accounts, analytics trackers, or intermediary proxy—cloud calls happen only when you invoke a configured cloud model.',
    points: [
      'Decrypted keys live ephemerally in Main-process memory solely during an active HTTPS request.',
      'Model requests travel directly from your desktop to your selected provider endpoint (OpenAI, Anthropic, Google, Groq, xAI, OpenRouter, or Perplexity).',
      'Submitted prompts and retrieved context sent to cloud models are governed by that provider\'s own API terms and retention policy.',
      'Backups and exports exclude encrypted provider credentials and never embed API keys.',
    ],
  },
] as const;

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: 'platforms',
    question: 'Which operating systems and architectures does Orbit support?',
    answer:
      'Orbit targets Windows x64 as the primary desktop platform (NSIS .exe installer), Linux x64 as a supported platform (.deb verified in CI on Ubuntu 24.04 LTS glibc), and macOS Apple Silicon ARM64 as an experimental preview (.dmg).',
  },
  {
    id: 'local-ai',
    question: 'Can I run AI models completely offline with Orbit?',
    answer:
      'Yes. Connect Orbit to a local Ollama instance for on-device chat inference without any cloud API keys. Document importing, chunking, SQLite FTS5 search, and bundled Tesseract OCR also run locally on your machine.',
  },
  {
    id: 'cloud-keys',
    question: 'How does Orbit handle cloud AI providers and API keys?',
    answer:
      'Orbit supports Bring Your Own Key (BYOK) across OpenAI, Anthropic, Google Gemini, Groq, xAI, OpenRouter, and Perplexity. Keys are encrypted at rest with Electron safeStorage (DPAPI, Keychain, or libsecret) and sent directly to official provider endpoints over HTTPS without an Orbit proxy server.',
  },
  {
    id: 'windows-smartscreen',
    question: 'Why does Windows show an "Unknown publisher" SmartScreen warning?',
    answer:
      'The Windows NSIS installer does not yet include a commercial Authenticode code-signing certificate. Before installing, download SHA256SUMS.txt from the official GitHub release and verify the installer hash locally using PowerShell Get-FileHash.',
  },
  {
    id: 'linux-dependencies',
    question: 'What does the Linux .deb package require?',
    answer:
      'Orbit is tested in CI on Ubuntu 24.04 LTS (x64) and declares system packages including libsecret-1-0, libgtk-3-0, tesseract-ocr, tesseract-ocr-eng, and tesseract-ocr-ben. Storing cloud API keys on Linux requires an unlocked GNOME Keyring (libsecret) or KDE Wallet session; if no secure keyring is available, Orbit refuses plaintext storage while still allowing local Ollama usage.',
  },
  {
    id: 'macos-experimental',
    question: 'Why is macOS Apple Silicon labeled Experimental?',
    answer:
      'The macOS ARM64 .dmg build compiles native modules and bundles Tesseract 5.5.5, but is currently unsigned and unnotarized without an Apple Developer ID certificate. macOS Gatekeeper may block opening it by default, and Keychain ACL continuity across app updates is not guaranteed while unsigned.',
  },
  {
    id: 'privacy-storage',
    question: 'Does Orbit require an account or upload my knowledge base to an Orbit cloud?',
    answer:
      'No. Orbit has no mandatory user account, remote database, or telemetry collection. Your documents, SQLite workspace database, and conversations stay on your device; only prompts you choose to send to an external cloud AI provider leave your machine.',
  },
] as const;

export const FOOTER_NAVIGATION: readonly NavItem[] = [
  ...NAV_ITEMS,
  { label: 'Download', href: '#download' },
] as const;

export const FOOTER_RESOURCES: readonly FooterResource[] = [
  {
    label: 'GitHub Repository',
    href: GITHUB_LINKS.repository,
    statusNote: 'Source code repository on GitHub',
  },
  {
    label: 'Releases',
    href: GITHUB_LINKS.releases,
    statusNote: 'Official Orbit desktop releases',
  },
  {
    label: 'Security & Privacy',
    href: GITHUB_LINKS.security,
    statusNote: 'Security model and credential protections',
  },
  {
    label: 'Documentation',
    href: GITHUB_LINKS.readme,
    statusNote: 'Project README and packaging documentation',
  },
] as const;
