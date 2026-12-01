import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  describeValue,
  handleContact,
  LIMITS,
  MAX_BODY_BYTES,
  validateContact,
} from './contact.ts';

// Cloudflare's official Turnstile test secrets: the first always passes, the second always fails.
const PASS = '1x0000000000000000000000000000000AA';
const FAIL = '2x0000000000000000000000000000000AA';

const env = {
  TURNSTILE_SECRET_KEY: PASS,
  EMAIL_API_TOKEN: 'token',
  CF_ACCOUNT_ID: 'acct',
  CONTACT_TO: 'me@example.com',
};
const settings = { from: { address: 'ivan@husnjak.me', name: 'husnjak.me contact form' } };
const good = { name: 'Ada', email: 'ada@example.org', message: 'Hello, I have a role for you.' };

test('validateContact accepts a good message and trims it', () => {
  const r = validateContact({
    name: '  Ada ',
    email: ' ada@example.org ',
    message: ` ${good.message} `,
  });
  assert.deepEqual(r, { ok: true, data: good });
});

test('validateContact enforces the length limits at the boundaries', () => {
  const ok = (o: object) => validateContact({ ...good, ...o }).ok;
  assert.ok(ok({ name: 'a'.repeat(LIMITS.name.max) }));
  assert.ok(!ok({ name: 'a'.repeat(LIMITS.name.max + 1) }));
  assert.ok(!ok({ name: '   ' }));
  assert.ok(ok({ message: 'a'.repeat(LIMITS.message.min) }));
  assert.ok(!ok({ message: 'a'.repeat(LIMITS.message.min - 1) }));
  assert.ok(ok({ message: 'a'.repeat(LIMITS.message.max) }));
  assert.ok(!ok({ message: 'a'.repeat(LIMITS.message.max + 1) }));
  assert.ok(!ok({ email: `${'a'.repeat(250)}@b.co` }));
});

test('validateContact reports every bad field and ignores non-strings', () => {
  const r = validateContact({ name: 5, email: null });
  assert.ok(!r.ok);
  assert.deepEqual(Object.keys(r.errors).sort(), ['email', 'message', 'name']);
});

test('validateContact rejects bad addresses and header injection', () => {
  for (const email of [
    'ada',
    'ada@',
    '@example.org',
    'ada@example',
    'a da@example.org',
    'ada@example.org\nBcc: x@y.z',
    '<ada@example.org>',
    'ada@@example.org',
    'ada@-x.org',
  ]) {
    assert.ok(!validateContact({ ...good, email }).ok, email);
  }
  assert.ok(validateContact({ ...good, email: 'first.last+tag@sub.example.co.uk' }).ok);
  assert.ok(!validateContact({ ...good, name: 'Ada\r\nBcc: x@y.z' }).ok);
  // Line breaks are fine in the message body.
  assert.ok(validateContact({ ...good, message: 'line one\nline two, long enough' }).ok);
});

type Call = { url: string; init?: RequestInit };
function mockFetch(turnstile: boolean | 'throw', send: number | 'throw' = 200) {
  const calls: Call[] = [];
  const fn = async (url: string, init?: RequestInit) => {
    calls.push({ url, init });
    if (url.includes('turnstile')) {
      if (turnstile === 'throw') throw new Error('down');
      return new Response(JSON.stringify({ success: turnstile }));
    }
    if (send === 'throw') throw new Error('down');
    return new Response(JSON.stringify({ success: send === 200, errors: [{ code: 10102 }] }), {
      status: send,
    });
  };
  return { fn, calls };
}

function post(fields: Record<string, string>, extra: RequestInit = {}) {
  const body = new URLSearchParams(fields);
  return new Request('https://husnjak.me/api/contact', {
    method: 'POST',
    headers: {
      'content-type': 'application/x-www-form-urlencoded',
      'CF-Connecting-IP': '203.0.113.9',
    },
    body,
    ...extra,
  });
}
const full = { ...good, 'cf-turnstile-response': 'tok' };

