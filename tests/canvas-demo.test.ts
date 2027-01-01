import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CANVAS_DEMO_DOCUMENTS,
  branchCanvasBot,
  createInitialCanvasDemoState,
  getAccessibleDocumentIdsForBot,
  resolveDocumentAccessForBot,
  setBotFileAccessMode,
  toggleBotFileConnection,
  toggleBotFileConnectionRole,
} from '@/data/canvas-demo';

test('initial canvas state has 3 primary bots, 3 documents, and accurate access modes', () => {
  const state = createInitialCanvasDemoState();
  assert.equal(state.bots.length, 3);
  assert.equal(CANVAS_DEMO_DOCUMENTS.length, 3);

  const alpha = state.bots.find((b) => b.id === 'bot-alpha')!;
  const beta = state.bots.find((b) => b.id === 'bot-beta')!;
  const gamma = state.bots.find((b) => b.id === 'bot-gamma')!;

  assert.equal(alpha.fileAccessMode, 'selected_documents');
  assert.deepEqual(getAccessibleDocumentIdsForBot(alpha, CANVAS_DEMO_DOCUMENTS, state.connections), [
    'pdf',
    'md',
  ]);

  assert.equal(beta.fileAccessMode, 'selected_documents');
  assert.deepEqual(getAccessibleDocumentIdsForBot(beta, CANVAS_DEMO_DOCUMENTS, state.connections), [
    'md',
    'xlsx',
  ]);

  assert.equal(gamma.fileAccessMode, 'all_kb_documents');
  assert.deepEqual(getAccessibleDocumentIdsForBot(gamma, CANVAS_DEMO_DOCUMENTS, state.connections), [
    'pdf',
    'md',
    'xlsx',
  ]);

  assert.equal(
    resolveDocumentAccessForBot(alpha, 'pdf', state.connections).connectionRole,
    'prioritized'
  );
  assert.equal(
    resolveDocumentAccessForBot(alpha, 'md', state.connections).connectionRole,
    'standard'
  );
  assert.equal(resolveDocumentAccessForBot(alpha, 'xlsx', state.connections).canAccess, false);
});

test('disconnecting explicit pin on All KB docs bot keeps document accessible via KB policy', () => {
  const initial = createInitialCanvasDemoState();
  const afterDisconnect = toggleBotFileConnection(initial, 'bot-gamma', 'pdf');
  const gamma = afterDisconnect.bots.find((b) => b.id === 'bot-gamma')!;

  const access = resolveDocumentAccessForBot(gamma, 'pdf', afterDisconnect.connections);
  assert.equal(access.hasExplicitConnection, false);
  assert.equal(access.canAccess, true);
  assert.equal(access.via, 'all_kb_policy');
  assert.deepEqual(
    getAccessibleDocumentIdsForBot(gamma, CANVAS_DEMO_DOCUMENTS, afterDisconnect.connections),
    ['pdf', 'md', 'xlsx']
  );
});

test('branching a bot copies config and file connections into an independent child with fresh conversation', () => {
  const initial = createInitialCanvasDemoState();
  const alpha = initial.bots.find((b) => b.id === 'bot-alpha')!;
  const { nextState, createdBot } = branchCanvasBot(initial, 'bot-alpha');

  assert.ok(createdBot);
  assert.equal(createdBot.parentBotId, 'bot-alpha');
  assert.equal(createdBot.parentBotNameSnapshot, 'Bot Alpha');
  assert.equal(createdBot.description, alpha.description);
  assert.equal(createdBot.systemPrompt, alpha.systemPrompt);
  assert.equal(createdBot.responsePolicy, alpha.responsePolicy);
  assert.equal(createdBot.fileAccessMode, alpha.fileAccessMode);
  assert.equal(createdBot.modelLabel, alpha.modelLabel);
  assert.deepEqual(createdBot.enabledTools, alpha.enabledTools);

  // Fresh conversation: parent's Onboarding Follow-up branch is NOT copied to child bot
  assert.equal(createdBot.conversationBranches.length, 1);
  assert.equal(createdBot.conversationBranches[0].isMain, true);
  assert.equal(createdBot.conversationBranches[0].messageCount, 0);

  // Copied connections preserve roles
  assert.equal(
    resolveDocumentAccessForBot(createdBot, 'pdf', nextState.connections).connectionRole,
    'prioritized'
  );
  assert.equal(
    resolveDocumentAccessForBot(createdBot, 'md', nextState.connections).connectionRole,
    'standard'
  );

  // Modifying child's connections & access mode leaves parent untouched
  let edited = toggleBotFileConnection(nextState, createdBot.id, 'xlsx');
  edited = toggleBotFileConnectionRole(edited, createdBot.id, 'md');
  edited = setBotFileAccessMode(edited, createdBot.id, 'all_kb_documents');

  const parentAfter = edited.bots.find((b) => b.id === 'bot-alpha')!;
  assert.equal(parentAfter.fileAccessMode, 'selected_documents');
  assert.deepEqual(
    getAccessibleDocumentIdsForBot(parentAfter, CANVAS_DEMO_DOCUMENTS, edited.connections),
    ['pdf', 'md']
  );
  assert.equal(
    resolveDocumentAccessForBot(parentAfter, 'md', edited.connections).connectionRole,
    'standard'
  );

  // Branching another bot (Beta) works cleanly too
  const { nextState: withBetaChild, createdBot: betaChild } = branchCanvasBot(edited, 'bot-beta');
  assert.ok(betaChild);
  assert.equal(betaChild.parentBotId, 'bot-beta');
  assert.equal(
    resolveDocumentAccessForBot(betaChild, 'xlsx', withBetaChild.connections).connectionRole,
    'prioritized'
  );
});
