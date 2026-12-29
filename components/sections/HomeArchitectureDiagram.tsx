import { Cpu, Database, Lock, ShieldCheck } from 'lucide-react';
import { AI_PROVIDERS, LOCAL_PROVIDER } from '@/data/site-content';

export function HomeArchitectureDiagram() {
  return (
    <div
      aria-label="Orbit local-first workspace architecture overview"
      className="rounded-card border border-border bg-surface p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-accent-soft">
            Workspace Data Boundary
          </p>
          <p className="mt-0.5 text-sm font-medium text-text">
            Desktop Isolation &amp; Direct Model Routing
          </p>
        </div>
        <span className="rounded-control border border-border-strong bg-bg-subtle px-2.5 py-1 font-mono text-[11px] text-text-muted">
          No Orbit Proxy · SQLite WAL
        </span>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Local Storage */}
        <div className="rounded-control border border-border bg-bg-subtle p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-medium text-accent-soft">
            <Database className="h-4 w-4" aria-hidden="true" />
            <span>Local Desktop Storage</span>
          </div>
          <p className="text-sm font-semibold text-text">SQLite + FTS5 + Files</p>
          <ul className="space-y-1.5 text-xs text-text-muted">
            <li>Isolated Knowledge Bases</li>
            <li>Per-KB managed originals</li>
            <li>Scoped Bot conversation history</li>
          </ul>
        </div>

        {/* Electron Boundary */}
        <div className="rounded-control border border-border bg-bg-subtle p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-medium text-accent-soft">
            <Lock className="h-4 w-4" aria-hidden="true" />
            <span>Main Process &amp; OS Vault</span>
          </div>
          <p className="text-sm font-semibold text-text">Sandboxed IPC + safeStorage</p>
          <ul className="space-y-1.5 text-xs text-text-muted">
            <li>DPAPI / Keychain / libsecret</li>
            <li>Authoritative KB query lock</li>
            <li>Bounded 5-turn agent tools</li>
          </ul>
        </div>

        {/* Inference Endpoints */}
        <div className="rounded-control border border-border bg-bg-subtle p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-medium text-accent-blue">
            <Cpu className="h-4 w-4" aria-hidden="true" />
            <span>Model Inference</span>
          </div>
          <p className="text-sm font-semibold text-text">
            {LOCAL_PROVIDER} + {AI_PROVIDERS.length} BYOK Providers
          </p>
          <p className="text-xs leading-relaxed text-text-muted">
            Run {LOCAL_PROVIDER} locally or connect directly via HTTPS to{' '}
            {AI_PROVIDERS.join(', ')}.
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 rounded-control border border-border bg-bg/60 px-3.5 py-2.5 text-xs text-text-subtle">
        <ShieldCheck className="h-4 w-4 shrink-0 text-accent-soft" aria-hidden="true" />
        <span>
          Documents and decrypted keys never route through an Orbit intermediary server.
        </span>
      </div>
    </div>
  );
}
