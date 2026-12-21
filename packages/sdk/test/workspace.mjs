import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createClient } from '../index.js';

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

const denied = createClient('https://workspace.invalid', '', async () =>
  Response.json({ message: 'Access denied' }, { status: 403 }));
await assert.rejects(denied.call('file.list', { spaceId: 'demo' }), { status: 403 });
console.log('Workspace list and error handling passed with an offline transport.');
