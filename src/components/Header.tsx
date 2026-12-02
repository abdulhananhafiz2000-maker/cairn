import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Shop', href: '#arrangements' },
  { label: 'Design Services', href: '#services' },
  { label: 'Our Studio', href: '#story' },
  { label: 'Contact', href: '#contact' },
];

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const handleLinkClick = () => {
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#211A17]/12 bg-[#FBF7F3]/95 backdrop-blur-xs">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-5 sm:px-8">
        {/* Zone 1: Single-line typographic wordmark */}
        <a
          href="#top"
          className="font-serif text-2xl font-medium tracking-[-0.02em] text-[#211A17] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7D482B]"
        >
          Cairn &amp; Linen
        </a>

        {/* Zone 2: Desktop single-line navigation links */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-[#211A17]/85 underline-offset-4 transition-colors duration-150 hover:text-[#211A17] hover:underline whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7D482B]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action on desktop / compact menu trigger on mobile */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#arrangements"
            className="hidden md:inline-flex items-center justify-center rounded-md bg-[#B77E5C] px-5 py-2.5 text-sm font-medium text-[#211A17] transition-colors duration-150 hover:bg-[#A86F4D] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#211A17]"
          >
            Shop Objects
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#211A17]/20 bg-[#F2E6DD] text-[#211A17] transition-colors hover:bg-[#E9D9CE] md:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#211A17]"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile slide-down drawer — intentionally compact, does not obscure whole viewport */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation-drawer"
          className="border-t border-[#211A17]/12 bg-[#FBF7F3] px-5 pb-5 pt-3 shadow-md md:hidden"
        >
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={handleLinkClick}
                className="flex min-h-[44px] items-center rounded-md px-3 text-base font-medium text-[#211A17] transition-colors hover:bg-[#F2E6DD] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7D482B]"
              >
                {item.label}
              </a>
            ))}
            <div className="mt-2 pt-2 border-t border-[#211A17]/10">
              <a
                href="#arrangements"
                onClick={handleLinkClick}
                className="flex min-h-[44px] w-full items-center justify-center rounded-md bg-[#B77E5C] px-5 py-2.5 text-sm font-medium text-[#211A17] transition-colors hover:bg-[#A86F4D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#211A17]"
              >
                Shop Objects
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
