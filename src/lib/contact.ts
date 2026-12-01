// Contact form logic. Pure functions plus one handler that takes `fetch` as an argument, so the
// tests can run the whole flow without the network. Used by functions/api/contact.ts (server)
// and by the form script (the same validation runs in the browser for quick feedback).

export const LIMITS = {
  name: { min: 1, max: 100 },
  email: { min: 3, max: 254 },
  message: { min: 10, max: 5000 },
} as const;

/** Whole request body limit in bytes; a full message is about 5 KB. */
export const MAX_BODY_BYTES = 16 * 1024;

export type Field = 'name' | 'email' | 'message';
export type ContactData = Record<Field, string>;
export type ValidationResult =
  { ok: true; data: ContactData } | { ok: false; errors: Partial<Record<Field, string>> };

// Control characters (including CR and LF) have no place in a name or an address; they are the
// way to inject mail headers.
// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u001f\u007f]/;
// One address, no spaces, quotes or angle brackets. Deliberately stricter than the RFC, because
// the value becomes the Reply-To address.
const EMAIL =
  /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+$/;

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

export function validateContact(input: Record<string, unknown>): ValidationResult {
  const data: ContactData = {
    name: text(input.name),
    email: text(input.email),
    message: text(input.message),
  };
  const errors: Partial<Record<Field, string>> = {};

  if (data.name.length < LIMITS.name.min) errors.name = 'Enter your name.';
  else if (data.name.length > LIMITS.name.max)
    errors.name = `Use at most ${LIMITS.name.max} characters.`;
  else if (CONTROL.test(data.name)) errors.name = 'Remove line breaks and special characters.';

  if (data.email.length < LIMITS.email.min) errors.email = 'Enter your email address.';
  else if (data.email.length > LIMITS.email.max || !EMAIL.test(data.email))
    errors.email = 'Enter a valid email address, like name@example.com.';

  if (data.message.length < LIMITS.message.min)
    errors.message = `Write at least ${LIMITS.message.min} characters.`;
  else if (data.message.length > LIMITS.message.max)
    errors.message = `Use at most ${LIMITS.message.max} characters.`;

  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data };
}

export interface ContactEnv {
  TURNSTILE_SECRET_KEY?: string;
  EMAIL_API_TOKEN?: string;
  CF_ACCOUNT_ID?: string;
  CONTACT_TO?: string;
}

export interface ContactSettings {
  from: { address: string; name: string };
}

type FetchFn = (input: string, init?: RequestInit) => Promise<Response>;

const TURNSTILE_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const sendUrl = (accountId: string) =>
  `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/email/sending/send`;

const json = (status: number, body: { ok: boolean; message?: string; errors?: object }) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });

/**
 * Privacy-safe description of a value for the failure log: its length, whether it has leading or
 * trailing whitespace, and the char codes (below 32) of any control characters. Never the value.
 * A newline is normal in the email body, so it is allowed there.
 */
export function describeValue(value: string, allowNewline = false) {
  const codes = new Set<number>();
  for (const ch of value) {
    const code = ch.charCodeAt(0);
    if (code < 32 && !(allowNewline && code === 10)) codes.add(code);
  }
  return {
    length: value.length,
    edgeWhitespace: value !== value.trim(),
    controlChars: [...codes].sort((a, b) => a - b),
  };
}

/** One error object from the API, with every field kept (code, message, source.pointer, ...). */
function describeError(error: unknown) {
  if (typeof error !== 'object' || error === null) return String(error).slice(0, 200);
  return JSON.parse(
    JSON.stringify(error, (_key, v) => (typeof v === 'string' ? v.slice(0, 200) : v)),
  );
}

const FAILED = 'Sending failed. Please try again later or use one of the other ways to contact me.';

