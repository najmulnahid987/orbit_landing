import { CHUNKING_DEMO_SAMPLES, type DemoFileId } from '@/data/chunking-demo';

export type CanvasFileAccessMode = 'selected_documents' | 'all_kb_documents';
export type CanvasConnectionRole = 'standard' | 'prioritized';

export interface CanvasPoint2D {
  readonly x: number;
  readonly y: number;
}

export interface CanvasDemoDocument {
  readonly id: DemoFileId;
  readonly fileName: string;
  readonly formatLabel: string;
  readonly shortDescription: string;
  readonly totalChunks: number;
  readonly totalTokens: number;
  readonly position: CanvasPoint2D;
}

export interface CanvasConversationBranch {
  readonly id: string;
  readonly title: string;
  readonly isMain: boolean;
  readonly messageCount: number;
  readonly previewSummary: string;
}

export interface CanvasDemoBot {
  readonly id: string;
  readonly name: string;
  readonly roleLabel: string;
  readonly description: string;
  readonly systemPrompt: string;
  readonly responsePolicy: 'strict_kb_only' | 'balanced_kb_first';
  readonly modelLabel: string;
  readonly enabledTools: readonly string[];
  readonly fileAccessMode: CanvasFileAccessMode;
  readonly parentBotId: string | null;
  readonly parentBotNameSnapshot: string | null;
  readonly branchedAt: number | null;
  readonly accentColor: string;
  readonly position: CanvasPoint2D;
  readonly conversationBranches: readonly CanvasConversationBranch[];
}

export interface CanvasFileConnection {
  readonly id: string;
  readonly botId: string;
  readonly sourceId: DemoFileId;
  readonly role: CanvasConnectionRole;
}

export interface CanvasDemoState {
  readonly bots: readonly CanvasDemoBot[];
  readonly connections: readonly CanvasFileConnection[];
  readonly nextBranchSeq: number;
}

const DOC_POSITIONS: Record<DemoFileId, CanvasPoint2D> = {
  pdf: { x: -116, y: 8 },
  md: { x: 0, y: 8 },
  xlsx: { x: 116, y: 8 },
};

export const CANVAS_DEMO_DOCUMENTS: readonly CanvasDemoDocument[] = CHUNKING_DEMO_SAMPLES.map(
  (sample) => ({
    id: sample.id,
    fileName: sample.fileName,
    formatLabel: sample.formatLabel,
    shortDescription: sample.shortDescription,
    totalChunks: sample.totalChunks,
    totalTokens: sample.totalTokens,
    position: DOC_POSITIONS[sample.id],
  })
);

const BRANCH_ACCENT_PALETTE = [
  '#7c3aed',
  '#0284c7',
  '#e11d48',
  '#d97706',
  '#059669',
  '#4f6df0',
] as const;

const INITIAL_BOTS: readonly CanvasDemoBot[] = [
  {
    id: 'bot-alpha',
    name: 'Bot Alpha',
    roleLabel: 'Documentation specialist',
    description:
      'Answers product and setup questions using approved documentation and onboarding references.',
    systemPrompt:
      'Prioritize Product_Guide.pdf for user guidance and verify workspace defaults against System_Handbook.md.',
    responsePolicy: 'strict_kb_only',
    modelLabel: 'Claude Sonnet',
    enabledTools: ['search_knowledge_base', 'list_knowledge_documents'],
    fileAccessMode: 'selected_documents',
    parentBotId: null,
    parentBotNameSnapshot: null,
    branchedAt: null,
    accentColor: '#4f6df0',
    position: { x: -188, y: -120 },
    conversationBranches: [
      {
        id: 'main',
        title: 'Main Trunk',
        isMain: true,
        messageCount: 4,
        previewSummary:
          'Main conversation covering Knowledge Base isolation rules and local indexing workflow.',
      },
      {
        id: 'onboarding-follow-up',
        title: 'Onboarding Follow-up',
        isMain: false,
        messageCount: 2,
        previewSummary:
          'Alternate branch forked from the main thread to draft step-by-step workspace onboarding notes.',
      },
    ],
  },
  {
    id: 'bot-beta',
    name: 'Bot Beta',
    roleLabel: 'Operations and data analyst',
    description:
      'Analyzes regional workbook records alongside documented indexing thresholds.',
    systemPrompt:
      'Use Operations_Data.xlsx metrics first and cross-check configuration limits in System_Handbook.md.',
    responsePolicy: 'balanced_kb_first',
    modelLabel: 'GPT-4.1',
    enabledTools: ['search_knowledge_base'],
    fileAccessMode: 'selected_documents',
    parentBotId: null,
    parentBotNameSnapshot: null,
    branchedAt: null,
    accentColor: '#059669',
    position: { x: 188, y: -120 },
    conversationBranches: [
      {
        id: 'main',
        title: 'Main Trunk',
        isMain: true,
        messageCount: 3,
        previewSummary:
          'Reviews verified workload totals across facilities in Operations_Data.xlsx.',
      },
    ],
  },
  {
    id: 'bot-gamma',
    name: 'Bot Gamma',
    roleLabel: 'Workspace generalist',
    description:
      'Maintains broad visibility across all Knowledge Base documents while pinning key guides.',
    systemPrompt:
      'Synthesize across all available Knowledge Base files, giving extra priority to Product_Guide.pdf.',
    responsePolicy: 'balanced_kb_first',
    modelLabel: 'Gemini Flash',
    enabledTools: ['search_knowledge_base', 'list_knowledge_documents'],
    fileAccessMode: 'all_kb_documents',
    parentBotId: null,
    parentBotNameSnapshot: null,
    branchedAt: null,
    accentColor: '#d97706',
    position: { x: 0, y: 162 },
    conversationBranches: [
      {
        id: 'main',
        title: 'Main Trunk',
        isMain: true,
        messageCount: 2,
        previewSummary:
          'Cross-file summary thread drawing from guides, handbook tables, and operations data.',
      },
    ],
  },
];

