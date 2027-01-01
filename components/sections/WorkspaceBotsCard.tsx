'use client';

import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import {
  CANVAS_DEMO_DOCUMENTS,
  createInitialCanvasDemoState,
  resolveDocumentAccessForBot,
  type CanvasDemoBot,
} from '@/data/canvas-demo';

const INITIAL_DEMO_STATE = createInitialCanvasDemoState();
const SHOWCASE_BOTS: readonly CanvasDemoBot[] = INITIAL_DEMO_STATE.bots;

function getBotInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'BT';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function getBotScopeMeta(bot: CanvasDemoBot): string {
  const scopeLabel =
    bot.fileAccessMode === 'selected_documents' ? 'Selected docs' : 'All KB docs';
  return `${bot.modelLabel} · ${scopeLabel}`;
}

function getConnectedFileSummary(bot: CanvasDemoBot): string {
  const accessibleFiles = CANVAS_DEMO_DOCUMENTS.filter((doc) =>
    resolveDocumentAccessForBot(bot, doc.id, INITIAL_DEMO_STATE.connections).canAccess
  ).map((doc) => doc.fileName);

  if (bot.fileAccessMode === 'all_kb_documents') {
    return `All ${accessibleFiles.length} KB files`;
  }
  return accessibleFiles.join(', ');
}

export function WorkspaceBotsCard() {
  const [selectedBotId, setSelectedBotId] = useState<string>(SHOWCASE_BOTS[0].id);

  const selectedBot =
    SHOWCASE_BOTS.find((bot) => bot.id === selectedBotId) ?? SHOWCASE_BOTS[0];

  return (
    <div className="flex h-full flex-col justify-between overflow-hidden rounded-[22px] border border-border bg-bg-subtle p-6 sm:p-8 md:p-9">
      <div>
        <h3 className="font-display text-[clamp(1.45rem,2.4vw,1.875rem)] font-normal leading-[1.2] tracking-[-0.022em] text-text">
          Specialized bots per workspace.
        </h3>
        <p className="mt-3 max-w-[46ch] text-sm leading-[1.6] text-text-muted sm:text-[15px]">
          Keep focused bots side by side inside one Knowledge Base—each with its own model, instructions, and document access.
        </p>
      </div>

      {/* Orbit app-inspired Bot rail showcase (adapted from KnowledgeBaseWorkspaceLayout) */}
      <div className="mt-7 rounded-[16px] border border-border bg-[#f6f6f4] p-3 sm:p-3.5">
        <div
          className="flex flex-col gap-1.5"
          role="list"
          aria-label="Workspace bots preview"
        >
          {SHOWCASE_BOTS.map((bot) => {
            const isSelected = bot.id === selectedBot.id;
            const initials = getBotInitials(bot.name);
            const metaText = getBotScopeMeta(bot);

            return (
              <div key={bot.id} role="listitem">
                <button
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedBotId(bot.id)}
                  style={
                    isSelected
                      ? { borderColor: `${bot.accentColor}55` }
                      : undefined
                  }
                  className={`group flex w-full items-center gap-3 rounded-[10px] border px-3 py-2.5 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-1 ${
                    isSelected
                      ? 'bg-surface shadow-[0_2px_8px_rgba(34,52,78,0.06)]'
                      : 'border-transparent bg-transparent hover:border-border hover:bg-black/[0.03]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    style={
                      isSelected
                        ? {
                            backgroundColor: bot.accentColor,
                            borderColor: bot.accentColor,
                            color: '#ffffff',
                          }
                        : {
                            backgroundColor: '#eef1ff',
                            borderColor: bot.accentColor,
                            color: bot.accentColor,
                          }
                    }
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-[10px] border-2 text-[11px] font-bold tracking-tight transition-colors duration-150"
                  >
                    {initials}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] font-semibold leading-tight text-text">
                      {bot.name}
                    </span>
                    <span className="mt-0.5 block truncate text-[11.5px] leading-tight text-text-subtle">
                      {metaText}
                    </span>
                  </span>

                  <ChevronRight
                    size={15}
                    aria-hidden="true"
                    style={isSelected ? { color: bot.accentColor } : undefined}
                    className={`shrink-0 transition-transform duration-150 ${
                      isSelected
                        ? 'translate-x-0.5'
                        : 'text-text-subtle group-hover:translate-x-0.5 group-hover:text-text-muted'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-border/80 px-1 pt-2.5 text-[11.5px] text-text-subtle">
          <span className="truncate font-medium text-text-muted">
            {selectedBot.roleLabel}
          </span>
          <span className="truncate font-mono text-[11px]">
            {getConnectedFileSummary(selectedBot)}
          </span>
        </div>
      </div>
    </div>
  );
}
