import { ArrowRight } from 'lucide-react';
import { HERO_IMAGE } from '../data/catalog';
import { ResilientImage } from './ResilientImage';

interface HeroProps {
  onRequestCustom: () => void;
}

export function Hero({ onRequestCustom }: HeroProps) {
  return (
    <section
      id="top"
      aria-label="Cairn & Linen introduction"
      className="relative overflow-hidden bg-[#E9D9CE]"
    >
      <div className="relative min-h-[520px] sm:min-h-[580px] lg:min-h-[650px] flex items-center">
        {/* Background architectural interior photograph */}
        <div className="absolute inset-0">
          <ResilientImage
            src={HERO_IMAGE.src}
            alt={HERO_IMAGE.alt}
            loading="eager"
            className="h-full w-full object-cover object-[76%_center] sm:object-[68%_center] lg:object-center"
          />
          {/* Measured warm scrim keeping copy legible against plaster wall */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#F2E6DD]/96 via-[#F2E6DD]/88 to-[#F2E6DD]/65 sm:via-[#F2E6DD]/76 sm:to-[#F2E6DD]/20 md:via-[#F2E6DD]/62 md:to-transparent"
          />
        </div>

        {/* Hero text column */}
        <div className="relative z-10 mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-24 lg:py-28">
          <div className="max-w-xl">
            <p className="text-[11px] sm:text-xs font-medium uppercase tracking-[0.12em] sm:tracking-[0.18em] text-[#7D482B]">
              Thoughtful spaces, tactile materials
            </p>
            <h1 className="mt-4 font-serif text-4xl font-normal leading-[1.08] tracking-[-0.015em] text-[#211A17] text-balance sm:text-5xl lg:text-[3.75rem]">
              Interior design &amp; quiet objects for warm living
            </h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-[#211A17]/85 sm:text-[1.0625rem]">
              Architectural room planning, limewash finishes, and small-batch lighting, oak
              seating, and stone pieces curated to bring calm structure to your home.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
              <a
                href="#arrangements"
                className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#B77E5C] px-6 py-3 text-sm font-medium text-[#211A17] transition-colors duration-150 hover:bg-[#A86F4D] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#211A17]"
              >
                Shop the collection
              </a>
              <a
                href="#contact"
                onClick={onRequestCustom}
                className="inline-flex min-h-[44px] items-center text-sm font-medium text-[#211A17] underline decoration-[#211A17]/45 underline-offset-4 transition-colors duration-150 hover:decoration-[#211A17] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7D482B]"
              >
                Book a design consultation
              </a>
            </div>
          </div>
        </div>

        {/* Subtle bottom-corner collection link */}
        <div className="absolute bottom-5 right-5 z-10 hidden sm:block lg:bottom-8 lg:right-10">
          <a
            href="#arrangements"
            className="inline-flex items-center gap-2 rounded-md bg-[#FBF7F3]/92 px-4 py-2 text-xs font-medium tracking-wide text-[#211A17] border border-[#211A17]/15 transition-colors duration-150 hover:bg-[#FBF7F3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#211A17]"
          >
            <span>Explore lighting &amp; stone</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