const INITIAL_CONNECTIONS: readonly CanvasFileConnection[] = [
  {
    id: 'conn-alpha-pdf',
    botId: 'bot-alpha',
    sourceId: 'pdf',
    role: 'prioritized',
  },
  {
    id: 'conn-alpha-md',
    botId: 'bot-alpha',
    sourceId: 'md',
    role: 'standard',
  },
  {
    id: 'conn-beta-xlsx',
    botId: 'bot-beta',
    sourceId: 'xlsx',
    role: 'prioritized',
  },
  {
    id: 'conn-beta-md',
    botId: 'bot-beta',
    sourceId: 'md',
    role: 'standard',
  },
  {
    id: 'conn-gamma-pdf',
    botId: 'bot-gamma',
    sourceId: 'pdf',
    role: 'standard',
  },
];

export function createInitialCanvasDemoState(): CanvasDemoState {
  return {
    bots: INITIAL_BOTS.map((bot) => ({
      ...bot,
      enabledTools: [...bot.enabledTools],
      position: { ...bot.position },
      conversationBranches: bot.conversationBranches.map((branch) => ({ ...branch })),
    })),
    connections: INITIAL_CONNECTIONS.map((conn) => ({ ...conn })),
    nextBranchSeq: 1,
  };
}

export interface DocumentAccessResolution {
  readonly canAccess: boolean;
  readonly hasExplicitConnection: boolean;
  readonly connectionRole: CanvasConnectionRole | null;
  readonly via: 'prioritized_connection' | 'standard_connection' | 'all_kb_policy' | 'none';
}

export function resolveDocumentAccessForBot(
  bot: CanvasDemoBot,
  sourceId: DemoFileId,
  connections: readonly CanvasFileConnection[]
): DocumentAccessResolution {
  const explicit = connections.find(
    (conn) => conn.botId === bot.id && conn.sourceId === sourceId
  );

  if (bot.fileAccessMode === 'selected_documents') {
    if (!explicit) {
      return {
        canAccess: false,
        hasExplicitConnection: false,
        connectionRole: null,
        via: 'none',
      };
    }
    return {
      canAccess: true,
      hasExplicitConnection: true,
      connectionRole: explicit.role,
      via: explicit.role === 'prioritized' ? 'prioritized_connection' : 'standard_connection',
    };
  }

  // all_kb_documents: bot can retrieve all KB files regardless of explicit edges
  return {
    canAccess: true,
    hasExplicitConnection: Boolean(explicit),
    connectionRole: explicit ? explicit.role : null,
    via: explicit
      ? explicit.role === 'prioritized'
        ? 'prioritized_connection'
        : 'standard_connection'
      : 'all_kb_policy',
  };
}

export function getAccessibleDocumentIdsForBot(
  bot: CanvasDemoBot,
  documents: readonly CanvasDemoDocument[],
  connections: readonly CanvasFileConnection[]
): readonly DemoFileId[] {
  if (bot.fileAccessMode === 'all_kb_documents') {
    return documents.map((doc) => doc.id);
  }
  const connectedIds = new Set(
    connections.filter((conn) => conn.botId === bot.id).map((conn) => conn.sourceId)
  );
  return documents.filter((doc) => connectedIds.has(doc.id)).map((doc) => doc.id);
}

