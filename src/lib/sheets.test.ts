import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sheetNumbering } from './sheets.ts';

const navPaths = ['/', '/about', '/projects', '/contact'];

test('nav pages come first, case studies follow in the given order', () => {
  const s = sheetNumbering(navPaths, ['b', 'a']);
  assert.equal(s.total, 6);
  assert.equal(s.sheetOf('/'), 1);
  assert.equal(s.sheetOf('/contact/'), 4);
  assert.equal(s.sheetOf('/projects/b/'), 5);
  assert.equal(s.sheetOf('/projects/a/'), 6);
});

test('pages outside the list have no sheet number', () => {
  assert.equal(sheetNumbering(navPaths, ['a']).sheetOf('/nope/'), undefined);
});