test('happy path verifies Turnstile and sends the exact email', async () => {
  const { fn, calls } = mockFetch(true);
  const res = await handleContact(post(full), env, settings, fn);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true });
  assert.equal(calls.length, 2);

  const check = new URLSearchParams(String(calls[0].init?.body));
  assert.equal(check.get('secret'), PASS);
  assert.equal(check.get('response'), 'tok');
  assert.equal(check.get('remoteip'), '203.0.113.9');

  assert.equal(
    calls[1].url,
    'https://api.cloudflare.com/client/v4/accounts/acct/email/sending/send',
  );
  const headers = calls[1].init?.headers as Record<string, string>;
  assert.equal(headers.authorization, 'Bearer token');
  const mail = JSON.parse(String(calls[1].init?.body));
  assert.deepEqual(mail.from, settings.from);
  assert.equal(mail.to, 'me@example.com');
  assert.equal(mail.reply_to, 'ada@example.org');
  assert.equal(mail.subject, 'Portfolio contact: Ada');
  assert.match(mail.text, /Name: Ada\nEmail: ada@example.org\n\nHello/);
});

test('a filled honeypot looks like success but sends nothing', async () => {
  const { fn, calls } = mockFetch(true);
  const res = await handleContact(post({ ...full, website: 'http://spam' }), env, settings, fn);
  assert.equal(res.status, 200);
  assert.equal(calls.length, 0);
});

test('invalid input is a 400 and never reaches Turnstile', async () => {
  const { fn, calls } = mockFetch(true);
  const res = await handleContact(post({ ...full, email: 'nope' }), env, settings, fn);
  assert.equal(res.status, 400);
  const body = (await res.json()) as { errors: Record<string, string> };
  assert.ok(body.errors.email);
  assert.equal(calls.length, 0);
});

test('a missing or failed Turnstile token is a 403 and nothing is sent', async () => {
  const none = mockFetch(true);
  const r1 = await handleContact(post(good), env, settings, none.fn);
  assert.equal(r1.status, 403);
  assert.equal(none.calls.length, 0);

  const bad = mockFetch(false);
  const r2 = await handleContact(
    post(full),
    { ...env, TURNSTILE_SECRET_KEY: FAIL },
    settings,
    bad.fn,
  );
  assert.equal(r2.status, 403);
  assert.equal(bad.calls.length, 1);
});

test('upstream failures are a generic 502 that leaks nothing', async () => {
  for (const m of [mockFetch(true, 403), mockFetch(true, 'throw'), mockFetch('throw')]) {
    const res = await handleContact(post(full), env, settings, m.fn);
    assert.equal(res.status, 502);
    const text = await res.text();
    assert.ok(!text.includes('token') && !text.includes('10102') && !text.includes('example.com'));
  }
});

test('missing configuration is a 500', async () => {
  for (const key of Object.keys(env)) {
    const { fn, calls } = mockFetch(true);
    const res = await handleContact(post(full), { ...env, [key]: undefined }, settings, fn);
    assert.equal(res.status, 500, key);
    assert.equal(calls.length, 0);
  }
});

test('only POST is allowed, and oversized bodies are refused', async () => {
  const { fn, calls } = mockFetch(true);
  const get = await handleContact(new Request('https://husnjak.me/api/contact'), env, settings, fn);
  assert.equal(get.status, 405);
  assert.equal(get.headers.get('allow'), 'POST');

  const big = await handleContact(
    post({ ...full, message: 'a'.repeat(MAX_BODY_BYTES) }),
    env,
    settings,
    fn,
  );
  assert.equal(big.status, 413);
  assert.equal(calls.length, 0);
});

test('the send request body has exactly the shape the Email Sending API documents', async () => {
  const { fn, calls } = mockFetch(true);
  await handleContact(post(full), env, settings, fn);
  const mail = JSON.parse(String(calls[1].init?.body));
  // from is an object; to and reply_to are plain strings; no html and no custom headers.
  assert.deepEqual(mail, {
    from: { address: 'ivan@husnjak.me', name: 'husnjak.me contact form' },
    to: 'me@example.com',
    reply_to: 'ada@example.org',
    subject: 'Portfolio contact: Ada',
    text: `Name: Ada\nEmail: ada@example.org\n\n${good.message}\n`,
  });
  assert.deepEqual(Object.keys(mail).sort(), ['from', 'reply_to', 'subject', 'text', 'to']);
});

