import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createClient } from '../index.js';
import './reference.mjs';

const require = createRequire(import.meta.url);
assert.equal(require('../index.js').createClient, createClient);
const client = createClient('https://workspace.invalid/api', 'example', async (url, options) => {
  assert.equal(options.method, 'GET');
  assert.equal(url.pathname, '/api/spaces/demo/files');
  assert.equal(url.searchParams.get('_maxResults'), '20');
  assert.equal(options.headers.get('Authorization'), 'Bearer example');
  return Response.json({ count: 1, rows: [{ id: '1', name: 'deck.pptx' }] });
});
const page = await client.call('file.list', { spaceId: 'demo', _maxResults: 20 });
assert.equal(page.count, 1);
assert.equal(page.rows[0].name, 'deck.pptx');

const parsed = createClient('https://workspace.invalid/api', 'reader', async (url, options) => {
  assert.equal(options.method, 'GET');
  assert.equal(url.pathname, '/api/spaces/demo/files/f1/revisions/r1/parsed');
  assert.equal(url.searchParams.get('page'), '18');
  assert.equal(url.searchParams.get('dryRun'), 'true');
  assert.equal(options.headers.get('Authorization'), 'Bearer reader');
  return Response.json({fileId: 'f1', revisionId: 'r1', source: 'parse', status: 'ready',
    coverage: {total: 1, returned: 1, offset: 0}, snapshot: 'r1-page18', items: [], missing: [], nextCursor: null});
});
const preview = await parsed.call('revision.parsed', {spaceId: 'demo', fileId: 'f1', revisionId: 'r1', page: 18, dryRun: true});
assert.equal(preview.snapshot, 'r1-page18');
assert.deepEqual(preview.items, []);

const star = { id: 'f1', kind: 'star', targetType: 'file', name: 'deck.pptx',
  path: '/deck.pptx', parentId: null, rowVersion: 1, revisionId: 'r1' };
const review = { tags: [], expiresAt: '2030-01-01T00:00:00Z', items: [star] };
const check = { plan_id: 'a'.repeat(64), approval: 'b'.repeat(64), changed: true, before: false };
const apply = { ...review, confirmed: true, items: [{ ...star, planId: check.plan_id,
  approval: check.approval, idempotencyKey: 'one-file-star' }] };
for (const [method, path, request, result] of [
  ['library.batchReview', 'review', review, { check }],
  ['library.batchApply', 'apply', apply, { receipt: { changed: true, starred: true } }],
]) {
  const rows = [{ id: star.id, kind: star.kind, ...result }];
  const batch = createClient('https://workspace.invalid/api', 'example', async (url, options) => {
    assert.equal(options.method, 'POST');
    assert.equal(url.pathname, '/api/spaces/demo/library/batch/' + path);
    assert.deepEqual(JSON.parse(options.body), request);
    return Response.json({ rows });
  });
  assert.deepEqual(await batch.call(method, { spaceId: 'demo', ...request }), { rows });
}

const denied = createClient('https://workspace.invalid', '', async () =>
  Response.json({ message: 'Access denied' }, { status: 403 }));
await assert.rejects(denied.call('file.list', { spaceId: 'demo' }), { status: 403 });
console.log('Workspace list and error handling passed with an offline transport.');
