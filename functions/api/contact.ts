// Cloudflare Pages Function for POST /api/contact. All logic lives in src/lib/contact.ts.
// Secrets (TURNSTILE_SECRET_KEY, EMAIL_API_TOKEN, CONTACT_TO) come from the Pages project settings.
import { handleContact, type ContactEnv } from '../../src/lib/contact.ts';
import { contactForm } from '../../src/config/site.ts';

export const onRequest = ({ request, env }: { request: Request; env: ContactEnv }) =>
  handleContact(request, env, { from: contactForm.from });
