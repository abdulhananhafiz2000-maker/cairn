import { useState } from 'react';
import { validateNewsletterEmail } from '../utils/storefrontLogic';

interface FooterProps {
  onOpenContactForm: (topic?: string) => void;
  onOpenBasket: () => void;
  onOpenAdmin: () => void;
}

export function Footer({ onOpenContactForm, onOpenBasket, onOpenAdmin }: FooterProps) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [subscribedEmail, setSubscribedEmail] = useState<string | null>(null);

  const handleSubscribe = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationError = validateNewsletterEmail(email);
    if (validationError) {
      setError(validationError);
      setSubscribedEmail(null);
      return;
    }
    setError(null);
    setSubscribedEmail(email.trim());
    setEmail('');
  };

  return (
    <footer className="border-t border-[#211A17]/15 bg-[#FBF7F3] text-[#211A17]">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Brand & Newsletter */}
          <div className="lg:col-span-5">
            <a
              href="#top"
              className="font-serif text-2xl font-medium tracking-[-0.02em] text-[#211A17] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7D482B]"
            >
              Cairn &amp; Linen
            </a>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#544741]">
              Interior architecture, natural plaster finishes, and sculptural stone, oak, and linen
              objects shaped for calm rooms.
            </p>

            <form onSubmit={handleSubscribe} noValidate className="mt-7 max-w-sm">
              <label htmlFor="newsletter-email" className="block text-sm font-medium text-[#211A17]">
                Studio journal
              </label>
              <p className="mt-1 text-xs text-[#544741]">
                Preview our newsletter field below (frontend demo only).
              </p>
              <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
                <input
                  id="newsletter-email"
                  name="newsletterEmail"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError(null);
                  }}
                  aria-invalid={Boolean(error)}
                  aria-describedby={
                    error
                      ? 'newsletter-error'
                      : subscribedEmail
                        ? 'newsletter-success'
                        : undefined
                  }
                  placeholder="Enter your email"
                  className="min-h-[44px] flex-1 rounded-md border border-[#211A17]/25 bg-[#F2E6DD]/55 px-3.5 py-2 text-sm text-[#211A17] placeholder:text-[#544741]/65 focus:border-[#7D482B] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#7D482B]"
                />
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-md bg-[#211A17] px-5 py-2.5 text-sm font-medium text-[#FBF7F3] transition-colors duration-150 hover:bg-[#3A2E29] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7D482B]"
                >
                  Subscribe
                </button>
              </div>
              {error && (
                <p id="newsletter-error" className="mt-2 text-xs font-medium text-[#7D482B]">
                  {error}
                </p>
              )}
              {subscribedEmail && (
                <p
                  id="newsletter-success"
                  role="status"
                  className="mt-2 text-xs leading-relaxed text-[#544741]"
                >
                  Frontend demo: &ldquo;{subscribedEmail}&rdquo; passed validation. No mailing list
                  provider is connected on this static site.
                </p>
              )}
            </form>
          </div>

          {/* Link Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7 lg:pl-8">
            <div>
              <h3 className="text-xs font-medium uppercase tracking-[0.16em] text-[#7D482B]">
                Shop
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <a
                    href="#arrangements"
                    className="text-[#544741] underline-offset-4 hover:text-[#211A17] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7D482B]"
                  >
                    Lighting &amp; stone
                  </a>
                </li>
                <li>
                  <a
                    href="#arrangements"
                    className="text-[#544741] underline-offset-4 hover:text-[#211A17] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7D482B]"
                  >
                    Timber seating
                  </a>
                </li>
                <li>
                  <a
                    href="#arrangements"
                    className="text-[#544741] underline-offset-4 hover:text-[#211A17] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7D482B]"
                  >
                    Woven textiles
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenBasket}
                    className="text-left text-[#544741] underline-offset-4 hover:text-[#211A17] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7D482B]"
                  >
                    View basket
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-medium uppercase tracking-[0.16em] text-[#7D482B]">
                Help
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <a
                    href="#contact"
                    onClick={() => onOpenContactForm('Material palette advice')}
                    className="text-[#544741] underline-offset-4 hover:text-[#211A17] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7D482B]"
                  >
                    Stone &amp; oak care
                  </a>
                </li>
                <li>
                  <a
                    href="#contact"
                    onClick={() => onOpenContactForm('Room styling & curation')}
                    className="text-[#544741] underline-offset-4 hover:text-[#211A17] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7D482B]"
                  >
                    Room styling guidance
                  </a>
                </li>
                <li>
                  <a
                    href="#contact"
                    onClick={() => onOpenContactForm('Full-room interior design')}
                    className="text-[#544741] underline-offset-4 hover:text-[#211A17] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7D482B]"
                  >
                    Project consultations
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-medium uppercase tracking-[0.16em] text-[#7D482B]">
                About
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <a
                    href="#story"
                    className="text-[#544741] underline-offset-4 hover:text-[#211A17] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7D482B]"
                  >
                    Our philosophy
                  </a>
                </li>
                <li>
                  <a
                    href="#services"
                    className="text-[#544741] underline-offset-4 hover:text-[#211A17] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7D482B]"
                  >
                    Design services
                  </a>
                </li>
                <li>
                  <a
                    href="#contact"
                    onClick={() => onOpenContactForm()}
                    className="text-[#544741] underline-offset-4 hover:text-[#211A17] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7D482B]"
                  >
                    Studio contact
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenAdmin}
                    className="text-left text-[#544741] underline-offset-4 hover:text-[#211A17] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7D482B]"
                  >
                    Studio Admin
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 border-t border-[#211A17]/12 pt-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs text-[#544741]">
          <p>&copy; 2026 Cairn &amp; Linen. All rights reserved.</p>
          <p>Interior design studio &amp; sculptural home objects (PKR).</p>
        </div>
      </div>
    </footer>
  );
}
