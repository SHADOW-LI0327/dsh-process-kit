/**
 * Boost（完美主义）独立轨道。
 *
 * 与 docs/process/** 的 Gate 状态机完全分离：不写 PRD / journal / 状态位，
 * 只在 docs/boost/<ID>/ 下维护七份交付文档。这里只做文件初始化与状态读取，
 * 具体调研、实现、评审由 agent 按流程执行。
 */
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const TEMPLATE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'boost');
const BOOST_REL = 'docs/boost';

export const BOOST_FILES = ['BRIEF.md', 'FEATURES.md', 'STANDARDS.md', 'RESEARCH.md', 'DESIGN.md', 'EVIDENCE.md', 'DELIVERY.md'];

function validId(value) {
	const id = String(value ?? '').trim();
	if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(id)) {
		throw new Error('boost id must match [A-Za-z0-9][A-Za-z0-9._-]{0,63}');
	}
	return id;
}

async function exists(path) {
	try {
		return (await stat(path)).isDirectory();
	} catch {
		return false;
	}
}

function render(template, values) {
	return template.replace(/\{\{(\w+)\}\}/g, (_, key) => String(values[key] ?? ''));
}

/** 创建 docs/boost/<ID>/ 七份文档；已存在则拒绝，绝不覆盖。 */
export async function initBoost(root, { id, requirement, title } = {}) {
	const safeId = validId(id);
	const need = String(requirement ?? '').trim();
	if (need === '') throw new Error('boost requirement is required');
	const dir = join(root, BOOST_REL, safeId);
	if (await exists(dir)) {
		throw new Error(`boost "${safeId}" already exists at ${BOOST_REL}/${safeId}; read it with boost_status or choose another id`);
	}
	const values = {
		id: safeId,
		title: String(title ?? need.split('\n')[0]).trim().slice(0, 120) || safeId,
		requirement: need,
		createdAt: new Date().toISOString(),
	};
	await mkdir(dir, { recursive: true });
	for (const file of BOOST_FILES) {
		const template = await readFile(join(TEMPLATE_DIR, file), 'utf8');
		await writeFile(join(dir, file), render(template, values), 'utf8');
	}
	return { id: safeId, dir: join(BOOST_REL, safeId), files: BOOST_FILES };
}

/** 读取独立轨道的文件与 checklist 进度；不修改任何文件。 */
export async function boostStatus(root, id) {
	const safeId = validId(id);
	const dir = join(root, BOOST_REL, safeId);
	if (!(await exists(dir))) {
		return { found: false, id: safeId, dir: join(BOOST_REL, safeId) };
	}
	const brief = await readFile(join(dir, 'BRIEF.md'), 'utf8');
	const status = brief.match(/^status:\s*(.+)$/m)?.[1]?.trim() ?? 'unknown';
	const checks = {};
	for (const [name, file] of [['features', 'FEATURES.md'], ['standards', 'STANDARDS.md'], ['evidence', 'EVIDENCE.md'], ['delivery', 'DELIVERY.md']]) {
		const text = await readFile(join(dir, file), 'utf8');
		if (name === 'standards') {
			const rows = text.split('\n').filter((line) => /^\|/.test(line) && !/^\|\s*---/.test(line) && !/^\|\s*类别/.test(line));
			const pending = rows.filter((line) => /\|\s*(pending|in-progress)\s*\|/i.test(line)).length;
			checks[name] = { done: rows.length - pending, total: rows.length };
			continue;
		}
		const total = (text.match(/^- \[[ xX]\]/gm) ?? []).length;
		const done = (text.match(/^- \[[xX]\]/gm) ?? []).length;
		checks[name] = { done, total };
	}
	return { found: true, id: safeId, dir: join(BOOST_REL, safeId), status, checks, files: BOOST_FILES };
}

export function renderBoostStatus(result) {
	if (!result.found) {
		return `Boost ${result.id}: not found at ${result.dir}\nRun boost_init({id:"${result.id}", requirement:"..."}) first.`;
	}
	const lines = [
		`Boost ${result.id} · ${result.status}`,
		`dir: ${result.dir}`,
		`files: ${result.files.length}/${BOOST_FILES.length}`,
	];
	for (const [name, progress] of Object.entries(result.checks)) {
		lines.push(`${name}: ${progress.done}/${progress.total} checked`);
	}
	lines.push('Next: fill FEATURES → STANDARDS → RESEARCH → DESIGN → EVIDENCE → DELIVERY; no Gate, no docs/process.');
	return lines.join('\n');
}
