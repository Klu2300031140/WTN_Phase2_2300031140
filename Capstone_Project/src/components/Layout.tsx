import { ReactNode, useEffect, useState } from 'react';
import { HeartPulse } from 'lucide-react';

const navItems = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'patients', label: 'Patients' },
  { key: 'doctors', label: 'Doctors' },
  { key: 'appointments', label: 'Appointments' },
  { key: 'records', label: 'Medical Records' },
];

export type ViewKey = (typeof navItems)[number]['key'];

export function Layout({
  view,
  onNavigate,
  children,
}: {
  view: ViewKey;
  onNavigate: (v: ViewKey) => void;
  children: ReactNode;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [view]);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-stone-100 bg-cream/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <button
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-2.5 text-left"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-soft">
              <HeartPulse size={20} />
            </span>
            <span>
              <span className="block font-display text-lg font-semibold leading-tight text-ink">
                Mercy General
              </span>
              <span className="block text-[11px] font-bold uppercase tracking-widest text-brand-600">
                Care Console
              </span>
            </span>
          </button>

          <nav className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => (
              <button
                key={item.key}
                onClick={() => onNavigate(item.key as ViewKey)}
                className={`rounded-xl px-3.5 py-2 text-sm font-bold transition ${
                  view === item.key
                    ? 'bg-brand-600 text-white shadow-soft'
                    : 'text-stone-600 hover:bg-stone-100'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <button
            className="rounded-xl px-3.5 py-2 text-sm font-bold text-stone-600 transition hover:bg-stone-100 md:hidden"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
          >
            {menuOpen ? 'Close' : 'Menu'}
          </button>
        </div>

        {menuOpen && (
          <nav className="animate-fade-up border-t border-stone-100 bg-cream px-4 pb-4 pt-2 md:hidden">
            {navItems.map((item) => (
              <button
                key={item.key}
                onClick={() => onNavigate(item.key as ViewKey)}
                className={`block w-full rounded-xl px-3.5 py-2.5 text-left text-sm font-bold transition ${
                  view === item.key ? 'bg-brand-600 text-white' : 'text-stone-600 hover:bg-stone-100'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        )}
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">{children}</main>

      <footer className="border-t border-stone-100 py-8 text-center text-xs text-stone-400">
        Mercy General Hospital — caring for people, first.
      </footer>
    </div>
  );
}
