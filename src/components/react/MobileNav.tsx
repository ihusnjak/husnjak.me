import { useEffect, useRef, useState } from 'react';
import ThemeToggle from './ThemeToggle';

type Item = { label: string; href: string };

interface Props {
  items: Item[];
  currentPath: string;
}

const normalize = (path: string) => (path.length > 1 ? path.replace(/\/$/, '') : path);

export default function MobileNav({ items, currentPath }: Props) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Esc closes the menu and returns focus to the button that opened it.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen((value) => !value)}
        className="border border-frame px-3 py-1 font-heading text-sm aria-expanded:border-blueline aria-expanded:bg-blueline aria-expanded:text-sheet"
      >
        Menu
      </button>
      <div
        id="mobile-menu"
        hidden={!open}
        className="absolute inset-x-0 top-full z-10 border-y border-frame bg-sheet"
      >
        <nav aria-label="Main">
          <ul>
            {items.map(({ label, href }) => {
              const active = normalize(currentPath) === normalize(href);
              return (
                <li key={href} className="border-b border-rule">
                  <a
                    href={href}
                    aria-current={active ? 'page' : undefined}
                    className={`block px-5 py-3 font-heading ${
                      active ? 'font-bold text-blueline underline' : 'text-graphite no-underline'
                    }`}
                  >
                    {label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="px-5 py-3">
          <ThemeToggle />
        </div>
      </div>
    </div>
  );
}
