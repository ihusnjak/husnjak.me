export const site = {
  name: 'Ivan Husnjak',
  domain: 'husnjak.me',
  role: 'Infrastructure and DevOps engineer',
  url: 'https://husnjak.me',
  description: 'Portfolio of Ivan Husnjak, infrastructure and DevOps engineer.',
  repo: 'https://github.com/ihusnjak/husnjak.me',
} as const;

// Order matters: a page's position here is its sheet number in the title block.
export const nav = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about/' },
  { label: 'Experience', href: '/experience/' },
  { label: 'Projects', href: '/projects/' },
  { label: 'Contact', href: '/contact/' },
] as const;

export const normalizePath = (path: string) => (path.length > 1 ? path.replace(/\/$/, '') : path);
