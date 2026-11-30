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

// Order matters: a page's position here is its sheet number in the title block.
export const nav = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about/' },
  { label: 'Experience', href: '/experience/' },
  { label: 'Projects', href: '/projects/' },
  { label: 'Contact', href: '/contact/' },
] as const;

export const normalizePath = (path: string) => (path.length > 1 ? path.replace(/\/$/, '') : path);
