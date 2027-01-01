'use client';

import { useState } from 'react';
import {
  BookOpen,
  Cpu,
  FileSpreadsheet,
  FileText,
  Layers,
  Repeat2,
  Target,
} from 'lucide-react';
import {
  CHUNKING_DEMO_SAMPLES,
  type DemoChunk,
  type DemoDocumentSample,
  type DemoFileId,
  type DemoPreviewBlock,
} from '@/data/chunking-demo';
import { cn } from '@/lib/utils';

const FILE_EXT_LABELS: Record<DemoFileId, string> = {
  pdf: 'PDF',
  md: 'MD',
  xlsx: 'XLSX',
};

const FILE_EXT_FILLS: Record<DemoFileId, string> = {
  pdf: '#4f70e8',
  md: '#2563eb',
  xlsx: '#059669',
};

const FORMAT_BADGE_CLASSES: Record<DemoFileId, string> = {
  pdf: 'bg-red-500/12 text-red-600',
  md: 'bg-blue-500/12 text-blue-600',
  xlsx: 'bg-emerald-500/12 text-emerald-600',
};

function CanvasDocumentIcon({
  fileId,
  isSelected,
}: {
  fileId: DemoFileId;
  isSelected: boolean;
}) {
  const ext = FILE_EXT_LABELS[fileId];
  const extFill = FILE_EXT_FILLS[fileId];

  return (
    <svg
      viewBox="-26 -26 52 50"
      className="h-14 w-14 overflow-visible"
      aria-hidden="true"
    >
      <path
        d="M -11 -22 L 5 -22 L 15 -12 L 15 16 A 2.5 2.5 0 0 1 12.5 18.5 L -11 18.5 A 2.5 2.5 0 0 1 -13.5 16 L -13.5 -19.5 A 2.5 2.5 0 0 1 -11 -22 Z"
        fill="#ffffff"
        stroke={isSelected ? '#4f70e8' : '#8aa0db'}
        strokeWidth={isSelected ? 2.2 : 1.75}
        strokeLinejoin="round"
        style={{
          filter: isSelected
            ? 'drop-shadow(0 6px 14px rgba(79, 112, 232, 0.2))'
            : 'drop-shadow(0 4px 10px rgba(44, 64, 103, 0.08))',
        }}
      />
      <path
        d="M 5 -22 L 5 -12 L 15 -12"
        fill="#eef3ff"
        stroke={isSelected ? '#4f70e8' : '#8aa0db'}
        strokeWidth={isSelected ? 2 : 1.75}
        strokeLinejoin="round"
      />
      <rect x={-21} y={-5} width={28} height={14} rx={3.5} fill={extFill} />
      <text
        x={-7}
        y={4.2}
        textAnchor="middle"
        fill="#ffffff"
        fontSize={ext.length >= 4 ? 7.2 : 8.2}
        fontWeight={700}
        letterSpacing="0.4px"
      >
        {ext}
      </text>
    </svg>
  );
}

function getContentDisplayMode(chunk: DemoChunk, fileId: DemoFileId): 'mono' | 'prose' {
  if (fileId === 'xlsx') return 'mono';
  if (chunk.contentRole === 'table' || chunk.contentRole === 'code') return 'mono';
  return 'prose';
}

