import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { OUTBOX_REL, enqueueJournalEvent, outboxPending } from '../lib/hub-outbox.mjs';

const root = await mkdtemp(join(tmpdir(), 'process-kit-outbox-'));
try {
  const record = { at: '2026-12-07T04:00:00.000Z', actor: 'orchestrator', id: 'FEAT-01', step: 'dev', action: 'write', note: 'done' };
  assert.equal(await enqueueJournalEvent(root, { id: 'FEAT-01', record, lineHash: 'abc123' }), false, 'no mapping => no queue');
  await mkdir(join(root, 'docs/process'), { recursive: true });
  await writeFile(join(root, 'docs/process/.hub.json'), JSON.stringify({ featureId: 'HUB-01' }), 'utf8');
  assert.equal(await enqueueJournalEvent(root, { id: 'FEAT-01', record, lineHash: 'abc123' }), true);
  assert.equal(await outboxPending(root), 1);
  const line = (await readFile(join(root, OUTBOX_REL), 'utf8')).trim();
  const event = JSON.parse(line);
  assert.equal(event.eventId, 'process-kit:FEAT-01:abc123');
  assert.equal(event.featureId, 'HUB-01');
  assert.equal(event.type, 'journal.write');
  assert.equal(event.payload.actor, 'orchestrator');
  console.log('hub-outbox.test.mjs: all assertions passed');
} finally {
  await rm(root, { recursive: true, force: true });
}
