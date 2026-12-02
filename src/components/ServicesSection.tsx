import { ArrowRight } from 'lucide-react';
import { SERVICE_OFFERINGS, type ServiceOffering } from '../data/catalog';
import { ServiceBotanicalArt } from './ServiceBotanicalArt';

interface ServicesSectionProps {
  onSelectService: (offering: ServiceOffering) => void;
}

export function ServicesSection({ onSelectService }: ServicesSectionProps) {
  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="bg-[#F2E6DD] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#7D482B]">
            Studio Services
          </p>
          <h2
            id="services-heading"
            className="mt-3 font-serif text-3xl font-normal leading-tight text-[#211A17] text-balance sm:text-4xl lg:text-[2.75rem]"
          >
            Spaces shaped around how you live
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#544741]">
            From single-room furniture and textile curation to full architectural interiors and
            ready-to-place studio pieces.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3 md:items-stretch">
          {SERVICE_OFFERINGS.map((offering) => (
            <article
              key={offering.id}
              className="group flex flex-col overflow-hidden arch-top border border-[#211A17]/15 bg-[#E9D9CE] transition-shadow duration-200 hover:shadow-md"
            >
              <div className="aspect-[3/4] w-full overflow-hidden border-b border-[#211A17]/12 bg-[#FBF7F3]">
                <ServiceBotanicalArt variant={offering.id} label={offering.imageAlt} />
              </div>

              <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                <div>
                  <h3 className="font-serif text-2xl font-medium leading-snug text-[#211A17]">
                    {offering.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#544741]">
                    {offering.description}
                  </p>
                </div>

                <div className="mt-6 pt-2">
                  <a
                    href={offering.targetSection}
                    onClick={() => onSelectService(offering)}
                    className="inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-[#7D482B] underline decoration-[#7D482B]/40 underline-offset-4 transition-colors duration-150 hover:text-[#211A17] hover:decoration-[#211A17] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7D482B]"
                  >
                    <span>{offering.ctaLabel}</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