export async function handleContact(
  request: Request,
  env: ContactEnv,
  settings: ContactSettings,
  fetchFn: FetchFn = fetch,
): Promise<Response> {
  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ ok: false, message: 'Method not allowed.' }), {
      status: 405,
      headers: { allow: 'POST', 'content-type': 'application/json', 'cache-control': 'no-store' },
    });
  }

  const declared = Number(request.headers.get('content-length') ?? 0);
  if (declared > MAX_BODY_BYTES) return json(413, { ok: false, message: 'Message too large.' });

  let form: FormData;
  try {
    const raw = await request.text();
    // content-length can be missing or wrong, so the real size is checked as well.
    if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES)
      return json(413, { ok: false, message: 'Message too large.' });
    form = await new Request(request.url, {
      method: 'POST',
      headers: { 'content-type': request.headers.get('content-type') ?? '' },
      body: raw,
    }).formData();
  } catch {
    return json(400, { ok: false, message: 'Could not read the form.' });
  }

  // Honeypot: a person never sees this field. Pretend it worked and send nothing.
  const trap = form.get('website');
  if (typeof trap === 'string' && trap.trim() !== '') return json(200, { ok: true });

  const result = validateContact({
    name: form.get('name'),
    email: form.get('email'),
    message: form.get('message'),
  });
  if (!result.ok) return json(400, { ok: false, errors: result.errors });

  const { TURNSTILE_SECRET_KEY, EMAIL_API_TOKEN, CF_ACCOUNT_ID, CONTACT_TO } = env;
  if (!TURNSTILE_SECRET_KEY || !EMAIL_API_TOKEN || !CF_ACCOUNT_ID || !CONTACT_TO?.trim()) {
    console.error('contact: missing configuration');
    return json(500, { ok: false, message: FAILED });
  }

  const token = form.get('cf-turnstile-response');
  if (typeof token !== 'string' || token === '' || token.length > 2048) {
    return json(403, { ok: false, message: 'Please complete the spam check and try again.' });
  }

  const check = new URLSearchParams({ secret: TURNSTILE_SECRET_KEY, response: token });
  const ip = request.headers.get('CF-Connecting-IP');
  if (ip) check.set('remoteip', ip);
  try {
    const res = await fetchFn(TURNSTILE_URL, { method: 'POST', body: check });
    const outcome = (await res.json()) as { success?: boolean };
    if (!outcome.success) {
      return json(403, { ok: false, message: 'The spam check failed. Please try again.' });
    }
  } catch {
    console.error('contact: turnstile unreachable');
    return json(502, { ok: false, message: FAILED });
  }

  const { name, email, message } = result.data;
  // The secret can carry a stray space or newline from pasting it into the dashboard, so both
  // addresses are trimmed before they are sent. (email was already trimmed by validateContact.)
  const mail = {
    from: settings.from,
    to: CONTACT_TO.trim(),
    reply_to: email.trim(),
    subject: `Portfolio contact: ${name}`,
    text: `Name: ${name}\nEmail: ${email}\n\n${message}\n`,
  };
  try {
    const res = await fetchFn(sendUrl(CF_ACCOUNT_ID), {
      method: 'POST',
      headers: {
        authorization: `Bearer ${EMAIL_API_TOKEN}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify(mail),
    });
    if (!res.ok) {
      const body = (await res.json().catch(() => null)) as { errors?: unknown[] } | null;
      // Diagnostics for a rejected send. Only Cloudflare's own error fields and the shape of our
      // values are logged: never the token, the addresses or the message text.
      // `to` is described as it came from the secret (before trimming), to show what was stored.
      console.error(
        `contact: send failed ${res.status} ${JSON.stringify({
          errors: (body?.errors ?? []).map(describeError),
          fields: {
            to: describeValue(CONTACT_TO),
            reply_to: describeValue(mail.reply_to),
            subject: describeValue(mail.subject),
            text: describeValue(mail.text, true),
          },
        })}`,
      );
      return json(502, { ok: false, message: FAILED });
    }
  } catch {
    console.error('contact: send unreachable');
    return json(502, { ok: false, message: FAILED });
  }

  return json(200, { ok: true });
}