function renderCanonicalBlock(
  block: DemoPreviewBlock,
  onSelectChunk: (chunkIndex: number) => void
) {
  if (block.type === 'page_boundary' || block.type === 'sheet_boundary') {
    return (
      <div
        key={block.orderIndex}
        className="flex items-center gap-2 border-t border-slate-200 pt-3 text-xs font-medium text-slate-600"
      >
        {block.type === 'sheet_boundary' ? (
          <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
        ) : (
          <BookOpen className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
        )}
        <span>{block.text.replace(/^---\s*|\s*---$/g, '').replace(/^#\s*/, '')}</span>
      </div>
    );
  }

  const firstChunkIndex = block.chunkIndices[0];

  return (
    <div key={block.orderIndex} className="space-y-1">
      {block.locationText ? (
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-slate-400">
            {block.locationText}
          </span>
          {firstChunkIndex !== undefined ? (
            <button
              type="button"
              onClick={() => onSelectChunk(firstChunkIndex)}
              className="cursor-pointer rounded px-1.5 py-0.5 text-[10px] font-medium text-slate-400 transition-colors hover:bg-slate-100 hover:text-blue-600"
            >
              Chunk #{firstChunkIndex + 1}
            </button>
          ) : null}
        </div>
      ) : null}

      {block.type === 'heading' ? (
        <p
          className={cn(
            'font-semibold text-slate-900',
            block.level === 1
              ? 'text-lg leading-snug'
              : block.level === 2
                ? 'text-base leading-snug'
                : 'text-sm leading-snug'
          )}
        >
          {block.text}
        </p>
      ) : block.type === 'list' && block.items && block.items.length > 0 ? (
        <ul className="list-disc space-y-1 pl-5 text-[13px] leading-relaxed text-slate-700">
          {block.items.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
      ) : block.type === 'table' && block.rows ? (
        <div className="overflow-x-auto rounded border border-slate-200">
          <table className="w-full border-collapse text-left text-xs">
            {block.headers && block.headers.length > 0 ? (
              <thead className="bg-slate-50 text-slate-700">
                <tr>
                  {block.headers.map((header, idx) => (
                    <th
                      key={idx}
                      className="border-b border-slate-200 px-2.5 py-1.5 font-semibold"
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
            ) : null}
            <tbody className="divide-y divide-slate-100 bg-white text-slate-700">
              {block.rows.slice(0, 8).map((row, rIdx) => (
                <tr key={rIdx}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-2.5 py-1.5">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {block.rows.length > 8 ? (
            <div className="border-t border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] text-slate-500">
              Showing first 8 of {block.rows.length} data rows · view Indexed Chunks for all rows
            </div>
          ) : null}
        </div>
      ) : block.type === 'code' ? (
        <pre className="overflow-x-auto rounded border border-slate-200 bg-slate-50 p-3 font-mono text-xs leading-relaxed text-slate-800">
          {block.code ?? block.text}
        </pre>
      ) : (
        <p className="text-[13px] leading-relaxed text-slate-700">{block.text}</p>
      )}
    </div>
  );
}

export function ChunkingDemoSection() {
  const [selectedFileId, setSelectedFileId] = useState<DemoFileId>('pdf');
  const [selectedChunkIndex, setSelectedChunkIndex] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<'chunks' | 'full'>('chunks');

  const activeSample: DemoDocumentSample =
    CHUNKING_DEMO_SAMPLES.find((sample) => sample.id === selectedFileId) ??
    CHUNKING_DEMO_SAMPLES[0];

  const activeChunk: DemoChunk =
    activeSample.chunks.find((chunk) => chunk.chunkIndex === selectedChunkIndex) ??
    activeSample.chunks[0];

  const handleSelectFile = (fileId: DemoFileId) => {
    setSelectedFileId(fileId);
    setSelectedChunkIndex(0);
  };

  const handleJumpToChunk = (chunkIndex: number) => {
    setSelectedChunkIndex(chunkIndex);
    setActiveTab('chunks');
  };

  const displayMode = getContentDisplayMode(activeChunk, activeSample.id);

  return (
    <section
      id="overview"
      aria-labelledby="overview-heading"
      className="section-spacing scroll-mt-24 border-b border-border bg-bg-subtle"
    >
      <div className="site-container space-y-8 md:space-y-10">
        {/* Section header (harmonized with HeroSection scale) */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <h2
              id="overview-heading"
              className="font-display text-[clamp(1.25rem,1.8vw,1.625rem)] font-normal leading-[1.28] tracking-[-0.02em] text-text"
            >
              See how Orbit prepares your files before AI reads them
            </h2>
            <p className="max-w-[60ch] text-sm leading-[1.65] text-text-muted sm:text-[15px]">
              Orbit turns documents into smaller, searchable pieces while keeping useful
              structure intact. Explore how it handles PDF pages, document headings, and
              spreadsheet tables, then preview the individual chunks your bots can
              retrieve.
            </p>
          </div>

          <p className="inline-flex w-fit items-center gap-2 rounded-button border border-border bg-surface px-3.5 py-2 text-xs font-medium text-text-muted shadow-subtle">
            <Cpu className="h-3.5 w-3.5 shrink-0 text-blue-600" aria-hidden="true" />
            <span>
              Chunking happens locally on your device. No AI request is needed to prepare
              your documents.
            </span>
          </p>
        </div>

        {/* Sample files placed directly under title & description on the left, with no background */}
        <div
          aria-label="Sample document selector"
          className="flex flex-wrap items-start justify-start gap-7 sm:gap-10"
        >
          {CHUNKING_DEMO_SAMPLES.map((sample) => {
            const isSelected = sample.id === activeSample.id;

            return (
              <button
                key={sample.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleSelectFile(sample.id)}
                className="group flex cursor-pointer flex-col items-center gap-2 bg-transparent p-0 text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus-ring"
              >
                <CanvasDocumentIcon fileId={sample.id} isSelected={isSelected} />
                <span
                  className={cn(
                    'text-xs transition-colors',
                    isSelected
                      ? 'font-semibold text-text underline decoration-blue-600 decoration-2 underline-offset-4'
                      : 'font-medium text-text-muted group-hover:text-text'
                  )}
                >
                  {sample.fileName}
                </span>
              </button>
            );
          })}
        </div>

        {/* Orbit Document Preview Card (matching Orbit app DocumentPreviewModal) */}
        <div className="overflow-hidden rounded-card border border-slate-200/90 bg-white shadow-card">
          <div>
            {/* Modal Title Bar */}
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <FileText className="h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
                <h3 className="truncate text-sm font-semibold text-slate-900">
                  {activeSample.fileName}
                </h3>
              </div>
              <span className="shrink-0 text-xs text-slate-400">Document Preview</span>
            </div>

            {/* Document Meta Row + Tabs */}
            <div className="space-y-3 border-b border-slate-200 px-5 py-3.5">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600">
                <span
                  className={cn(
                    'inline-block rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wider',
                    FORMAT_BADGE_CLASSES[activeSample.id]
                  )}
                >
                  {FILE_EXT_LABELS[activeSample.id]}
                </span>
                <span>
                  <strong className="font-semibold text-slate-800">Total Chunks:</strong>{' '}
                  {activeSample.totalChunks}
                </span>
                <span>
                  <strong className="font-semibold text-slate-800">Total Blocks:</strong>{' '}
                  {activeSample.totalBlocks}
                </span>
                <span>
                  <strong className="font-semibold text-slate-800">Total Tokens:</strong>{' '}
                  {activeSample.totalTokens}
                </span>
              </div>

              {/* View Mode Tabs (matching Orbit app) */}
              <div className="inline-flex flex-wrap gap-1.5" role="tablist" aria-label="Preview view mode">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'chunks'}
                  onClick={() => setActiveTab('chunks')}
                  className={cn(
                    'inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors',
                    activeTab === 'chunks'
                      ? 'border-blue-600 bg-blue-50 text-blue-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  )}
                >
                  <Target className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Indexed Chunks ({activeSample.totalChunks})</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'full'}
                  onClick={() => setActiveTab('full')}
                  className={cn(
                    'inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors',
                    activeTab === 'full'
                      ? 'border-blue-600 bg-blue-50 text-blue-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  )}
                >
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Full Document ({activeSample.totalBlocks})</span>
                </button>
              </div>
            </div>

            {/* Tab Content */}
            {activeTab === 'chunks' ? (
              <div className="grid grid-cols-1 divide-y divide-slate-200 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
                {/* Compact selectable chunk list */}
                <div
                  role="group"
                  aria-label="Indexed chunks"
                  className="space-y-2 bg-slate-50/50 p-4 lg:col-span-4"
                >
                  {activeSample.chunks.map((chunk) => {
                    const isChunkSelected = chunk.chunkIndex === activeChunk.chunkIndex;

                    return (
                      <button
                        key={chunk.chunkIndex}
                        type="button"
                        aria-pressed={isChunkSelected}
                        onClick={() => setSelectedChunkIndex(chunk.chunkIndex)}
                        className={cn(
                          'flex w-full cursor-pointer flex-col gap-1 rounded-lg border px-3.5 py-2.5 text-left transition-colors',
                          isChunkSelected
                            ? 'border-blue-500 bg-blue-50/80'
                            : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={cn(
                              'text-xs font-semibold tabular-data',
                              isChunkSelected ? 'text-blue-700' : 'text-slate-900'
                            )}
                          >
                            Chunk #{chunk.chunkIndex + 1}
                          </span>
                          <span className="font-mono text-[11px] text-slate-500 tabular-data">
                            ~{chunk.tokenCount} tokens
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-[11px] text-slate-600">
                            {chunk.locationLabel}
                          </span>
                          {chunk.hasRepeatedHeader ? (
                            <span className="inline-flex shrink-0 items-center gap-1 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-800">
                              <Repeat2 className="h-2.5 w-2.5" aria-hidden="true" />
                              Header
                            </span>
                          ) : null}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Selected Chunk Card (matching DocumentPreviewModal chunk card styling) */}
                <div className="p-4 sm:p-5 lg:col-span-8">
                  <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-[#f8fafc] p-3.5 sm:p-4">
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="font-semibold text-slate-900">
                        Chunk #{activeChunk.chunkIndex + 1}
                      </span>

                      {activeChunk.pageNumber !== null ? (
                        <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                          <BookOpen className="h-3 w-3" aria-hidden="true" />
                          Page {activeChunk.pageNumber}
                        </span>
                      ) : null}

                      <span className="text-slate-600">
                        {activeChunk.locationLabel}
                      </span>

                      {activeChunk.hasRepeatedHeader ? (
                        <span className="inline-flex items-center gap-1 rounded bg-amber-100 px-1.5 py-0.5 font-medium text-amber-900">
                          <Repeat2 className="h-3 w-3" aria-hidden="true" />
                          Repeated Header
                        </span>
                      ) : null}

                      <span className="ml-auto font-mono text-slate-500 tabular-data">
                        ~{activeChunk.tokenCount} tokens
                      </span>
                    </div>

                    <div className="max-h-[340px] overflow-y-auto rounded border border-slate-200 bg-white p-3.5">
                      {activeChunk.contextPrefix ? (
                        <div className="mb-2.5 border-b border-slate-100 pb-2 font-mono text-[11px] leading-relaxed text-blue-700">
                          <span className="whitespace-pre-wrap break-words">
                            {activeChunk.contextPrefix}
                          </span>
                        </div>
                      ) : null}

                      {activeChunk.repeatedHeader ? (
                        <div className="mb-2.5 rounded border border-amber-200 bg-amber-50 px-2.5 py-1.5 font-mono text-[11px] leading-relaxed text-amber-900">
                          <span className="whitespace-pre-wrap break-words">
                            {activeChunk.repeatedHeader}
                          </span>
                        </div>
                      ) : null}

                      <div
                        className={cn(
                          'whitespace-pre-wrap break-words text-slate-800',
                          displayMode === 'mono'
                            ? 'font-mono text-xs leading-relaxed'
                            : 'text-[13px] leading-[1.65]'
                        )}
                      >
                        {activeChunk.primaryContent}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* Full Document Tab (matching Orbit DocumentPreviewModal canonical blocks view) */
              <div className="max-h-[420px] space-y-3 overflow-y-auto px-5 py-4">
                {activeSample.blocks.map((block) =>
                  renderCanonicalBlock(block, handleJumpToChunk)
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
