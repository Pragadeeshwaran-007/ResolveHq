import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FLOW } from '../config.js';

const can = (from, to) => FLOW[from].includes(to);

test('normal path is allowed', () => {
  assert.ok(can('Open', 'In Progress'));
  assert.ok(can('In Progress', 'Resolved'));
  assert.ok(can('Resolved', 'Closed'));
});

test('Open cannot skip to Resolved or Closed', () => {
  assert.equal(can('Open', 'Resolved'), false);
  assert.equal(can('Open', 'Closed'), false);
});

test('a resolved ticket can be reopened', () => {
  assert.ok(can('Resolved', 'In Progress'));
});

test('Closed is final', () => {
  assert.deepEqual(FLOW.Closed, []);
});
