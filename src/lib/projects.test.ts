import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sortProjects } from './projects.ts';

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

// Guard against either page going back to its own sort.
for (const page of ['src/pages/index.astro', 'src/pages/projects/index.astro']) {
  test(`${page} sorts through sortProjects`, () => {
    assert.match(readFileSync(page, 'utf8'), /sortProjects\(/);
  });
}
