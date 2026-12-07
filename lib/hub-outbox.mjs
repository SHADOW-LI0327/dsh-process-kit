/**
 * Local Hub outbox: process-kit records journal events here; a separate Hub CLI
 * (`collab sync --outbox <file>`) drains them with idempotent eventIds.
 *
 * This module deliberately has no HTTP client. Keeping the queue local means a
 * Hub outage never blocks the process journal, and the plugin does not grow a
 * second copy of the Hub API.
 */
import { appendFile, mkdir, open, readFile, unlink } from 'node:fs/promises';
import { dirname, join } from 'node:path';

export const OUTBOX_REL = 'docs/process/.hub-outbox.jsonl';

/**
 * Cross-session lock for the shared outbox. `process_journal` and the Hub CLI
 * both take the same lock path, so a second DSH session cannot interleave a
 * rewrite with an enqueue.
 */
async function withOutboxLock(file, fn) {
	const lock = `${file}.lock`;
	const deadline = Date.now() + 10_000;
	for (;;) {
		try {
			const handle = await open(lock, 'wx');
			await handle.close();
			break;
		} catch (error) {
			if (error.code !== 'EEXIST') throw error;
			if (Date.now() > deadline) throw new Error(`outbox is locked: ${lock}`);
			await new Promise((resolve) => setTimeout(resolve, 40));
		}
	}
	try {
		return await fn();
	} finally {
		await unlink(lock).catch(() => {});
	}
}

async function featureFor(root, id) {
	const mappingPath = join(root, 'docs/process/.hub.json');
	try {
		const mapping = JSON.parse(await readFile(mappingPath, 'utf8'));
		const featureId = typeof mapping.featureId === 'string' ? mapping.featureId.trim() : '';
		return featureId === '' ? null : featureId;
	} catch {
		return null;
	}
}

/**
 * Append one local outbox entry. Returns false when the repo has no Hub feature
 * mapping; in that case no queue file is created, so a non-Hub repo stays clean.
 */
export async function enqueueJournalEvent(root, { id, record, lineHash }) {
	const featureId = await featureFor(root, id);
	if (featureId === null) return false;
	const event = {
		eventId: `process-kit:${id}:${lineHash}`,
		featureId,
		type: `journal.${record.action ?? 'write'}`,
		occurredAt: record.at,
		source: 'process-kit',
		payload: {
			package: id,
			actor: record.actor,
			step: record.step ?? null,
			action: record.action ?? null,
			gate: record.gate ?? null,
			note: record.note ?? null,
			artifact: record.artifact ?? null,
			lineHash,
		},
	};
	const file = join(root, OUTBOX_REL);
	await mkdir(dirname(file), { recursive: true });
	await withOutboxLock(file, async () => {
		await appendFile(file, `${JSON.stringify(event)}\n`, 'utf8');
	});
	return true;
}

/** Number of queued events; 0 means nothing to sync (or no mapping). */
export async function outboxPending(root) {
	try {
		const text = await readFile(join(root, OUTBOX_REL), 'utf8');
		return text.split('\n').filter((line) => line.trim() !== '').length;
	} catch {
		return 0;
	}
}