function captureErrors() {
  const logged: string[] = [];
  const original = console.error;
  console.error = (...args: unknown[]) => void logged.push(args.join(' '));
  return { logged, restore: () => (console.error = original) };
}

const rejectingFetch = (errors: object[]) => async (url: string) =>
  url.includes('turnstile')
    ? new Response(JSON.stringify({ success: true }))
    : new Response(JSON.stringify({ success: false, errors }), { status: 400 });

test('describeValue reports length, edge whitespace and control char codes only', () => {
  assert.deepEqual(describeValue('abc'), { length: 3, edgeWhitespace: false, controlChars: [] });
  assert.deepEqual(describeValue(' abc'), { length: 4, edgeWhitespace: true, controlChars: [] });
  assert.deepEqual(describeValue('abc\n'), { length: 4, edgeWhitespace: true, controlChars: [10] });
  // A newline is normal in the body, so it is not reported there; other control characters are.
  assert.deepEqual(describeValue('a\nb\tc\r\u0000', true), {
    length: 7,
    edgeWhitespace: false, // trim() does not strip NUL, so only the control char list shows it
    controlChars: [0, 9, 13],
  });
  assert.deepEqual(describeValue('a\nb', false).controlChars, [10]);
});

test('a failed send logs every API error field and the shape of the values', async () => {
  const cap = captureErrors();
  try {
    const errors = [
      {
        code: 10202,
        message: 'email.sending.error.email.invalid',
        source: { pointer: '/to' },
      },
    ];
    // The destination secret has a trailing newline, as if pasted with one.
    const res = await handleContact(
      post(full),
      { ...env, CONTACT_TO: 'me@example.com\n' },
      settings,
      rejectingFetch(errors),
    );
    assert.equal(res.status, 502);
  } finally {
    cap.restore();
  }
  assert.equal(cap.logged.length, 1);
  const [, status, json] = cap.logged[0].match(/^contact: send failed (\d+) (.*)$/s)!;
  assert.equal(status, '400');
  assert.deepEqual(JSON.parse(json), {
    errors: [
      {
        code: 10202,
        message: 'email.sending.error.email.invalid',
        source: { pointer: '/to' },
      },
    ],
    fields: {
      to: { length: 15, edgeWhitespace: true, controlChars: [10] },
      reply_to: { length: 15, edgeWhitespace: false, controlChars: [] },
      subject: { length: 22, edgeWhitespace: false, controlChars: [] },
      // The body always ends with a newline, so edgeWhitespace is true for text by design.
      text: { length: 64, edgeWhitespace: true, controlChars: [] },
    },
  });
});

test('the failure log never contains the token, addresses or message text', async () => {
  const cap = captureErrors();
  try {
    await handleContact(post(full), env, settings, rejectingFetch([{ code: 1, message: 'x' }]));
  } finally {
    cap.restore();
  }
  const all = cap.logged.join('\n');
  for (const secret of ['token', 'ada@example.org', 'me@example.com', 'Ada', good.message]) {
    assert.ok(!all.includes(secret), secret);
  }
});

test('to and reply_to are trimmed before sending', async () => {
  const { fn, calls } = mockFetch(true);
  const res = await handleContact(
    post(full),
    { ...env, CONTACT_TO: '  me@example.com\n' },
    settings,
    fn,
  );
  assert.equal(res.status, 200);
  const mail = JSON.parse(String(calls[1].init?.body));
  assert.equal(mail.to, 'me@example.com');
  assert.equal(mail.reply_to, 'ada@example.org');
});

test('a destination secret that is only whitespace counts as missing', async () => {
  const { fn, calls } = mockFetch(true);
  const res = await handleContact(post(full), { ...env, CONTACT_TO: ' \n' }, settings, fn);
  assert.equal(res.status, 500);
  assert.equal(calls.length, 0);
});
