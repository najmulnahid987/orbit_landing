'use client';

import {
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  CANVAS_DEMO_DOCUMENTS,
  type CanvasDemoBot,
  type CanvasDemoState,
  type CanvasPoint2D,
  branchCanvasBot,
  connectBotFile,
  createInitialCanvasDemoState,
} from '@/data/canvas-demo';
import type { DemoFileId } from '@/data/chunking-demo';
import './orbit-canvas.css';

interface ViewTransform {
  readonly x: number;
  readonly y: number;
  readonly k: number;
}

interface DragState {
  readonly nodeKey: string | null;
  readonly startClientX: number;
  readonly startClientY: number;
  readonly startViewX: number;
  readonly startViewY: number;
  readonly startNodeX: number;
  readonly startNodeY: number;
  moved: boolean;
}

interface ConnectDragState {
  readonly sourceId: DemoFileId;
  readonly startPt: CanvasPoint2D;
  readonly currentPt: CanvasPoint2D;
  readonly targetBotId: string | null;
}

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

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function truncateLabel(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  return `${text.slice(0, Math.max(1, maxLen - 1))}…`;
}

function shortenSegment(
  p1: CanvasPoint2D,
  p2: CanvasPoint2D,
  startPad: number,
  endPad: number
): { readonly x1: number; readonly y1: number; readonly x2: number; readonly y2: number } {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const dist = Math.hypot(dx, dy);
  if (dist <= startPad + endPad + 4) {
    return { x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y };
  }
  const ux = dx / dist;
  const uy = dy / dist;
  return {
    x1: p1.x + ux * startPad,
    y1: p1.y + uy * startPad,
    x2: p2.x - ux * endPad,
    y2: p2.y - uy * endPad,
  };
}

function centroid(pts: readonly CanvasPoint2D[]): CanvasPoint2D {
  if (pts.length === 0) return { x: 0, y: 0 };
  const sumX = pts.reduce((acc, p) => acc + p.x, 0);
  const sumY = pts.reduce((acc, p) => acc + p.y, 0);
  return { x: sumX / pts.length, y: sumY / pts.length };
}

function hullOf(pts: readonly CanvasPoint2D[]): CanvasPoint2D[] {
  if (pts.length < 3) return [...pts];
  const sorted = [...pts].sort((a, b) => a.x - b.x || a.y - b.y);
  const cross = (o: CanvasPoint2D, a: CanvasPoint2D, b: CanvasPoint2D): number =>
    (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);

  const lower: CanvasPoint2D[] = [];
  for (const p of sorted) {
    while (
      lower.length > 1 &&
      cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0
    ) {
      lower.pop();
    }
    lower.push(p);
  }

  const upper: CanvasPoint2D[] = [];
  for (let i = sorted.length - 1; i >= 0; i--) {
    const p = sorted[i];
    while (
      upper.length > 1 &&
      cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0
    ) {
      upper.pop();
    }
    upper.push(p);
  }

  return lower.slice(0, -1).concat(upper.slice(0, -1));
}

function computeFitView(
  pts: readonly CanvasPoint2D[],
  viewportW: number,
  viewportH: number
): ViewTransform {
  const availW = Math.max(240, viewportW);
  const availH = Math.max(240, viewportH);

  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  const x0 = Math.min(...xs) - 110;
  const x1 = Math.max(...xs) + 110;
  const y0 = Math.min(...ys) - 80;
  const y1 = Math.max(...ys) + 80;

  const k = clamp(Math.min(availW / (x1 - x0), availH / (y1 - y0), 1.15), 0.45, 2.2);
  const x = (availW - (x0 + x1) * k) / 2;
  const y = (availH - (y0 + y1) * k) / 2;
  return { x, y, k };
}

