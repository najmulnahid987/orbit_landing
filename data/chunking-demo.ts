/**
 * Precomputed Chunking Demonstration Data
 *
 * Provenance: Generated directly by executing the Orbit Electron application's real
 * extraction, UniversalDocument conversion, and format-aware chunking pipeline offline:
 * - Extractors: PdfExtractor / PdfExtractorAdapter (unpdf), MarkdownExtractorAdapter, XlsxExtractor
 * - IR Conversion: documentExtractionResultToUniversalDocument
 * - Chunker Engine: UniversalDocumentChunker (PdfChunker, MarkdownChunker + HeadingContextTracker, SpreadsheetChunker)
 * - Token Counter: Script-aware offline TokenEstimator (script-aware-v1)
 * - Settings Used: chunkTargetTokens = 500, chunkOverlapTokens = 50, chunkerVersion = '1.0.0'
 *
 * All chunk boundaries, token counts, structural labels, repeated table headers, and
 * extracted text strings reflect unmodified outputs of Orbit's deterministic pipeline.
 */

export type DemoFileId = 'pdf' | 'md' | 'xlsx';

export interface DemoStructureNode {
  readonly id: string;
  readonly label: string;
  readonly detail: string;
  readonly kind: 'page' | 'heading' | 'table' | 'code' | 'sheet';
  readonly chunkIndices: readonly number[];
}

export interface DemoChunk {
  readonly chunkIndex: number;
  readonly title: string;
  readonly contentTypeLabel: string;
  readonly contentRole: string;
  readonly locationLabel: string;
  readonly tokenCount: number;
  readonly content: string;
  readonly contextPrefix: string | null;
  readonly repeatedHeader: string | null;
  readonly primaryContent: string;
  readonly headingBreadcrumb: readonly string[] | null;
  readonly pageNumber: number | null;
  readonly sheetName: string | null;
  readonly rowRange: { readonly start: number; readonly end: number } | null;
  readonly hasRepeatedHeader: boolean;
  readonly hasContextPrefix: boolean;
  readonly splitRuleNote: string;
}

export interface DemoPreviewBlock {
  readonly orderIndex: number;
  readonly type: string;
  readonly text: string;
  readonly level: number | null;
  readonly ordered: boolean | null;
  readonly items: readonly string[] | null;
  readonly headers: readonly string[] | null;
  readonly rows: readonly (readonly string[])[] | null;
  readonly language: string | null;
  readonly code: string | null;
  readonly locationText: string | null;
  readonly chunkIndices: readonly number[];
}

export interface DemoDocumentSample {
  readonly id: DemoFileId;
  readonly fileName: string;
  readonly formatLabel: string;
  readonly shortDescription: string;
  readonly strategyLabel: string;
  readonly totalChunks: number;
  readonly totalBlocks: number;
  readonly totalTokens: number;
  readonly blocks: readonly DemoPreviewBlock[];
  readonly structureNodes: readonly DemoStructureNode[];
  readonly chunks: readonly DemoChunk[];
}

export const CHUNKING_DEMO_SETTINGS = {
  chunkTargetTokens: 500,
  chunkOverlapTokens: 50,
  chunkerVersion: '1.0.0',
} as const;

