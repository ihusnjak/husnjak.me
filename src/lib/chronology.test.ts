import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { revisionLetter, sortNewestFirst, startKey } from './chronology.ts';

test('startKey reads months, bare years and rejects everything else', () => {
  assert.ok(startKey('Feb 2023')! > startKey('Jan 2023')!);
  assert.ok(startKey('Jan 2023')! > startKey('Dec 2022')!);
  assert.equal(startKey('2007'), 2007 * 12);
  assert.equal(startKey('TODO(hus): start date'), null);
  assert.equal(startKey('Foo 2023'), null);
});

test('sortNewestFirst ignores input order and keeps ties stable', () => {
  const items = [
    { id: 'b', start: 'May 2022' },
    { id: 'a', start: 'Feb 2023' },
    { id: 'c', start: '2015' },
    { id: 'd', start: 'May 2022' },
  ];
  const expected = ['a', 'b', 'd', 'c'];
  assert.deepEqual(
    sortNewestFirst(items).map((i) => i.id),
    expected,
  );
  assert.deepEqual(
    sortNewestFirst([...items].reverse()).map((i) => i.id),
    ['a', 'd', 'b', 'c'],
  );
});

test('sortNewestFirst keeps unfinished placeholders at the top', () => {
  const sorted = sortNewestFirst([
    { id: 'real', start: 'Feb 2023' },
    { id: 'todo', start: 'TODO(hus): start date' },
  ]);
  assert.equal(sorted[0].id, 'todo');
});

test('the newest entry gets the highest revision letter', () => {
  assert.equal(revisionLetter(0, 5), 'E');
  assert.equal(revisionLetter(4, 5), 'A');
});

// The real content files: every list must come out newest first, however the file is ordered.
for (const file of ['experience', 'education', 'courses']) {
  test(`${file}.yaml sorts newest first from any file order`, () => {
    const entries = parse(readFileSync(`src/content/${file}.yaml`, 'utf8')) as { start: string }[];
    const keys = (list: { start: string }[]) => sortNewestFirst(list).map((e) => startKey(e.start));
    const forward = keys(entries);
    for (let i = 1; i < forward.length; i++) {
      assert.ok(forward[i - 1]! >= forward[i]!, `${file}: entry ${i} is newer than entry ${i - 1}`);
    }
    assert.deepEqual(keys([...entries].reverse()), forward);
    assert.ok(
      forward.every((k) => k !== null),
      `${file}: every start must be a parsable date`,
    );
  });
}

// Guard against the page going back to file order.
test('the Experience page sorts through sortNewestFirst', () => {
  const page = readFileSync('src/pages/experience.astro', 'utf8');
  assert.match(page, /sortNewestFirst\(/);
  assert.match(page, /revisionLetter\(/);
});
