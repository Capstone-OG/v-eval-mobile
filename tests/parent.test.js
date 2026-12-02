import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCompanion } from '../src/services/companion.js';

test('parent linking uses the existing backend route without overriding caller identity', async () => {
  const calls = [];
  const api = createCompanion({ request: async (path, options) => { calls.push({ path, options }); } });
  await api.connectChild('123456');
  assert.deepEqual(calls, [
    { path: '/api/v1/users/parent-link/connect', options: { method: 'POST', body: JSON.stringify({ codeOrLink: '123456' }) } },
  ]);
});