function clampCanvasCoordinate(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function computeChildPosition(
  parent: CanvasDemoBot,
  siblingCount: number,
  allBots: readonly CanvasDemoBot[]
): CanvasPoint2D {
  const center: CanvasPoint2D = { x: 0, y: 0 };
  const dx = parent.position.x - center.x;
  const dy = parent.position.y - center.y;
  const baseAngle = Math.atan2(dy, dx);

  const candidateOffsets: readonly CanvasPoint2D[] = [
    { x: Math.cos(baseAngle + 0.65) * 124, y: Math.sin(baseAngle + 0.65) * 96 },
    { x: Math.cos(baseAngle - 0.65) * 124, y: Math.sin(baseAngle - 0.65) * 96 },
    { x: -125, y: 84 },
    { x: 125, y: 84 },
    { x: 0, y: -96 },
  ];

  const offset = candidateOffsets[siblingCount % candidateOffsets.length];
  let x = clampCanvasCoordinate(parent.position.x + offset.x, -300, 300);
  let y = clampCanvasCoordinate(parent.position.y + offset.y, -190, 195);

  // Nudge gently if directly overlapping an existing node
  for (let step = 0; step < 4; step++) {
    const tooClose = allBots.some(
      (existing) => Math.hypot(existing.position.x - x, existing.position.y - y) < 68
    );
    if (!tooClose) break;
    x = clampCanvasCoordinate(x + (step % 2 === 0 ? 58 : -48), -300, 300);
    y = clampCanvasCoordinate(y + 44, -190, 195);
  }

  return { x: Math.round(x), y: Math.round(y) };
}

/**
 * Mirrors Orbit's BotManagerService.branchBot behavior:
 * - Inherits description, systemPrompt, responsePolicy, fileAccessMode, enabledTools, and modelLabel
 * - Copies parent's explicit file connections (preserving standard/prioritized roles)
 * - Records parentBotId & parentBotNameSnapshot
 * - Initializes a fresh canonical Main Trunk conversation (zero copied messages/branches/runs)
 */
export function branchCanvasBot(
  state: CanvasDemoState,
  parentBotId: string
): { readonly nextState: CanvasDemoState; readonly createdBot: CanvasDemoBot | null } {
  const parent = state.bots.find((b) => b.id === parentBotId);
  if (!parent) {
    return { nextState: state, createdBot: null };
  }

  const existingChildrenCount = state.bots.filter((b) => b.parentBotId === parent.id).length;
  const seq = state.nextBranchSeq;
  const childId = `${parent.id}-branch-${seq}`;
  const childName =
    existingChildrenCount === 0
      ? `${parent.name} Branch`
      : `${parent.name} Branch ${existingChildrenCount + 1}`;

  const childPosition = computeChildPosition(parent, existingChildrenCount, state.bots);
  const accentColor = BRANCH_ACCENT_PALETTE[(seq - 1) % BRANCH_ACCENT_PALETTE.length];

  const createdBot: CanvasDemoBot = {
    id: childId,
    name: childName,
    roleLabel: `Branched from ${parent.name}`,
    description: parent.description,
    systemPrompt: parent.systemPrompt,
    responsePolicy: parent.responsePolicy,
    modelLabel: parent.modelLabel,
    enabledTools: [...parent.enabledTools],
    fileAccessMode: parent.fileAccessMode,
    parentBotId: parent.id,
    parentBotNameSnapshot: parent.name,
    branchedAt: seq,
    accentColor,
    position: childPosition,
    conversationBranches: [
      {
        id: 'main',
        title: 'Main Trunk',
        isMain: true,
        messageCount: 0,
        previewSummary:
          'Fresh conversation started for this child bot — parent messages, memories, and runs are not copied.',
      },
    ],
  };

  // Copy explicit file connections (standard / prioritized preserved) cleanly for child
  const copiedConnections: CanvasFileConnection[] = state.connections
    .filter((conn) => conn.botId === parent.id)
    .map((conn) => ({
      id: `conn-${childId}-${conn.sourceId}`,
      botId: childId,
      sourceId: conn.sourceId,
      role: conn.role,
    }));

  return {
    nextState: {
      bots: [...state.bots, createdBot],
      connections: [...state.connections, ...copiedConnections],
      nextBranchSeq: seq + 1,
    },
    createdBot,
  };
}

export function connectBotFile(
  state: CanvasDemoState,
  botId: string,
  sourceId: DemoFileId
): CanvasDemoState {
  const already = state.connections.some(
    (conn) => conn.botId === botId && conn.sourceId === sourceId
  );
  if (already) return state;
  return {
    ...state,
    connections: [
      ...state.connections,
      {
        id: `conn-${botId}-${sourceId}`,
        botId,
        sourceId,
        role: 'standard',
      },
    ],
  };
}

export function toggleBotFileConnection(
  state: CanvasDemoState,
  botId: string,
  sourceId: DemoFileId
): CanvasDemoState {
  const existing = state.connections.find(
    (conn) => conn.botId === botId && conn.sourceId === sourceId
  );

  if (existing) {
    return {
      ...state,
      connections: state.connections.filter((conn) => conn.id !== existing.id),
    };
  }

  return {
    ...state,
    connections: [
      ...state.connections,
      {
        id: `conn-${botId}-${sourceId}`,
        botId,
        sourceId,
        role: 'standard',
      },
    ],
  };
}

export function toggleBotFileConnectionRole(
  state: CanvasDemoState,
  botId: string,
  sourceId: DemoFileId
): CanvasDemoState {
  return {
    ...state,
    connections: state.connections.map((conn) =>
      conn.botId === botId && conn.sourceId === sourceId
        ? {
            ...conn,
            role: conn.role === 'prioritized' ? 'standard' : 'prioritized',
          }
        : conn
    ),
  };
}

export function setBotFileAccessMode(
  state: CanvasDemoState,
  botId: string,
  mode: CanvasFileAccessMode
): CanvasDemoState {
  return {
    ...state,
    bots: state.bots.map((bot) =>
      bot.id === botId ? { ...bot, fileAccessMode: mode } : bot
    ),
  };
}
