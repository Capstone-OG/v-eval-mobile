import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCompanion } from '../src/services/companion.js';
import { assertChildResult, readinessInfo, linkedChildById } from '../src/utils/parent.js';

test('parent linking uses the existing backend route without overriding caller identity', async () => {
  const calls = [];
  const api = createCompanion({ request: async (path, options) => { calls.push({ path, options }); } });
  await api.connectChild('123456');
  assert.deepEqual(calls, [
    { path: '/api/v1/users/parent-link/connect', options: { method: 'POST', body: JSON.stringify({ codeOrLink: '123456' }) } },
  ]);
});

test('parent request and tuition use existing APIs without identity header overrides', async () => {
  const calls = [];
  const api = createCompanion({ request: async (path, options) => { calls.push({ path, options }); } });
  await api.requestChildLink('child@example.test');
  await api.tuition('child-a');
  assert.deepEqual(calls, [
    { path: '/api/v1/users/parent-link/request', options: { method: 'POST', body: JSON.stringify({ studentIdentifier: 'child@example.test' }) } },
    { path: '/api/practice/payments/status-by-student/child-a', options: undefined },
  ]);
});

test('result details reject another child even within the same parent account', () => {
  assert.equal(assertChildResult({ studentId: 'a' }, 'a').studentId, 'a');
  assert.throws(() => assertChildResult({ studentId: 'b' }, 'a'));
  assert.throws(() => assertChildResult({}, undefined));
});

test('backend parent readiness tiers map without invented scores', () => {
  for (const readinessTier of ['READY', 'ACCELERATING', 'PREPARING', 'NOT_READY']) {
    assert.notEqual(readinessInfo({ readinessTier }).label, readinessInfo(null).label);
  }
  assert.equal(readinessInfo({ readinessIndex: 99 }).label, readinessInfo(null).label);
});

test('child routes keep three siblings separate and never fall back to another child', () => {
  const children = ['a', 'b', 'c'].map(studentId => ({ studentId }));
  assert.equal(linkedChildById(children, 'b'), children[1]);
  assert.equal(linkedChildById(children, 'c'), children[2]);
  assert.equal(linkedChildById(children.slice(0, 1), 'b'), null);
  assert.equal(linkedChildById(children, 'unknown'), null);
  assert.equal(linkedChildById(children, undefined), null);
});
