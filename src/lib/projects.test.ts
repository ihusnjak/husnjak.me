import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { newestProjects, sortProjects } from './projects.ts';

const p = (id: string, featured: boolean, order?: number) => ({ id, data: { featured, order } });

test('sortProjects puts featured first, then order, whatever the input order', () => {
  const items = [p('c', false, 1), p('b', true, 2), p('a', true, 1), p('d', true)];
  const expected = ['a', 'b', 'd', 'c'];
  assert.deepEqual(
    sortProjects(items).map((i) => i.id),
    expected,
  );
  assert.deepEqual(
    sortProjects([...items].reverse()).map((i) => i.id),
    expected,
  );
});

test('sortProjects does not change its input', () => {
  const items = [p('b', true, 2), p('a', true, 1)];
  sortProjects(items);
  assert.deepEqual(
    items.map((i) => i.id),
    ['b', 'a'],
  );
});

test('newestProjects takes the newest by date, ties in sortProjects order, undated last', () => {
  const d = (id: string, order: number, date?: string) => ({
    id,
    data: { featured: true, order, date },
  });
  const items = [
    d('old', 1, '2026-11-30'),
    d('none', 2),
    d('new', 5, '2026-12-07'),
    d('tie', 3, '2026-11-30'),
  ];
  assert.deepEqual(
    newestProjects(items, 3).map((i) => i.id),
    ['new', 'old', 'tie'],
  );
});

// Guard against either page going back to its own sort.
for (const page of ['src/pages/projects/index.astro']) {
  test(`${page} sorts through sortProjects`, () => {
    assert.match(readFileSync(page, 'utf8'), /sortProjects\(/);
  });
}

test('Home sorts through newestProjects with the shared limit', () => {
  const home = readFileSync('src/pages/index.astro', 'utf8');
  assert.match(home, /newestProjects\(/);
  assert.match(home, /HOME_FEATURED_LIMIT/);
});
