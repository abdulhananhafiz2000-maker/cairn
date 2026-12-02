import { STORY_IMAGE } from '../data/catalog';
import { ResilientImage } from './ResilientImage';

interface StorySectionProps {
  onCreateCustomClick: () => void;
}

export function StorySection({ onCreateCustomClick }: StorySectionProps) {
  return (
    <section
      id="story"
      aria-labelledby="story-heading"
      className="bg-[#FBF7F3] pt-20 pb-20 sm:pt-24 sm:pb-24 lg:pt-28 lg:pb-16"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left editorial copy */}
          <div className="lg:col-span-6 lg:pr-2">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#7D482B]">
              Materiality &amp; Proportion
            </p>
            <h2
              id="story-heading"
              className="mt-3 max-w-md font-serif text-3xl font-normal leading-tight text-[#211A17] sm:text-4xl lg:text-[2.85rem]"
            >
              Rooms built to <span className="whitespace-nowrap">settle with time</span>
            </h2>

            <div className="mt-6 space-y-4 text-base leading-relaxed text-[#544741]">
              <p>
                Good rooms rely on quiet bones before decoration. We work with mineral limewash
                plaster, honed travertine, soap-finished white oak, and heavy Belgian linen—honest
                surfaces that soften daylight and gain character through daily use.
              </p>
              <p>
                Whether shaping a single reading corner or specifying lighting and joinery across an
                entire residence, our studio favours calm proportion over fleeting trends.
              </p>
            </div>

            <div className="mt-8">
              <a
                href="#contact"
                onClick={onCreateCustomClick}
                className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#B77E5C] px-6 py-3 text-sm font-medium text-[#211A17] transition-colors duration-150 hover:bg-[#A86F4D] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#211A17]"
              >
                Start a room project
              </a>
            </div>
          </div>

          {/* Right tall arched still-life with gentle desktop overlap into following clay section */}
          <div className="lg:col-span-6">
            <div className="mx-auto max-w-md lg:ml-auto lg:mr-0 lg:-mb-24 relative z-10">
              <div className="aspect-[3/4] w-full overflow-hidden arch-top border border-[#211A17]/75 bg-[#E9D9CE] shadow-sm">
                <ResilientImage
                  src={STORY_IMAGE.src}
                  alt={STORY_IMAGE.alt}
                  fallbackTitle="Oak & Plaster Room Study"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
