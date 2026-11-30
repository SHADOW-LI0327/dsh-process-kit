import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { BOOST_FILES, boostStatus, initBoost } from '../lib/boost.mjs';

const root = await mkdtemp(join(tmpdir(), 'process-kit-boost-'));
try {
  const result = await initBoost(root, { id: 'checkout', requirement: '把结算页做到行业标准' });
  assert.equal(result.id, 'checkout');
  for (const file of BOOST_FILES) {
    assert.ok(existsSync(join(root, 'docs/boost/checkout', file)), `missing ${file}`);
  }
  assert.equal(existsSync(join(root, 'docs/process')), false, 'Boost must not create docs/process');
  const brief = await readFile(join(root, 'docs/boost/checkout/BRIEF.md'), 'utf8');
  assert.match(brief, /mode: boost/);
  assert.match(brief, /把结算页做到行业标准/);
  assert.doesNotMatch(brief, /\{\{/);

  const status = await boostStatus(root, 'checkout');
  assert.equal(status.found, true);
  assert.equal(status.status, 'active');
  assert.equal(status.files.length, BOOST_FILES.length);

  await assert.rejects(initBoost(root, { id: 'checkout', requirement: 'again' }), /already exists/);
  await assert.rejects(initBoost(root, { id: '../escape', requirement: 'x' }), /boost id/);
  await assert.rejects(initBoost(root, { id: 'empty', requirement: '   ' }), /requirement/);

  const missing = await boostStatus(root, 'missing');
  assert.equal(missing.found, false);
  console.log('boost.test.mjs: all assertions passed');
} finally {
  await rm(root, { recursive: true, force: true });
}
