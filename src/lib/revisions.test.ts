import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildRevisions, revisionLetter } from './revisions.ts';

const first = { date: '2026-11-30', description: 'First issue' };

test('newest first, lettered oldest first, equal dates ordered by `order`', () => {
  const projects = [
    { title: 'Wazuh', date: '2026-12-01', order: 3 },
    { title: 'AI agent', date: '2026-11-30', order: 2 },
    { title: 'Homelab', date: '2026-11-30', order: 1 },
  ];
  assert.deepEqual(buildRevisions(projects, first), [
    { rev: 'D', date: '2026-12-01', description: 'Wazuh' },
    { rev: 'C', date: '2026-11-30', description: 'AI agent' },
    { rev: 'B', date: '2026-11-30', description: 'Homelab' },
  ]);
});

test('the first issue is entry A and shows while there are fewer than 3 case studies', () => {
  const result = buildRevisions([{ title: 'Homelab', date: '2026-11-30' }], first);
  assert.deepEqual(
    result.map((r) => r.rev),
    ['B', 'A'],
  );
  assert.equal(result[1].description, 'First issue');
});

test('undated and placeholder dates are skipped, and the input order does not matter', () => {
  const projects = [
    { title: 'Late', date: '2027-01-02' },
    { title: 'Placeholder', date: 'TODO(hus): date' },
    { title: 'None' },
  ];
  const result = buildRevisions(projects, first);
  assert.deepEqual(
    result.map((r) => r.description),
    ['Late', 'First issue'],
  );
  assert.deepEqual(result, buildRevisions([...projects].reverse(), first));
});

test('revision letters run past Z', () => {
  assert.equal(revisionLetter(0), 'A');
  assert.equal(revisionLetter(25), 'Z');
  assert.equal(revisionLetter(26), 'AA');
});
