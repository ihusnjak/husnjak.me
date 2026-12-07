export const site = {
  name: 'Ivan Husnjak',
  domain: 'husnjak.me',
  role: 'Infrastructure, DevOps & Security Engineer',
  url: 'https://husnjak.me',
  description: 'Portfolio of Ivan Husnjak, Infrastructure, DevOps & Security Engineer.',
  repo: 'https://github.com/ihusnjak/husnjak.me',
} as const;

// Contact details only Ivan can supply. `null` renders a TODO(hus) placeholder instead of a link.
// `github` is derived from the repo owner above.
export const contact = {
  // Public address as two parts, so the full address is never in the HTML (see EmailLink.astro).
  // The link only works once Cloudflare Email Routing forwards this address.
  email: { user: 'ivan', domain: 'husnjak.me' } as { user: string; domain: string } | null,
  linkedin: 'https://www.linkedin.com/in/ivan-husnjak/' as string | null, // full profile URL
  github: 'https://github.com/ihusnjak',
  cv: '/cv/ivan-husnjak-cv.pdf', // path under /cv/ (file in public/cv/)
};

// Contact form. The Turnstile site key is public by design; the secret key lives only in the
// Cloudflare Pages settings. Local builds and CI use Cloudflare's official always-pass test key.
export const contactForm = {
  turnstileSiteKey: '0x4AAAAAAGa7F4X-OUNX52RL',
  turnstileTestSiteKey: '1x00000000000000000000AA',
  // One address only, so SPF/DKIM/DMARC alignment is simple. The destination is not in the repo:
  // it is the CONTACT_TO secret in the Pages settings.
  from: { address: 'ivan@husnjak.me', name: 'husnjak.me contact form' },
};

// Home page, beside the title block. The revisions table is generated from the case studies'
// `date` fields (src/lib/revisions.ts); only the first issue is fixed here. The notes are numbered
// in the order listed.
export const firstIssue = { date: '2026-11-30', description: 'First issue' };
export const drawingNotes: { lead: string; label: string; href: string }[] = [
  {
    lead: 'Latest:',
    label: 'hardening a public Headscale server',
    href: '/projects/headscale-hardening/',
  },
];

// Most featured case studies on Home (newest first); /projects/ lists all of them.
export const HOME_FEATURED_LIMIT = 4;

// Order matters: a page's position here is its sheet number in the title block (the case studies
// are numbered after these, see src/lib/sheets.ts).
export const nav = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about/' },
  { label: 'Experience', href: '/experience/' },
  { label: 'Projects', href: '/projects/' },
  { label: 'Contact', href: '/contact/' },
] as const;

export const normalizePath = (path: string) => (path.length > 1 ? path.replace(/\/$/, '') : path);