export const CHUNKING_DEMO_SAMPLES: readonly DemoDocumentSample[] = [
  {
    "id": "pdf",
    "fileName": "Product_Guide.pdf",
    "formatLabel": "PDF Document",
    "shortDescription": "3 physical pages split at page breaks and paragraph limits.",
    "strategyLabel": "Page-aware PDF chunking (PdfChunker)",
    "totalChunks": 4,
    "totalBlocks": 21,
    "totalTokens": 816,
    "blocks": [
      {
        "orderIndex": 0,
        "type": "heading",
        "text": "Orbit Product Guide",
        "level": 1,
        "ordered": null,
        "items": null,
        "headers": null,
        "rows": null,
        "language": null,
        "code": null,
        "locationText": "Page 1",
        "chunkIndices": [
          0
        ]
      },
      {
        "orderIndex": 1,
        "type": "heading",
        "text": "1. Knowledge Base Workspace",
        "level": 2,
        "ordered": null,
        "items": null,
        "headers": null,
        "rows": null,
        "language": null,
        "code": null,
        "locationText": "Page 1",
        "chunkIndices": [
          0
        ]
      },
      {
        "orderIndex": 2,
        "type": "paragraph",
        "text": "Orbit organizes local files into isolated Knowledge Bases on your computer. Each Knowledge Base owns an independent document collection and search index.",
        "level": null,
        "ordered": null,
        "items": null,
        "headers": null,
        "rows": null,
        "language": null,
        "code": null,
        "locationText": "Page 1",
        "chunkIndices": [
          0
        ]
      },
      {
        "orderIndex": 3,
        "type": "paragraph",
        "text": "Bots created inside a workspace share access only to its own indexed sources. Documents stored in another Knowledge Base stay strictly separated by policy.",
        "level": null,
        "ordered": null,
        "items": null,
        "headers": null,
        "rows": null,
        "language": null,
        "code": null,
        "locationText": "Page 1",
        "chunkIndices": [
          0
        ]
      },
      {
        "orderIndex": 4,
        "type": "page_boundary",
        "text": "--- Page 2 ---",
        "level": null,
        "ordered": null,
        "items": null,
        "headers": null,
        "rows": null,
        "language": null,
        "code": null,
        "locationText": "Page 2",
        "chunkIndices": []
      },
      {
        "orderIndex": 5,
        "type": "heading",
        "text": "2. Local Processing and Token Budgeting",
        "level": 2,
        "ordered": null,
        "items": null,
        "headers": null,
        "rows": null,
        "language": null,
        "code": null,
        "locationText": "Page 2",
        "chunkIndices": [
          1
        ]
      },
      {
        "orderIndex": 6,
        "type": "paragraph",
        "text": "Before any AI prompt runs, Orbit inspects file headers and decodes text offline. Born-digital PDF pages preserve coordinate geometry to reconstruct reading order. Multiple columns, section titles, and running lines are organized deterministically.",
        "level": null,
        "ordered": null,
        "items": null,
        "headers": null,
        "rows": null,
        "language": null,
        "code": null,
        "locationText": "Page 2",
        "chunkIndices": [
          1
        ]
      },
      {
        "orderIndex": 7,
        "type": "paragraph",
        "text": "When a single PDF page contains dense narrative text, Orbit measures tokens locally. Our offline estimator evaluates Latin prose, Unicode scripts, symbols, and spaces. Chunks grow up to the five-hundred-token target before splitting cleanly at breaks.",
        "level": null,
        "ordered": null,
        "items": null,
        "headers": null,
        "rows": null,
        "language": null,
        "code": null,
        "locationText": "Page 2",
        "chunkIndices": [
          1
        ]
      },
      {
        "orderIndex": 8,
        "type": "paragraph",
        "text": "Paragraph breaks take priority over sentence endings, line breaks, and word gaps. A short fifty-token overlap preserves continuity when one long block splits in two. Every generated chunk keeps its physical one-based page number in database metadata.",
        "level": null,
        "ordered": null,
        "items": null,
        "headers": null,
        "rows": null,
        "language": null,
        "code": null,
        "locationText": "Page 2",
        "chunkIndices": [
          1
        ]
      },
      {
        "orderIndex": 9,
        "type": "paragraph",
        "text": "Content from page two is never merged into chunks originating on page one or three. By preserving physical page boundaries, Orbit prevents ambiguous citation drift later. If a page contains tables alongside prose, table rows are split separately by row.",
        "level": null,
        "ordered": null,
        "items": null,
        "headers": null,
        "rows": null,
        "language": null,
        "code": null,
        "locationText": "Page 2",
        "chunkIndices": [
          1
        ]
      },
      {
        "orderIndex": 10,
        "type": "paragraph",
        "text": "During ingestion, each block is accounted for inside a preservation validation gate. Validated chunks are saved transactionally inside SQLite and indexed with FTS5. All extraction and indexing completes locally without spending cloud model credits.",
        "level": null,
        "ordered": null,
        "items": null,
        "headers": null,
        "rows": null,
        "language": null,
        "code": null,
        "locationText": "Page 2",
        "chunkIndices": [
          1
        ]
      },
      {
        "orderIndex": 11,
        "type": "paragraph",
        "text": "Users can reindex or inspect document blocks anytime straight from desktop storage. Original files remain untouched inside scoped directories using hashed identifiers. No background telemetry or remote document synchronization runs during import.",
        "level": null,
        "ordered": null,
        "items": null,
        "headers": null,
        "rows": null,
        "language": null,
        "code": null,
        "locationText": "Page 2",
        "chunkIndices": [
          1
        ]
      },
      {
        "orderIndex": 12,
        "type": "paragraph",
        "text": "Section headings detected via font size help highlight structural hierarchy cleanly. Short paragraphs on the same physical page are grouped cleanly up to target budget. When blocks push a page over budget, Orbit flushes pending blocks before continuing.",
        "level": null,
        "ordered": null,
        "items": null,
        "headers": null,
        "rows": null,
        "language": null,
        "code": null,
        "locationText": "Page 2",
        "chunkIndices": [
          1
        ]
      },
      {
        "orderIndex": 13,
        "type": "paragraph",
        "text": "This guarantees every retrieved excerpt remains concise, complete, and page-traceable.",
        "level": null,
        "ordered": null,
        "items": null,
        "headers": null,
        "rows": null,
        "language": null,
        "code": null,
        "locationText": "Page 2",
        "chunkIndices": [
          1
        ]
      },
      {
        "orderIndex": 14,
        "type": "paragraph",
        "text": "Additional paragraphs extend page two further so the second page clearly crosses the five-hundred-token limit and emits a dedicated second chunk still anchored to page two. Readers can verify how page-two blocks never spill onto page one or page three chunks.",
        "level": null,
        "ordered": null,
        "items": null,
        "headers": null,
        "rows": null,
        "language": null,
        "code": null,
        "locationText": "Page 2",
        "chunkIndices": [
          2
        ]
      },
      {
        "orderIndex": 15,
        "type": "paragraph",
        "text": "Each chunk carries exact provenance coordinates linking back to extracted document blocks. Only matching chunks are retrieved during chat so prompt windows stay lean and fast. This structured approach avoids brute-force sliding cuts across unrelated document pages.",
        "level": null,
        "ordered": null,
        "items": null,
        "headers": null,
        "rows": null,
        "language": null,
        "code": null,
        "locationText": "Page 2",
        "chunkIndices": [
          2
        ]
      },
      {
        "orderIndex": 16,
        "type": "paragraph",
        "text": "Every block on page two stays strictly bound to its source page in the SQLite index. Consistent local tokenization keeps model budgets predictable across providers.",
        "level": null,
        "ordered": null,
        "items": null,
        "headers": null,
        "rows": null,
        "language": null,
        "code": null,
        "locationText": "Page 2",
        "chunkIndices": [
          2
        ]
      },
      {
        "orderIndex": 17,
        "type": "page_boundary",
        "text": "--- Page 3 ---",
        "level": null,
        "ordered": null,
        "items": null,
        "headers": null,
        "rows": null,
        "language": null,
        "code": null,
        "locationText": "Page 3",
        "chunkIndices": []
      },
      {
        "orderIndex": 18,
        "type": "heading",
        "text": "3. Search and Verified Citations",
        "level": 2,
        "ordered": null,
        "items": null,
        "headers": null,
        "rows": null,
        "language": null,
        "code": null,
        "locationText": "Page 3",
        "chunkIndices": [
          3
        ]
      },
      {
        "orderIndex": 19,
        "type": "paragraph",
        "text": "When a user asks a question, Orbit runs an offline FTS5 search across ready chunks. Top-ranked chunks are wrapped in delimited context blocks together with page labels.",
        "level": null,
        "ordered": null,
        "items": null,
        "headers": null,
        "rows": null,
        "language": null,
        "code": null,
        "locationText": "Page 3",
        "chunkIndices": [
          3
        ]
      },
      {
        "orderIndex": 20,
        "type": "paragraph",
        "text": "Bots cite the exact filename and page number without receiving the entire document.",
        "level": null,
        "ordered": null,
        "items": null,
        "headers": null,
        "rows": null,
        "language": null,
        "code": null,
        "locationText": "Page 3",
        "chunkIndices": [
          3
        ]
      }
    ],
    "structureNodes": [
      {
        "id": "pdf-page-1",
        "label": "Page 1",
        "detail": "Orbit Product Guide · 1. Knowledge Base Workspace (4 blocks)",
        "kind": "page",
        "chunkIndices": [
          0
        ]
      },
      {
        "id": "pdf-page-2",
        "label": "Page 2",
        "detail": "2. Local Processing and Token Budgeting (12 blocks across 653 tokens)",
        "kind": "page",
        "chunkIndices": [
          1,
          2
        ]
      },
      {
        "id": "pdf-page-3",
        "label": "Page 3",
        "detail": "3. Search and Verified Citations (3 blocks)",
        "kind": "page",
        "chunkIndices": [
          3
        ]
      }
    ],
    "chunks": [
      {
        "chunkIndex": 0,
        "title": "Page 1 · Knowledge Base Workspace",
        "contentTypeLabel": "Pages & Prose",
        "contentRole": "body",
        "locationLabel": "Page 1",
        "tokenCount": 90,
        "content": "Orbit Product Guide\n\n1. Knowledge Base Workspace\n\nOrbit organizes local files into isolated Knowledge Bases on your computer. Each Knowledge Base owns an independent document collection and search index.\n\nBots created inside a workspace share access only to its own indexed sources. Documents stored in another Knowledge Base stay strictly separated by policy.",
        "contextPrefix": null,
        "repeatedHeader": null,
        "primaryContent": "Orbit Product Guide\n\n1. Knowledge Base Workspace\n\nOrbit organizes local files into isolated Knowledge Bases on your computer. Each Knowledge Base owns an independent document collection and search index.\n\nBots created inside a workspace share access only to its own indexed sources. Documents stored in another Knowledge Base stay strictly separated by policy.",
        "headingBreadcrumb": null,
        "pageNumber": 1,
        "sheetName": null,
        "rowRange": null,
        "hasRepeatedHeader": false,
        "hasContextPrefix": false,
        "splitRuleNote": "Isolated inside Page 1 boundary; never merged with Page 2."
      },
      {
        "chunkIndex": 1,
        "title": "Page 2 · Processing & Token Budgeting (Part 1)",
        "contentTypeLabel": "Pages & Prose",
        "contentRole": "body",
        "locationLabel": "Page 2",
        "tokenCount": 480,
        "content": "2. Local Processing and Token Budgeting\n\nBefore any AI prompt runs, Orbit inspects file headers and decodes text offline. Born-digital PDF pages preserve coordinate geometry to reconstruct reading order. Multiple columns, section titles, and running lines are organized deterministically.\n\nWhen a single PDF page contains dense narrative text, Orbit measures tokens locally. Our offline estimator evaluates Latin prose, Unicode scripts, symbols, and spaces. Chunks grow up to the five-hundred-token target before splitting cleanly at breaks.\n\nParagraph breaks take priority over sentence endings, line breaks, and word gaps. A short fifty-token overlap preserves continuity when one long block splits in two. Every generated chunk keeps its physical one-based page number in database metadata.\n\nContent from page two is never merged into chunks originating on page one or three. By preserving physical page boundaries, Orbit prevents ambiguous citation drift later. If a page contains tables alongside prose, table rows are split separately by row.\n\nDuring ingestion, each block is accounted for inside a preservation validation gate. Validated chunks are saved transactionally inside SQLite and indexed with FTS5. All extraction and indexing completes locally without spending cloud model credits.\n\nUsers can reindex or inspect document blocks anytime straight from desktop storage. Original files remain untouched inside scoped directories using hashed identifiers. No background telemetry or remote document synchronization runs during import.\n\nSection headings detected via font size help highlight structural hierarchy cleanly. Short paragraphs on the same physical page are grouped cleanly up to target budget. When blocks push a page over budget, Orbit flushes pending blocks before continuing.\n\nThis guarantees every retrieved excerpt remains concise, complete, and page-traceable.",
        "contextPrefix": null,
        "repeatedHeader": null,
        "primaryContent": "2. Local Processing and Token Budgeting\n\nBefore any AI prompt runs, Orbit inspects file headers and decodes text offline. Born-digital PDF pages preserve coordinate geometry to reconstruct reading order. Multiple columns, section titles, and running lines are organized deterministically.\n\nWhen a single PDF page contains dense narrative text, Orbit measures tokens locally. Our offline estimator evaluates Latin prose, Unicode scripts, symbols, and spaces. Chunks grow up to the five-hundred-token target before splitting cleanly at breaks.\n\nParagraph breaks take priority over sentence endings, line breaks, and word gaps. A short fifty-token overlap preserves continuity when one long block splits in two. Every generated chunk keeps its physical one-based page number in database metadata.\n\nContent from page two is never merged into chunks originating on page one or three. By preserving physical page boundaries, Orbit prevents ambiguous citation drift later. If a page contains tables alongside prose, table rows are split separately by row.\n\nDuring ingestion, each block is accounted for inside a preservation validation gate. Validated chunks are saved transactionally inside SQLite and indexed with FTS5. All extraction and indexing completes locally without spending cloud model credits.\n\nUsers can reindex or inspect document blocks anytime straight from desktop storage. Original files remain untouched inside scoped directories using hashed identifiers. No background telemetry or remote document synchronization runs during import.\n\nSection headings detected via font size help highlight structural hierarchy cleanly. Short paragraphs on the same physical page are grouped cleanly up to target budget. When blocks push a page over budget, Orbit flushes pending blocks before continuing.\n\nThis guarantees every retrieved excerpt remains concise, complete, and page-traceable.",
        "headingBreadcrumb": null,
        "pageNumber": 2,
        "sheetName": null,
        "rowRange": null,
        "hasRepeatedHeader": false,
        "hasContextPrefix": false,
        "splitRuleNote": "Flushed at 480 tokens before exceeding the 500-token budget on Page 2."
      },
      {
        "chunkIndex": 2,
        "title": "Page 2 · Processing & Token Budgeting (Part 2)",
        "contentTypeLabel": "Pages & Prose",
        "contentRole": "body",
        "locationLabel": "Page 2",
        "tokenCount": 173,
        "content": "Additional paragraphs extend page two further so the second page clearly crosses the five-hundred-token limit and emits a dedicated second chunk still anchored to page two. Readers can verify how page-two blocks never spill onto page one or page three chunks.\n\nEach chunk carries exact provenance coordinates linking back to extracted document blocks. Only matching chunks are retrieved during chat so prompt windows stay lean and fast. This structured approach avoids brute-force sliding cuts across unrelated document pages.\n\nEvery block on page two stays strictly bound to its source page in the SQLite index. Consistent local tokenization keeps model budgets predictable across providers.",
        "contextPrefix": null,
        "repeatedHeader": null,
        "primaryContent": "Additional paragraphs extend page two further so the second page clearly crosses the five-hundred-token limit and emits a dedicated second chunk still anchored to page two. Readers can verify how page-two blocks never spill onto page one or page three chunks.\n\nEach chunk carries exact provenance coordinates linking back to extracted document blocks. Only matching chunks are retrieved during chat so prompt windows stay lean and fast. This structured approach avoids brute-force sliding cuts across unrelated document pages.\n\nEvery block on page two stays strictly bound to its source page in the SQLite index. Consistent local tokenization keeps model budgets predictable across providers.",
        "headingBreadcrumb": null,
        "pageNumber": 2,
        "sheetName": null,
        "rowRange": null,
        "hasRepeatedHeader": false,
        "hasContextPrefix": false,
        "splitRuleNote": "Emitted as Page 2 continuation at paragraph break; kept separate from Page 3."
      },
      {
        "chunkIndex": 3,
        "title": "Page 3 · Search & Verified Citations",
        "contentTypeLabel": "Pages & Prose",
        "contentRole": "body",
        "locationLabel": "Page 3",
        "tokenCount": 73,
        "content": "3. Search and Verified Citations\n\nWhen a user asks a question, Orbit runs an offline FTS5 search across ready chunks. Top-ranked chunks are wrapped in delimited context blocks together with page labels.\n\nBots cite the exact filename and page number without receiving the entire document.",
        "contextPrefix": null,
        "repeatedHeader": null,
        "primaryContent": "3. Search and Verified Citations\n\nWhen a user asks a question, Orbit runs an offline FTS5 search across ready chunks. Top-ranked chunks are wrapped in delimited context blocks together with page labels.\n\nBots cite the exact filename and page number without receiving the entire document.",
        "headingBreadcrumb": null,
        "pageNumber": 3,
        "sheetName": null,
        "rowRange": null,
        "hasRepeatedHeader": false,
        "hasContextPrefix": false,
        "splitRuleNote": "Isolated inside Page 3 boundary for exact page-level citations."
      }
    ]
  },
  {
    "id": "md",
    "fileName": "System_Handbook.md",
    "formatLabel": "Markdown",
    "shortDescription": "Headings, breadcrumbs, list items, table rows, and XML code block.",
    "strategyLabel": "Heading- & block-aware chunking (MarkdownChunker)",
    "totalChunks": 5,
    "totalBlocks": 9,
    "totalTokens": 429,
    "blocks": [
      {
        "orderIndex": 0,
        "type": "heading",
        "text": "System Handbook",
        "level": 1,
        "ordered": null,
        "items": null,
        "headers": null,
        "rows": null,
        "language": null,
        "code": null,
        "locationText": "Line 1",
        "chunkIndices": [
          0
        ]
      },
      {
        "orderIndex": 1,
        "type": "paragraph",
        "text": "Orbit stores documents inside isolated Knowledge Bases on your computer. Every bot belongs to one parent Knowledge Base and cannot read files from another workspace.",
        "level": null,
        "ordered": null,
        "items": null,
        "headers": null,
        "rows": null,
        "language": null,
        "code": null,
        "locationText": "Line 3",
        "chunkIndices": [
          0
        ]
      },
      {
        "orderIndex": 2,
        "type": "list",
        "text": "- Files are copied into scoped local storage using immutable identifiers.\n- Plaintext API keys stay outside document storage inside OS-encrypted credential stores.\n- Conversations remain private per bot even when bots share the same documents.",
        "level": null,
        "ordered": false,
        "items": [
          "Files are copied into scoped local storage using immutable identifiers.",
          "Plaintext API keys stay outside document storage inside OS-encrypted credential stores.",
          "Conversations remain private per bot even when bots share the same documents."
        ],
        "headers": null,
        "rows": null,
        "language": null,
        "code": null,
        "locationText": "Lines 5–7",
        "chunkIndices": [
          0
        ]
      },
      {
        "orderIndex": 3,
        "type": "heading",
        "text": "1. Indexing & Retrieval Parameters",
        "level": 2,
        "ordered": null,
        "items": null,
        "headers": null,
        "rows": null,
        "language": null,
        "code": null,
        "locationText": "Line 9",
        "chunkIndices": [
          1
        ]
      },
      {
        "orderIndex": 4,
        "type": "paragraph",
        "text": "Orbit applies deterministic offline defaults when chunking and indexing imported files.",
        "level": null,
        "ordered": null,
        "items": null,
        "headers": null,
        "rows": null,
        "language": null,
        "code": null,
        "locationText": "Line 11",
        "chunkIndices": [
          1
        ]
      },
      {
        "orderIndex": 5,
        "type": "table",
        "text": "| Setting | Default | Bounds | Purpose |\n| --- | --- | --- | --- |\n| chunkTargetTokens | 500 | 100 - 2000 | Target maximum tokens per chunk |\n| chunkOverlapTokens | 50 | 0 - 500 | Continuity overlap on oversized blocks |\n| maxPdfPages | 200 | 1 - 1000 | Maximum PDF pages accepted per file |\n| maxFileSizeBytes | 20 MiB | 1 - 100 MiB | Maximum source file upload size |",
        "level": null,
        "ordered": null,
        "items": null,
        "headers": [
          "Setting",
          "Default",
          "Bounds",
          "Purpose"
        ],
        "rows": [
          [
            "chunkTargetTokens",
            "500",
            "100 - 2000",
            "Target maximum tokens per chunk"
          ],
          [
            "chunkOverlapTokens",
            "50",
            "0 - 500",
            "Continuity overlap on oversized blocks"
          ],
          [
            "maxPdfPages",
            "200",
            "1 - 1000",
            "Maximum PDF pages accepted per file"
          ],
          [
            "maxFileSizeBytes",
            "20 MiB",
            "1 - 100 MiB",
            "Maximum source file upload size"
          ]
        ],
        "language": null,
        "code": null,
        "locationText": "Lines 13–18",
        "chunkIndices": [
          2
        ]
      },
      {
        "orderIndex": 6,
        "type": "heading",
        "text": "1.1 Delimited Context Envelope",
        "level": 3,
        "ordered": null,
        "items": null,
        "headers": null,
        "rows": null,
        "language": null,
        "code": null,
        "locationText": "Line 20",
        "chunkIndices": [
          3
        ]
      },
      {
        "orderIndex": 7,
        "type": "paragraph",
        "text": "Retrieved chunks are serialized with citation metadata before reaching a connected AI model.",
        "level": null,
        "ordered": null,
        "items": null,
        "headers": null,
        "rows": null,
        "language": null,
        "code": null,
        "locationText": "Line 22",
        "chunkIndices": [
          3
        ]
      },
      {
        "orderIndex": 8,
        "type": "code",
        "text": "```xml\n<retrieved_context>\n  [1] Product_Guide.pdf (Page 3)\n  Top-ranked chunks are wrapped in delimited context blocks together with page labels.\n</retrieved_context>\n```",
        "level": null,
        "ordered": null,
        "items": null,
        "headers": null,
        "rows": null,
        "language": "xml",
        "code": "<retrieved_context>\n  [1] Product_Guide.pdf (Page 3)\n  Top-ranked chunks are wrapped in delimited context blocks together with page labels.\n</retrieved_context>",
        "locationText": "Lines 24–29",
        "chunkIndices": [
          4
        ]
      }
    ],
    "structureNodes": [
      {
        "id": "md-h1",
        "label": "# System Handbook",
        "detail": "Intro paragraph + 3 workspace isolation bullets (Lines 1–7)",
        "kind": "heading",
        "chunkIndices": [
          0
        ]
      },
      {
        "id": "md-h2",
        "label": "## 1. Indexing & Retrieval Parameters",
        "detail": "Section overview prose (Lines 9–11)",
        "kind": "heading",
        "chunkIndices": [
          1
        ]
      },
      {
        "id": "md-table",
        "label": "GFM Pipe Table",
        "detail": "4 parameter rows & bounds preserved in one table block (Lines 13–18)",
        "kind": "table",
        "chunkIndices": [
          2
        ]
      },
      {
        "id": "md-h3",
        "label": "### 1.1 Delimited Context Envelope",
        "detail": "Subsection explanation prose (Lines 20–22)",
        "kind": "heading",
        "chunkIndices": [
          3
        ]
      },
      {
        "id": "md-code",
        "label": "Fenced Code Block (xml)",
        "detail": "<retrieved_context> example preserved verbatim (Lines 24–29)",
        "kind": "code",
        "chunkIndices": [
          4
        ]
      }
    ],
    "chunks": [
      {
        "chunkIndex": 0,
        "title": "System Handbook · Overview & Isolation Rules",
        "contentTypeLabel": "Heading & List",
        "contentRole": "body",
        "locationLabel": "System Handbook · Line 1",
        "tokenCount": 116,
        "content": "[Context: System Handbook]\n\nSystem Handbook\n\nOrbit stores documents inside isolated Knowledge Bases on your computer. Every bot belongs to one parent Knowledge Base and cannot read files from another workspace.\n\n- Files are copied into scoped local storage using immutable identifiers.\n- Plaintext API keys stay outside document storage inside OS-encrypted credential stores.\n- Conversations remain private per bot even when bots share the same documents.",
        "contextPrefix": "[Context: System Handbook]",
        "repeatedHeader": null,
        "primaryContent": "System Handbook\n\nOrbit stores documents inside isolated Knowledge Bases on your computer. Every bot belongs to one parent Knowledge Base and cannot read files from another workspace.\n\n- Files are copied into scoped local storage using immutable identifiers.\n- Plaintext API keys stay outside document storage inside OS-encrypted credential stores.\n- Conversations remain private per bot even when bots share the same documents.",
        "headingBreadcrumb": [
          "System Handbook"
        ],
        "pageNumber": null,
        "sheetName": null,
        "rowRange": null,
        "hasRepeatedHeader": false,
        "hasContextPrefix": true,
        "splitRuleNote": "Grouped H1 heading, intro paragraph, and bullet list under 500 tokens."
      },
      {
        "chunkIndex": 1,
        "title": "Section 1 · Indexing & Retrieval Intro",
        "contentTypeLabel": "Prose Section",
        "contentRole": "body",
        "locationLabel": "System Handbook > 1. Indexing & Retrieval Parameters · Line 9",
        "tokenCount": 50,
        "content": "[Context: System Handbook > 1. Indexing & Retrieval Parameters]\n\n1. Indexing & Retrieval Parameters\n\nOrbit applies deterministic offline defaults when chunking and indexing imported files.",
        "contextPrefix": "[Context: System Handbook > 1. Indexing & Retrieval Parameters]",
        "repeatedHeader": null,
        "primaryContent": "1. Indexing & Retrieval Parameters\n\nOrbit applies deterministic offline defaults when chunking and indexing imported files.",
        "headingBreadcrumb": [
          "System Handbook",
          "1. Indexing & Retrieval Parameters"
        ],
        "pageNumber": null,
        "sheetName": null,
        "rowRange": null,
        "hasRepeatedHeader": false,
        "hasContextPrefix": true,
        "splitRuleNote": "Started fresh chunk on Section 1 heading transition with parent breadcrumb."
      },
      {
        "chunkIndex": 2,
        "title": "Section 1 · Settings Reference Table",
        "contentTypeLabel": "Markdown Table",
        "contentRole": "table",
        "locationLabel": "System Handbook > 1. Indexing & Retrieval Parameters · Lines 13–18",
        "tokenCount": 126,
        "content": "[Context: System Handbook > 1. Indexing & Retrieval Parameters]\n\n| Setting | Default | Bounds | Purpose |\n| --- | --- | --- | --- |\n| chunkTargetTokens | 500 | 100 - 2000 | Target maximum tokens per chunk |\n| chunkOverlapTokens | 50 | 0 - 500 | Continuity overlap on oversized blocks |\n| maxPdfPages | 200 | 1 - 1000 | Maximum PDF pages accepted per file |\n| maxFileSizeBytes | 20 MiB | 1 - 100 MiB | Maximum source file upload size |",
        "contextPrefix": "[Context: System Handbook > 1. Indexing & Retrieval Parameters]",
        "repeatedHeader": null,
        "primaryContent": "| Setting | Default | Bounds | Purpose |\n| --- | --- | --- | --- |\n| chunkTargetTokens | 500 | 100 - 2000 | Target maximum tokens per chunk |\n| chunkOverlapTokens | 50 | 0 - 500 | Continuity overlap on oversized blocks |\n| maxPdfPages | 200 | 1 - 1000 | Maximum PDF pages accepted per file |\n| maxFileSizeBytes | 20 MiB | 1 - 100 MiB | Maximum source file upload size |",
        "headingBreadcrumb": [
          "System Handbook",
          "1. Indexing & Retrieval Parameters"
        ],
        "pageNumber": null,
        "sheetName": null,
        "rowRange": null,
        "hasRepeatedHeader": false,
        "hasContextPrefix": true,
        "splitRuleNote": "Extracted pipe table separately while preserving parent section breadcrumb."
      },
      {
        "chunkIndex": 3,
        "title": "Section 1.1 · Delimited Context Envelope",
        "contentTypeLabel": "Prose Subsection",
        "contentRole": "body",
        "locationLabel": "1. Indexing & Retrieval Parameters > 1.1 Delimited Context Envelope · Line 20",
        "tokenCount": 59,
        "content": "[Context: System Handbook > 1. Indexing & Retrieval Parameters > 1.1 Delimited Context Envelope]\n\n1.1 Delimited Context Envelope\n\nRetrieved chunks are serialized with citation metadata before reaching a connected AI model.",
        "contextPrefix": "[Context: System Handbook > 1. Indexing & Retrieval Parameters > 1.1 Delimited Context Envelope]",
        "repeatedHeader": null,
        "primaryContent": "1.1 Delimited Context Envelope\n\nRetrieved chunks are serialized with citation metadata before reaching a connected AI model.",
        "headingBreadcrumb": [
          "System Handbook",
          "1. Indexing & Retrieval Parameters",
          "1.1 Delimited Context Envelope"
        ],
        "pageNumber": null,
        "sheetName": null,
        "rowRange": null,
        "hasRepeatedHeader": false,
        "hasContextPrefix": true,
        "splitRuleNote": "Flushed at Section 1.1 subheading change with cumulative breadcrumb path."
      },
      {
        "chunkIndex": 4,
        "title": "Section 1.1 · Context Envelope XML Example",
        "contentTypeLabel": "Code Block (XML)",
        "contentRole": "code",
        "locationLabel": "1. Indexing & Retrieval Parameters > 1.1 Delimited Context Envelope · Lines 24–29",
        "tokenCount": 78,
        "content": "[Context: System Handbook > 1. Indexing & Retrieval Parameters > 1.1 Delimited Context Envelope]\n\n```xml\n<retrieved_context>\n  [1] Product_Guide.pdf (Page 3)\n  Top-ranked chunks are wrapped in delimited context blocks together with page labels.\n</retrieved_context>\n```",
        "contextPrefix": "[Context: System Handbook > 1. Indexing & Retrieval Parameters > 1.1 Delimited Context Envelope]",
        "repeatedHeader": null,
        "primaryContent": "```xml\n<retrieved_context>\n  [1] Product_Guide.pdf (Page 3)\n  Top-ranked chunks are wrapped in delimited context blocks together with page labels.\n</retrieved_context>\n```",
        "headingBreadcrumb": [
          "System Handbook",
          "1. Indexing & Retrieval Parameters",
          "1.1 Delimited Context Envelope"
        ],
        "pageNumber": null,
        "sheetName": null,
        "rowRange": null,
        "hasRepeatedHeader": false,
        "hasContextPrefix": true,
        "splitRuleNote": "Kept fenced XML code block intact under full three-level heading path."
      }
    ]
  },
  {
    "id": "xlsx",
    "fileName": "Operations_Data.xlsx",
    "formatLabel": "Excel Workbook",
    "shortDescription": "2 worksheets with cell coordinates and repeated column headers.",
    "strategyLabel": "Sheet- & row-aware chunking (SpreadsheetChunker)",
    "totalChunks": 3,
    "totalBlocks": 4,
    "totalTokens": 941,
    "blocks": [
      {
        "orderIndex": 0,
        "type": "sheet_boundary",
        "text": "Sheet: Executive_Summary",
        "level": null,
        "ordered": null,
        "items": null,
        "headers": null,
        "rows": null,
        "language": null,
        "code": null,
        "locationText": "Sheet: Executive_Summary",
        "chunkIndices": []
      },
      {
        "orderIndex": 1,
        "type": "table",
        "text": "# Sheet: Executive_Summary (Sheet 1)\nRow 1 | A1: Batch_ID | B1: Facility | C1: Workload_Type | D1: Region | E1: Monthly_Units | F1: Verification_State\nRow 2 | A2: OP-201 | B2: North Hub | C2: Document Ingestion Queue | D2: US-East | E2: 1,420 files | F2: Verified\nRow 3 | A3: OP-202 | B3: North Hub | C3: PDF Layout Reconstruction | D3: US-East | E3: 980 files | F3: Verified\nRow 4 | A4: OP-203 | B4: Central Annex | C4: Markdown Structure Indexing | D4: US-Central | E4: 1,115 files | F4: Verified\nRow 5 | A5: OP-204 | B5: Central Annex | C5: Spreadsheet Coordinate Mapping | D5: US-Central | E5: 640 workbooks | F5: Verified\nRow 6 | A6: OP-205 | B6: West Studio | C6: Archive Preflight Validation | D6: US-West | E6: 890 packages | F6: Verified\nRow 7 | A7: OP-206 | B7: West Studio | C7: SQLite FTS5 Synchronization | D7: US-West | E7: 2,340 queries | F7: Verified\nRow 8 | A8: OP-207 | B8: Nordic Lab | C8: Multilingual Token Estimation | D8: EU-North | E8: 1,205 files | F8: Verified\nRow 9 | A9: OP-208 | B9: Nordic Lab | C9: Citation Location Resolution | D9: EU-North | E9: 1,760 lookups | F9: Verified\nRow 10 | A10: OP-209 | B10: Alpine Node | C10: Preservation Gate Audit | D10: EU-Central | E10: 910 checks | F10: Verified\nRow 11 | A11: OP-210 | B11: Alpine Node | C11: Context Budget Enforcement | D11: EU-Central | E11: 1,530 prompts | F11: Verified\nRow 12 | A12: OP-211 | B12: Pacific Desk | C12: Delimited Record Batching | D12: AP-East | E12: 780 tables | F12: Verified\nRow 13 | A13: OP-212 | B13: Pacific Desk | C13: Heading Breadcrumb Tracking | D13: AP-East | E13: 1,190 sections | F13: Verified\nRow 14 | A14: OP-213 | B14: Harbor Office | C14: Cross-KB Isolation Check | D14: AP-South | E14: 1,050 audits | F14: Verified\nRow 15 | A15: OP-214 | B15: Harbor Office | C15: Worker Process Extraction | D15: AP-South | E15: 845 jobs | F15: Verified\nRow 16 | A16: OP-215 | B16: Summit Annex | C16: Safe Context Serialization | D16: US-East | E16: 1,920 turns | F16: Verified\nRow 17 | A17: OP-216 | B17: Summit Annex | C17: Local Backup Integrity Check | D17: US-West | E17: 430 snapshots | F17: Verified\nRow 18 | A18: OP-217 | B18: River Station | C18: Schema Migration Verification | D18: EU-West | E18: 615 runs | F18: Verified\nRow 19 | A19: OP-218 | B19: River Station | C19: Permission Gate Audit | D19: EU-West | E19: 1,340 checks | F19: Verified",
        "level": null,
        "ordered": null,
        "items": null,
        "headers": [
          "Batch_ID",
          "Facility",
          "Workload_Type",
          "Region",
          "Monthly_Units",
          "Verification_State"
        ],
        "rows": [
          [
            "OP-201",
            "North Hub",
            "Document Ingestion Queue",
            "US-East",
            "1,420 files",
            "Verified"
          ],
          [
            "OP-202",
            "North Hub",
            "PDF Layout Reconstruction",
            "US-East",
            "980 files",
            "Verified"
          ],
          [
            "OP-203",
            "Central Annex",
            "Markdown Structure Indexing",
            "US-Central",
            "1,115 files",
            "Verified"
          ],
          [
            "OP-204",
            "Central Annex",
            "Spreadsheet Coordinate Mapping",
            "US-Central",
            "640 workbooks",
            "Verified"
          ],
          [
            "OP-205",
            "West Studio",
            "Archive Preflight Validation",
            "US-West",
            "890 packages",
            "Verified"
          ],
          [
            "OP-206",
            "West Studio",
            "SQLite FTS5 Synchronization",
            "US-West",
            "2,340 queries",
            "Verified"
          ],
          [
            "OP-207",
            "Nordic Lab",
            "Multilingual Token Estimation",
            "EU-North",
            "1,205 files",
            "Verified"
          ],
          [
            "OP-208",
            "Nordic Lab",
            "Citation Location Resolution",
            "EU-North",
            "1,760 lookups",
            "Verified"
          ],
          [
            "OP-209",
            "Alpine Node",
            "Preservation Gate Audit",
            "EU-Central",
            "910 checks",
            "Verified"
          ],
          [
            "OP-210",
            "Alpine Node",
            "Context Budget Enforcement",
            "EU-Central",
            "1,530 prompts",
            "Verified"
          ],
          [
            "OP-211",
            "Pacific Desk",
            "Delimited Record Batching",
            "AP-East",
            "780 tables",
            "Verified"
          ],
          [
            "OP-212",
            "Pacific Desk",
            "Heading Breadcrumb Tracking",
            "AP-East",
            "1,190 sections",
            "Verified"
          ],
          [
            "OP-213",
            "Harbor Office",
            "Cross-KB Isolation Check",
            "AP-South",
            "1,050 audits",
            "Verified"
          ],
          [
            "OP-214",
            "Harbor Office",
            "Worker Process Extraction",
            "AP-South",
            "845 jobs",
            "Verified"
          ],
          [
            "OP-215",
            "Summit Annex",
            "Safe Context Serialization",
            "US-East",
            "1,920 turns",
            "Verified"
          ],
          [
            "OP-216",
            "Summit Annex",
            "Local Backup Integrity Check",
            "US-West",
            "430 snapshots",
            "Verified"
          ],
          [
            "OP-217",
            "River Station",
            "Schema Migration Verification",
            "EU-West",
            "615 runs",
            "Verified"
          ],
          [
            "OP-218",
            "River Station",
            "Permission Gate Audit",
            "EU-West",
            "1,340 checks",
            "Verified"
          ]
        ],
        "language": null,
        "code": null,
        "locationText": "Sheet: Executive_Summary",
        "chunkIndices": [
          0,
          1
        ]
      },
      {
        "orderIndex": 2,
        "type": "sheet_boundary",
        "text": "Sheet: Department_Breakdown",
        "level": null,
        "ordered": null,
        "items": null,
        "headers": null,
        "rows": null,
        "language": null,
        "code": null,
        "locationText": "Sheet: Department_Breakdown",
        "chunkIndices": []
      },
      {
        "orderIndex": 3,
        "type": "table",
        "text": "# Sheet: Department_Breakdown (Sheet 2)\nRow 1 | A1: Team_Code | B1: Focus_Area | C1: Primary_Format | D1: Active_Sources | E1: Status\nRow 2 | A2: CORE-01 | B2: Workspace Ingestion | C2: PDF and Markdown | D2: 48 sources | E2: Active\nRow 3 | A3: CORE-02 | B3: Tabular Analytics | C3: XLSX and CSV | D3: 32 sources | E3: Active\nRow 4 | A4: SEC-04 | B4: Isolation Verification | C4: SQLite FTS5 Index | D4: 19 sources | E4: Verified\nRow 5 | A5: DOC-07 | B5: Reference Documentation | C5: HTML and Markdown | D5: 27 sources | E5: Active",
        "level": null,
        "ordered": null,
        "items": null,
        "headers": [
          "Team_Code",
          "Focus_Area",
          "Primary_Format",
          "Active_Sources",
          "Status"
        ],
        "rows": [
          [
            "CORE-01",
            "Workspace Ingestion",
            "PDF and Markdown",
            "48 sources",
            "Active"
          ],
          [
            "CORE-02",
            "Tabular Analytics",
            "XLSX and CSV",
            "32 sources",
            "Active"
          ],
          [
            "SEC-04",
            "Isolation Verification",
            "SQLite FTS5 Index",
            "19 sources",
            "Verified"
          ],
          [
            "DOC-07",
            "Reference Documentation",
            "HTML and Markdown",
            "27 sources",
            "Active"
          ]
        ],
        "language": null,
        "code": null,
        "locationText": "Sheet: Department_Breakdown",
        "chunkIndices": [
          2
        ]
      }
    ],
    "structureNodes": [
      {
        "id": "xlsx-sheet-1a",
        "label": "Sheet 1: Executive_Summary (Rows 1–13)",
        "detail": "Header row + first 12 records with A1–F13 cell coordinates",
        "kind": "sheet",
        "chunkIndices": [
          0
        ]
      },
      {
        "id": "xlsx-sheet-1b",
        "label": "Sheet 1: Executive_Summary (Rows 14–19)",
        "detail": "Continuation batch with Row 1 column headers automatically repeated",
        "kind": "table",
        "chunkIndices": [
          1
        ]
      },
      {
        "id": "xlsx-sheet-2",
        "label": "Sheet 2: Department_Breakdown (Rows 1–5)",
        "detail": "Isolated at worksheet boundary with A1–E5 cell coordinates",
        "kind": "sheet",
        "chunkIndices": [
          2
        ]
      }
    ],
    "chunks": [
      {
        "chunkIndex": 0,
        "title": "Executive_Summary · Rows 1–13",
        "contentTypeLabel": "Spreadsheet Table",
        "contentRole": "table",
        "locationLabel": "Executive_Summary · Rows 1–13",
        "tokenCount": 493,
        "content": "[Spreadsheet Context]\nWorksheet: Executive_Summary\nRows: 1–13\n\nRow 1 | A1: Batch_ID | B1: Facility | C1: Workload_Type | D1: Region | E1: Monthly_Units | F1: Verification_State\nRow 2 | A2: OP-201 | B2: North Hub | C2: Document Ingestion Queue | D2: US-East | E2: 1,420 files | F2: Verified\nRow 3 | A3: OP-202 | B3: North Hub | C3: PDF Layout Reconstruction | D3: US-East | E3: 980 files | F3: Verified\nRow 4 | A4: OP-203 | B4: Central Annex | C4: Markdown Structure Indexing | D4: US-Central | E4: 1,115 files | F4: Verified\nRow 5 | A5: OP-204 | B5: Central Annex | C5: Spreadsheet Coordinate Mapping | D5: US-Central | E5: 640 workbooks | F5: Verified\nRow 6 | A6: OP-205 | B6: West Studio | C6: Archive Preflight Validation | D6: US-West | E6: 890 packages | F6: Verified\nRow 7 | A7: OP-206 | B7: West Studio | C7: SQLite FTS5 Synchronization | D7: US-West | E7: 2,340 queries | F7: Verified\nRow 8 | A8: OP-207 | B8: Nordic Lab | C8: Multilingual Token Estimation | D8: EU-North | E8: 1,205 files | F8: Verified\nRow 9 | A9: OP-208 | B9: Nordic Lab | C9: Citation Location Resolution | D9: EU-North | E9: 1,760 lookups | F9: Verified\nRow 10 | A10: OP-209 | B10: Alpine Node | C10: Preservation Gate Audit | D10: EU-Central | E10: 910 checks | F10: Verified\nRow 11 | A11: OP-210 | B11: Alpine Node | C11: Context Budget Enforcement | D11: EU-Central | E11: 1,530 prompts | F11: Verified\nRow 12 | A12: OP-211 | B12: Pacific Desk | C12: Delimited Record Batching | D12: AP-East | E12: 780 tables | F12: Verified\nRow 13 | A13: OP-212 | B13: Pacific Desk | C13: Heading Breadcrumb Tracking | D13: AP-East | E13: 1,190 sections | F13: Verified",
        "contextPrefix": "[Spreadsheet Context]\nWorksheet: Executive_Summary\nRows: 1–13",
        "repeatedHeader": null,
        "primaryContent": "Row 1 | A1: Batch_ID | B1: Facility | C1: Workload_Type | D1: Region | E1: Monthly_Units | F1: Verification_State\nRow 2 | A2: OP-201 | B2: North Hub | C2: Document Ingestion Queue | D2: US-East | E2: 1,420 files | F2: Verified\nRow 3 | A3: OP-202 | B3: North Hub | C3: PDF Layout Reconstruction | D3: US-East | E3: 980 files | F3: Verified\nRow 4 | A4: OP-203 | B4: Central Annex | C4: Markdown Structure Indexing | D4: US-Central | E4: 1,115 files | F4: Verified\nRow 5 | A5: OP-204 | B5: Central Annex | C5: Spreadsheet Coordinate Mapping | D5: US-Central | E5: 640 workbooks | F5: Verified\nRow 6 | A6: OP-205 | B6: West Studio | C6: Archive Preflight Validation | D6: US-West | E6: 890 packages | F6: Verified\nRow 7 | A7: OP-206 | B7: West Studio | C7: SQLite FTS5 Synchronization | D7: US-West | E7: 2,340 queries | F7: Verified\nRow 8 | A8: OP-207 | B8: Nordic Lab | C8: Multilingual Token Estimation | D8: EU-North | E8: 1,205 files | F8: Verified\nRow 9 | A9: OP-208 | B9: Nordic Lab | C9: Citation Location Resolution | D9: EU-North | E9: 1,760 lookups | F9: Verified\nRow 10 | A10: OP-209 | B10: Alpine Node | C10: Preservation Gate Audit | D10: EU-Central | E10: 910 checks | F10: Verified\nRow 11 | A11: OP-210 | B11: Alpine Node | C11: Context Budget Enforcement | D11: EU-Central | E11: 1,530 prompts | F11: Verified\nRow 12 | A12: OP-211 | B12: Pacific Desk | C12: Delimited Record Batching | D12: AP-East | E12: 780 tables | F12: Verified\nRow 13 | A13: OP-212 | B13: Pacific Desk | C13: Heading Breadcrumb Tracking | D13: AP-East | E13: 1,190 sections | F13: Verified",
        "headingBreadcrumb": null,
        "pageNumber": null,
        "sheetName": "Executive_Summary",
        "rowRange": {
          "start": 1,
          "end": 13
        },
        "hasRepeatedHeader": false,
        "hasContextPrefix": true,
        "splitRuleNote": "Batched Rows 1–13 (493 tokens) cleanly at row boundary inside 500-token limit."
      },
      {
        "chunkIndex": 1,
        "title": "Executive_Summary · Rows 14–19 (Continued)",
        "contentTypeLabel": "Spreadsheet Table",
        "contentRole": "table",
        "locationLabel": "Executive_Summary · Rows 14–19",
        "tokenCount": 281,
        "content": "[Spreadsheet Context]\nWorksheet: Executive_Summary\nRows: 14–19\n\n[Table Header: A1: Batch_ID | B1: Facility | C1: Workload_Type | D1: Region | E1: Monthly_Units | F1: Verification_State]\nRow 14 | A14: OP-213 | B14: Harbor Office | C14: Cross-KB Isolation Check | D14: AP-South | E14: 1,050 audits | F14: Verified\nRow 15 | A15: OP-214 | B15: Harbor Office | C15: Worker Process Extraction | D15: AP-South | E15: 845 jobs | F15: Verified\nRow 16 | A16: OP-215 | B16: Summit Annex | C16: Safe Context Serialization | D16: US-East | E16: 1,920 turns | F16: Verified\nRow 17 | A17: OP-216 | B17: Summit Annex | C17: Local Backup Integrity Check | D17: US-West | E17: 430 snapshots | F17: Verified\nRow 18 | A18: OP-217 | B18: River Station | C18: Schema Migration Verification | D18: EU-West | E18: 615 runs | F18: Verified\nRow 19 | A19: OP-218 | B19: River Station | C19: Permission Gate Audit | D19: EU-West | E19: 1,340 checks | F19: Verified",
        "contextPrefix": "[Spreadsheet Context]\nWorksheet: Executive_Summary\nRows: 14–19",
        "repeatedHeader": "[Table Header: A1: Batch_ID | B1: Facility | C1: Workload_Type | D1: Region | E1: Monthly_Units | F1: Verification_State]",
        "primaryContent": "Row 14 | A14: OP-213 | B14: Harbor Office | C14: Cross-KB Isolation Check | D14: AP-South | E14: 1,050 audits | F14: Verified\nRow 15 | A15: OP-214 | B15: Harbor Office | C15: Worker Process Extraction | D15: AP-South | E15: 845 jobs | F15: Verified\nRow 16 | A16: OP-215 | B16: Summit Annex | C16: Safe Context Serialization | D16: US-East | E16: 1,920 turns | F16: Verified\nRow 17 | A17: OP-216 | B17: Summit Annex | C17: Local Backup Integrity Check | D17: US-West | E17: 430 snapshots | F17: Verified\nRow 18 | A18: OP-217 | B18: River Station | C18: Schema Migration Verification | D18: EU-West | E18: 615 runs | F18: Verified\nRow 19 | A19: OP-218 | B19: River Station | C19: Permission Gate Audit | D19: EU-West | E19: 1,340 checks | F19: Verified",
        "headingBreadcrumb": null,
        "pageNumber": null,
        "sheetName": "Executive_Summary",
        "rowRange": {
          "start": 14,
          "end": 19
        },
        "hasRepeatedHeader": true,
        "hasContextPrefix": true,
        "splitRuleNote": "Started continuation chunk and automatically repeated Row 1 column headers."
      },
      {
        "chunkIndex": 2,
        "title": "Department_Breakdown · Rows 1–5",
        "contentTypeLabel": "Spreadsheet Table",
        "contentRole": "table",
        "locationLabel": "Department_Breakdown · Rows 1–5",
        "tokenCount": 167,
        "content": "[Spreadsheet Context]\nWorksheet: Department_Breakdown\nRows: 1–5\n\nRow 1 | A1: Team_Code | B1: Focus_Area | C1: Primary_Format | D1: Active_Sources | E1: Status\nRow 2 | A2: CORE-01 | B2: Workspace Ingestion | C2: PDF and Markdown | D2: 48 sources | E2: Active\nRow 3 | A3: CORE-02 | B3: Tabular Analytics | C3: XLSX and CSV | D3: 32 sources | E3: Active\nRow 4 | A4: SEC-04 | B4: Isolation Verification | C4: SQLite FTS5 Index | D4: 19 sources | E4: Verified\nRow 5 | A5: DOC-07 | B5: Reference Documentation | C5: HTML and Markdown | D5: 27 sources | E5: Active",
        "contextPrefix": "[Spreadsheet Context]\nWorksheet: Department_Breakdown\nRows: 1–5",
        "repeatedHeader": null,
        "primaryContent": "Row 1 | A1: Team_Code | B1: Focus_Area | C1: Primary_Format | D1: Active_Sources | E1: Status\nRow 2 | A2: CORE-01 | B2: Workspace Ingestion | C2: PDF and Markdown | D2: 48 sources | E2: Active\nRow 3 | A3: CORE-02 | B3: Tabular Analytics | C3: XLSX and CSV | D3: 32 sources | E3: Active\nRow 4 | A4: SEC-04 | B4: Isolation Verification | C4: SQLite FTS5 Index | D4: 19 sources | E4: Verified\nRow 5 | A5: DOC-07 | B5: Reference Documentation | C5: HTML and Markdown | D5: 27 sources | E5: Active",
        "headingBreadcrumb": null,
        "pageNumber": null,
        "sheetName": "Department_Breakdown",
        "rowRange": {
          "start": 1,
          "end": 5
        },
        "hasRepeatedHeader": false,
        "hasContextPrefix": true,
        "splitRuleNote": "Switched at worksheet boundary to isolate Department_Breakdown cleanly."
      }
    ]
  }
] as const;
