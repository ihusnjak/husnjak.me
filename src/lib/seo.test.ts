import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { contact, contactForm, site } from '../config/site.ts';
import { jsonLdText, ogImage, personJsonLd } from './seo.ts';

test('Person JSON-LD parses and has the expected fields', () => {
  const data = JSON.parse(jsonLdText(personJsonLd()));
  assert.equal(data['@context'], 'https://schema.org');
  assert.equal(data['@type'], 'Person');
  assert.equal(data.name, 'Ivan Husnjak');
  assert.equal(data.jobTitle, 'Infrastructure, DevOps & Security Engineer');
  assert.equal(data.url, 'https://husnjak.me/');
  assert.equal(data.address.addressLocality, 'Osijek');
  assert.equal(data.address.addressCountry, 'HR');
  assert.deepEqual(data.sameAs, [contact.linkedin, contact.github]);
});

test('Person JSON-LD has no email or phone', () => {
  const text = jsonLdText(personJsonLd());
  assert.ok(contact.email);
  assert.ok(!text.includes(`${contact.email.user}@`));
  assert.ok(!text.includes(contactForm.from.address));
  assert.ok(!/mailto|"email"|"telephone"/i.test(text));
  assert.ok(!text.replace(/"@(context|type)"/g, '').includes('@'));
});

test('jsonLdText cannot close the script element', () => {
  const text = jsonLdText({ x: '</script><b>' });
  assert.ok(!text.includes('<'));
  assert.equal(JSON.parse(text).x, '</script><b>');
});

test('og image alt is built from the site config', () => {
  assert.ok(ogImage.alt.includes(site.name) && ogImage.alt.includes(site.role));
});

test('robots.txt points at the sitemap', () => {
  const robots = readFileSync(new URL('../../public/robots.txt', import.meta.url), 'utf8');
  assert.ok(robots.split('\n').includes('Sitemap: https://husnjak.me/sitemap-index.xml'));
});

test('og.png is a 1200x630 PNG under 150 KB', () => {
  const file = new URL('../../public/og.png', import.meta.url);
  const png = readFileSync(file);
  assert.equal(png.subarray(1, 4).toString(), 'PNG');
  assert.equal(png.readUInt32BE(16), ogImage.width);
  assert.equal(png.readUInt32BE(20), ogImage.height);
  assert.ok(statSync(file).size < 150 * 1024);
});