export function CanvasDemoSection() {
  const [canvasState, setCanvasState] = useState<CanvasDemoState>(() =>
    createInitialCanvasDemoState()
  );
  const [nodePositions, setNodePositions] = useState<Record<string, CanvasPoint2D>>({});
  const [selectedBotId, setSelectedBotId] = useState<string | null>(null);
  const [selectedFileId, setSelectedFileId] = useState<DemoFileId | null>(null);
  const [hoveredBotId, setHoveredBotId] = useState<string | null>(null);
  const [hoveredFileId, setHoveredFileId] = useState<DemoFileId | null>(null);

  const areaRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const connectDragRef = useRef<ConnectDragState | null>(null);
  const suppressNextClickRef = useRef<boolean>(false);

  const [view, setView] = useState<ViewTransform>({ x: 560, y: 230, k: 1 });
  const [connectDrag, setConnectDrag] = useState<ConnectDragState | null>(null);

  const botCoordById = useMemo(() => {
    const map = new Map<string, CanvasPoint2D>();
    for (const bot of canvasState.bots) {
      map.set(bot.id, nodePositions[bot.id] ?? bot.position);
    }
    return map;
  }, [canvasState.bots, nodePositions]);

  const docCoordById = useMemo(() => {
    const map = new Map<DemoFileId, CanvasPoint2D>();
    for (const doc of CANVAS_DEMO_DOCUMENTS) {
      map.set(doc.id, nodePositions[`doc:${doc.id}`] ?? doc.position);
    }
    return map;
  }, [nodePositions]);

  useEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    const fitCurrent = () => {
      if (el.clientWidth > 0 && el.clientHeight > 0) {
        const allPts = [
          ...Array.from(botCoordById.values()),
          ...Array.from(docCoordById.values()),
        ];
        setView(computeFitView(allPts, el.clientWidth, el.clientHeight));
      }
    };
    fitCurrent();
    const ro = new ResizeObserver(fitCurrent);
    ro.observe(el);
    return () => ro.disconnect();
  }, [botCoordById, docCoordById]);

  const botCoordsList = useMemo(
    () => canvasState.bots.map((b) => botCoordById.get(b.id) ?? b.position),
    [canvasState.bots, botCoordById]
  );

  const center = useMemo(() => centroid(botCoordsList), [botCoordsList]);
  const hub: CanvasPoint2D = useMemo(() => ({ x: center.x, y: center.y }), [center]);
  const hull = useMemo(() => hullOf(botCoordsList), [botCoordsList]);

  const hullPath = useMemo(() => {
    if (hull.length >= 3) {
      return `M${hull.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L')}Z`;
    }
    return '';
  }, [hull]);

  const focusBotId = hoveredBotId ?? selectedBotId;
  const focusFileId = hoveredFileId ?? (hoveredBotId ? null : selectedFileId);
  const hasFocus = Boolean(focusBotId || focusFileId);

  const connectedDocIdsForFocusBot = useMemo(() => {
    const ids = new Set<DemoFileId>();
    if (!focusBotId) return ids;
    for (const edge of canvasState.connections) {
      if (edge.botId === focusBotId) {
        ids.add(edge.sourceId);
      }
    }
    return ids;
  }, [focusBotId, canvasState.connections]);

  const lineageEdges = useMemo(() => {
    const edges: Array<{
      readonly id: string;
      readonly parentId: string;
      readonly childId: string;
      readonly color: string;
      readonly seg: { x1: number; y1: number; x2: number; y2: number };
    }> = [];
    for (const bot of canvasState.bots) {
      if (!bot.parentBotId || bot.parentBotId === bot.id) continue;
      const parentPt = botCoordById.get(bot.parentBotId);
      const childPt = botCoordById.get(bot.id);
      if (!parentPt || !childPt) continue;
      edges.push({
        id: `${bot.parentBotId}::${bot.id}`,
        parentId: bot.parentBotId,
        childId: bot.id,
        color: bot.accentColor,
        seg: shortenSegment(parentPt, childPt, 14, 17),
      });
    }
    return edges;
  }, [canvasState.bots, botCoordById]);

  const clientToCanvas = useCallback(
    (clientX: number, clientY: number): CanvasPoint2D => {
      const rect = svgRef.current?.getBoundingClientRect();
      const left = rect?.left ?? 0;
      const top = rect?.top ?? 0;
      return {
        x: (clientX - left - view.x) / view.k,
        y: (clientY - top - view.y) / view.k,
      };
    },
    [view.x, view.y, view.k]
  );

  const findTargetBotAt = useCallback(
    (clientX: number, clientY: number, canvasPt: CanvasPoint2D): string | null => {
      if (typeof document !== 'undefined' && typeof document.elementFromPoint === 'function') {
        const el = document.elementFromPoint(clientX, clientY);
        const hitBotId = el?.closest?.('[data-bot-id]')?.getAttribute('data-bot-id');
        if (hitBotId && botCoordById.has(hitBotId)) return hitBotId;
      }
      let bestId: string | null = null;
      let bestDist = 34;
      for (const [id, pt] of botCoordById.entries()) {
        const d = Math.hypot(canvasPt.x - pt.x, canvasPt.y - pt.y);
        if (d <= bestDist) {
          bestDist = d;
          bestId = id;
        }
      }
      return bestId;
    },
    [botCoordById]
  );

  const handlePointerDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    suppressNextClickRef.current = false;
    const target = e.target as Element | null;
    if (target?.closest?.('[data-bot-branch-handle]')) {
      return;
    }

    const connectHandleEl = target?.closest?.('[data-file-connect-handle]');
    const connectSourceId = connectHandleEl?.getAttribute(
      'data-file-connect-handle'
    ) as DemoFileId | null;

    if (connectSourceId) {
      e.stopPropagation();
      const docPt = docCoordById.get(connectSourceId) ?? { x: 0, y: 0 };
      const startPt: CanvasPoint2D = { x: docPt.x + 21, y: docPt.y - 2 };
      const nextConnect: ConnectDragState = {
        sourceId: connectSourceId,
        startPt,
        currentPt: startPt,
        targetBotId: null,
      };
      connectDragRef.current = nextConnect;
      setConnectDrag(nextConnect);
      try {
        e.currentTarget.setPointerCapture?.(e.pointerId);
      } catch {
        // Ignore in synthetic environments
      }
      return;
    }

    const botId = target?.closest?.('[data-bot-id]')?.getAttribute('data-bot-id') ?? null;
    const docId =
      (target?.closest?.('[data-doc-id]')?.getAttribute('data-doc-id') as
        | DemoFileId
        | null) ?? null;

    if (botId) {
      const pt = botCoordById.get(botId) ?? { x: 0, y: 0 };
      dragRef.current = {
        nodeKey: botId,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startViewX: view.x,
        startViewY: view.y,
        startNodeX: pt.x,
        startNodeY: pt.y,
        moved: false,
      };
    } else if (docId) {
      const pt = docCoordById.get(docId) ?? { x: 0, y: 0 };
      dragRef.current = {
        nodeKey: `doc:${docId}`,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startViewX: view.x,
        startViewY: view.y,
        startNodeX: pt.x,
        startNodeY: pt.y,
        moved: false,
      };
    } else {
      setSelectedBotId(null);
      setSelectedFileId(null);
      dragRef.current = {
        nodeKey: null,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startViewX: view.x,
        startViewY: view.y,
        startNodeX: 0,
        startNodeY: 0,
        moved: false,
      };
    }
  };

  const handlePointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    const activeConnect = connectDragRef.current;
    if (activeConnect) {
      const canvasPt = clientToCanvas(e.clientX, e.clientY);
      const targetBotId = findTargetBotAt(e.clientX, e.clientY, canvasPt);
      const snappedPt = targetBotId
        ? (botCoordById.get(targetBotId) ?? canvasPt)
        : canvasPt;
      const next: ConnectDragState = {
        ...activeConnect,
        currentPt: snappedPt,
        targetBotId,
      };
      connectDragRef.current = next;
      setConnectDrag(next);
      return;
    }

    const drag = dragRef.current;
    if (!drag) return;
    const dx = e.clientX - drag.startClientX;
    const dy = e.clientY - drag.startClientY;
    if (!drag.moved && Math.hypot(dx, dy) > 4) {
      drag.moved = true;
    }
    if (!drag.moved) return;

    if (drag.nodeKey) {
      const nx = drag.startNodeX + dx / view.k;
      const ny = drag.startNodeY + dy / view.k;
      setNodePositions((prev) => ({ ...prev, [drag.nodeKey!]: { x: nx, y: ny } }));
    } else {
      setView((prev) => ({
        ...prev,
        x: drag.startViewX + dx,
        y: drag.startViewY + dy,
      }));
    }
  };

  const handlePointerUp = () => {
    const activeConnect = connectDragRef.current;
    if (activeConnect) {
      connectDragRef.current = null;
      setConnectDrag(null);
      if (activeConnect.targetBotId) {
        setCanvasState((prev) =>
          connectBotFile(prev, activeConnect.targetBotId!, activeConnect.sourceId)
        );
        setSelectedFileId(null);
        setSelectedBotId(activeConnect.targetBotId);
      }
      return;
    }

    const drag = dragRef.current;
    if (drag?.moved) {
      suppressNextClickRef.current = true;
    }
    dragRef.current = null;
  };

  const handleSelectBot = (bot: CanvasDemoBot) => {
    if (suppressNextClickRef.current) {
      suppressNextClickRef.current = false;
      return;
    }
    setSelectedFileId(null);
    setSelectedBotId(bot.id);
  };

  const handleSelectFile = (sourceId: DemoFileId) => {
    if (suppressNextClickRef.current) {
      suppressNextClickRef.current = false;
      return;
    }
    setSelectedBotId(null);
    setSelectedFileId(sourceId);
  };

  const handleBranchBot = (parentBotId: string) => {
    const { nextState, createdBot } = branchCanvasBot(canvasState, parentBotId);
    setCanvasState(nextState);
    if (createdBot) {
      setSelectedFileId(null);
      setSelectedBotId(createdBot.id);
    }
  };

  const handleNodeKeyDown = (
    e: KeyboardEvent<SVGGElement>,
    onActivate: () => void
  ) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onActivate();
    }
  };

  return (
    <section
      id="canvas"
      aria-labelledby="canvas-heading"
      className="section-spacing scroll-mt-24 border-b border-border bg-bg"
    >
      <div className="site-container space-y-8 md:space-y-10">
        {/* Section Header */}
        <div className="max-w-2xl space-y-3">
          <h2
            id="canvas-heading"
            className="font-display text-[clamp(1.25rem,1.8vw,1.625rem)] font-normal leading-[1.28] tracking-[-0.02em] text-text"
          >
            Your documents and AI bots, connected in one workspace
          </h2>
          <p className="max-w-[60ch] text-sm leading-[1.65] text-text-muted sm:text-[15px]">
            Bring your documents and AI bots together on a shared canvas. Connect files to
            the bots that need them, create branches to explore different directions, and
            keep your work organized in one place.
          </p>
        </div>

        {/* Pure Orbit Constellation Canvas (no background, no panels, no bottom bar) */}
        <div className="orbit-canvas-demo">
          <div className="kb-canvas-shell">
            <div ref={areaRef} className="kb-canvas-area">
              <svg
                ref={svgRef}
                className="kb-canvas-svg"
                role="img"
                aria-label="Interactive Orbit Knowledge Base Canvas"
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
              >
                <defs>
                  {lineageEdges.map((edge) => (
                    <marker
                      key={edge.id}
                      id={`kb-canvas-lineage-arrow-${edge.childId}`}
                      viewBox="0 0 8 8"
                      markerWidth="6"
                      markerHeight="6"
                      refX="6"
                      refY="4"
                      orient="auto"
                    >
                      <path d="M 0 1 L 7 4 L 0 7 z" style={{ fill: edge.color }} />
                    </marker>
                  ))}
                </defs>

                <g
                  transform={`translate(${view.x.toFixed(1)}, ${view.y.toFixed(1)}) scale(${view.k.toFixed(3)})`}
                >
                  {/* Dynamic Convex Hull */}
                  {hullPath ? <path d={hullPath} className="kb-canvas-hull" /> : null}

                  {/* Hub Spokes */}
                  {canvasState.bots.map((bot) => {
                    const p = botCoordById.get(bot.id) ?? bot.position;
                    return (
                      <line
                        key={`spoke-${bot.id}`}
                        x1={hub.x}
                        y1={hub.y}
                        x2={p.x}
                        y2={p.y}
                        className="kb-canvas-spoke"
                        opacity={0.65}
                      />
                    );
                  })}

                  {/* Relationship Edges Layer */}
                  <g style={{ pointerEvents: 'none' }}>
                    {canvasState.connections.map((edge) => {
                      const botPt = botCoordById.get(edge.botId);
                      const docPt = docCoordById.get(edge.sourceId);
                      if (!botPt || !docPt) return null;
                      const highlighted =
                        (focusBotId !== null && edge.botId === focusBotId) ||
                        (focusFileId !== null && edge.sourceId === focusFileId);
                      const dimmed = hasFocus && !highlighted;
                      return (
                        <line
                          key={edge.id}
                          x1={botPt.x}
                          y1={botPt.y}
                          x2={docPt.x}
                          y2={docPt.y}
                          className={`kb-canvas-file-edge ${edge.role === 'prioritized' ? 'is-prioritized' : ''} ${highlighted ? 'is-highlighted' : ''} ${dimmed ? 'is-dimmed' : ''}`}
                        />
                      );
                    })}

                    {lineageEdges.map((edge) => {
                      const highlighted =
                        focusBotId !== null &&
                        (edge.parentId === focusBotId || edge.childId === focusBotId);
                      const dimmed = hasFocus && !highlighted;
                      return (
                        <line
                          key={edge.id}
                          x1={edge.seg.x1}
                          y1={edge.seg.y1}
                          x2={edge.seg.x2}
                          y2={edge.seg.y2}
                          markerEnd={`url(#kb-canvas-lineage-arrow-${edge.childId})`}
                          className={`kb-canvas-lineage-edge ${highlighted ? 'is-highlighted' : ''} ${dimmed ? 'is-dimmed' : ''}`}
                          style={{ stroke: edge.color }}
                        />
                      );
                    })}
                  </g>

                  {/* Center Knowledge Base File Nodes */}
                  <g>
                    {CANVAS_DEMO_DOCUMENTS.map((doc) => {
                      const point = docCoordById.get(doc.id) ?? doc.position;
                      const ext = FILE_EXT_LABELS[doc.id];
                      const isSelected = doc.id === selectedFileId;
                      const isConnectedHighlight = connectedDocIdsForFocusBot.has(doc.id);
                      const isConnectSource = connectDrag?.sourceId === doc.id;

                      return (
                        <g
                          key={doc.id}
                          className={`kb-canvas-file-node ${isSelected ? 'selected' : ''} ${isConnectedHighlight ? 'is-connected' : ''} ${isConnectSource ? 'is-connect-source' : ''}`}
                          data-doc-id={doc.id}
                          transform={`translate(${point.x.toFixed(1)}, ${point.y.toFixed(1)})`}
                          tabIndex={0}
                          role="button"
                          aria-label={`${doc.fileName} (${ext})`}
                          onMouseEnter={() => setHoveredFileId(doc.id)}
                          onMouseLeave={() => setHoveredFileId(null)}
                          onClick={() => handleSelectFile(doc.id)}
                          onKeyDown={(e) =>
                            handleNodeKeyDown(e, () => handleSelectFile(doc.id))
                          }
                        >
                          <title>{`${doc.fileName} — drag orange handle to connect to a Bot, drag to move`}</title>
                          <rect x={-26} y={-26} width={60} height={62} rx={8} fill="transparent" />
                          <path
                            className="kb-canvas-file-page"
                            d="M -11 -22 L 5 -22 L 15 -12 L 15 16 A 2.5 2.5 0 0 1 12.5 18.5 L -11 18.5 A 2.5 2.5 0 0 1 -13.5 16 L -13.5 -19.5 A 2.5 2.5 0 0 1 -11 -22 Z"
                          />
                          <path className="kb-canvas-file-fold" d="M 5 -22 L 5 -12 L 15 -12" />
                          <rect
                            className="kb-canvas-file-ext-bg"
                            style={{ fill: FILE_EXT_FILLS[doc.id] }}
                            x={-21}
                            y={-5}
                            width={28}
                            height={14}
                            rx={3.5}
                          />
                          <text
                            className="kb-canvas-file-ext-text"
                            x={-7}
                            y={4.8}
                            textAnchor="middle"
                            fontSize={ext.length >= 4 ? '7.2' : '8.2'}
                          >
                            {ext}
                          </text>
                          <text className="kb-canvas-file-title" y={30} textAnchor="middle">
                            {doc.fileName}
                          </text>
                          <g
                            className="kb-canvas-file-connect-handle"
                            data-file-connect-handle={doc.id}
                            role="button"
                            aria-label={`Drag to connect ${doc.fileName} to a Bot`}
                          >
                            <title>{`Drag to a Bot to connect ${doc.fileName}`}</title>
                            <rect x={14} y={-18} width={16} height={32} rx={6} fill="transparent" />
                            <rect
                              className="kb-canvas-file-connect-pill"
                              x={19}
                              y={-8}
                              width={5}
                              height={12}
                              rx={2.5}
                            />
                          </g>
                        </g>
                      );
                    })}
                  </g>

                  {/* Bot Nodes */}
                  <g>
                    {canvasState.bots.map((bot) => {
                      const p = botCoordById.get(bot.id) ?? bot.position;
                      const displayName = truncateLabel(bot.name, 18);
                      const labelW = clamp(bot.name.length * 6.4 + 26, 82, 140);

                      let dx = p.x - center.x;
                      let dy = p.y - center.y;
                      let mag = Math.hypot(dx, dy);
                      if (mag < 1) {
                        dx = 0;
                        dy = 1;
                        mag = 1;
                      }
                      const ux = dx / mag;
                      const uy = dy / mag;
                      const labelDist = 32 + Math.abs(ux) * (labelW / 2);
                      const lx = ux * labelDist;
                      const ly = uy * labelDist;

                      const isSelected = bot.id === selectedBotId;
                      const isConnectTarget = connectDrag?.targetBotId === bot.id;

                      return (
                        <g
                          key={bot.id}
                          className={`kb-canvas-bot-node ${isSelected ? 'selected' : ''} ${isConnectTarget ? 'is-connect-target' : ''}`}
                          data-bot-id={bot.id}
                          transform={`translate(${p.x.toFixed(1)}, ${p.y.toFixed(1)})`}
                          tabIndex={0}
                          role="button"
                          aria-label={`${bot.name}${bot.parentBotNameSnapshot ? ` (branched from ${bot.parentBotNameSnapshot})` : ''}`}
                          onMouseEnter={() => setHoveredBotId(bot.id)}
                          onMouseLeave={() => setHoveredBotId(null)}
                          onClick={() => handleSelectBot(bot)}
                          onKeyDown={(e) =>
                            handleNodeKeyDown(e, () => handleSelectBot(bot))
                          }
                        >
                          <title>{`${bot.name} — hover and click + to branch, drag to move`}</title>
                          <circle r={24} fill="transparent" />
                          <line
                            x1={0}
                            y1={0}
                            x2={lx.toFixed(1)}
                            y2={ly.toFixed(1)}
                            className="kb-canvas-spoke"
                            opacity={0.55}
                          />
                          <circle className="kb-canvas-bot-shadow" r={14} />
                          <circle className="kb-canvas-bot-ring" r={10} />
                          <circle
                            className="kb-canvas-bot-core"
                            r={7}
                            style={{ stroke: bot.accentColor }}
                          />

                          {bot.parentBotId ? (
                            <circle
                              cx={9}
                              cy={-9}
                              r={3.5}
                              className="kb-canvas-bot-lineage-dot"
                              style={{ fill: bot.accentColor }}
                            />
                          ) : null}

                          {/* Hover / Focus Branch (+) Handle */}
                          <g
                            className="kb-canvas-bot-branch-handle"
                            data-bot-branch-handle={bot.id}
                            role="button"
                            tabIndex={0}
                            aria-label={`Branch Bot from ${bot.name}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleBranchBot(bot.id);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                e.stopPropagation();
                                handleBranchBot(bot.id);
                              }
                            }}
                          >
                            <title>{`Branch Bot from ${bot.name}`}</title>
                            <circle cx={17} cy={10} r={11} fill="transparent" />
                            <circle cx={17} cy={10} r={5.5} className="kb-canvas-bot-branch-circle" />
                            <path
                              d="M 14.8 10 L 19.2 10 M 17 7.8 L 17 12.2"
                              className="kb-canvas-bot-branch-plus"
                            />
                          </g>

                          {/* Outward Label Pill */}
                          <g transform={`translate(${lx.toFixed(1)}, ${ly.toFixed(1)})`}>
                            <rect
                              className="kb-canvas-bot-label-bg"
                              x={-labelW / 2}
                              y={-15}
                              width={labelW}
                              height={30}
                              rx={10}
                            />
                            <text className="kb-canvas-bot-label-text" y={4} textAnchor="middle">
                              {displayName}
                            </text>
                          </g>
                        </g>
                      );
                    })}
                  </g>

                  {/* Live Drag-to-Connect Preview Edge */}
                  {connectDrag ? (
                    <g style={{ pointerEvents: 'none' }}>
                      <line
                        x1={connectDrag.startPt.x}
                        y1={connectDrag.startPt.y}
                        x2={connectDrag.currentPt.x}
                        y2={connectDrag.currentPt.y}
                        className={`kb-canvas-connect-preview-line ${connectDrag.targetBotId ? 'is-snapped' : ''}`}
                      />
                      <circle
                        cx={connectDrag.currentPt.x}
                        cy={connectDrag.currentPt.y}
                        r={4.5}
                        className={`kb-canvas-connect-preview-dot ${connectDrag.targetBotId ? 'is-snapped' : ''}`}
                      />
                    </g>
                  ) : null}
                </g>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
