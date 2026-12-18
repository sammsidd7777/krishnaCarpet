import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { useAppDispatch } from '../../store';
import { openLeadPopup } from '../../store/slices/uiSlice';
import { ConsultationBanner, EditorialHero } from '../components/design-system/LuxuryUI';

export function AboutPage() {
  const dispatch = useAppDispatch();

  return (
    <div className="bg-[#F7F5EF] text-[#24231F] min-h-screen">
      <EditorialHero
        eyebrow="ESTABLISHED 1 FEBRUARY 2010 · NEW DELHI"
        title="ABOUT KRISHNA CARPET"
        description="Flooring choices, thoughtfully sourced. Serving residential, commercial, and hospitality interiors across India with curated carpets, timber, SPC, vinyl, and outdoor decking."
        backgroundImage="/serviceImg/room1.jpeg"
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'About Us' }]}
      />

      <div className="max-w-[1440px] mx-auto px-2 sm:px-3 py-3 space-y-3">
        {/* Split 1: Company Story (58% Photo / 42% Olive-Taupe Curved BR) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-1.5">
          <div className="lg:col-span-7 min-h-[360px] lg:min-h-[500px] overflow-hidden bg-[#2E3338]">
            <img
              src="/serviceImg/woodenhall1.jpeg"
              alt="Krishna Enterprises Story"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="lg:col-span-5 bg-[#929082] text-white p-8 sm:p-12 rounded-br-[64px] md:rounded-br-[84px] flex flex-col justify-between space-y-8">
            <div className="space-y-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-white/80">
                OUR STORY
              </p>
              <h2 className="text-3xl font-bold uppercase tracking-[0.05em]">
                16+ YEARS OF FLOORING SOURCING
              </h2>
              <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
                Active in the flooring trade since 1 February 2010, Krishna Enterprises operates as a dedicated flooring products trading and supply business in New Delhi. We source carpets, engineered wood, bamboo, waterproof SPC, vinyl, and outdoor decking through vetted external manufacturers and suppliers.
              </p>
              <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
                Our goal is simple: help homeowners, architects, interior designers, and corporate buyers evaluate real specifications side by side and choose materials suited to space usage, acoustics, and budget.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-white/25 pt-5 text-[11px]">
              <div>
                <p className="text-xl font-bold">2010</p>
                <p className="text-white/75 uppercase tracking-wider text-[10px]">Established</p>
              </div>
              <div>
                <p className="text-xl font-bold">12+</p>
                <p className="text-white/75 uppercase tracking-wider text-[10px]">Categories</p>
              </div>
              <div>
                <p className="text-xl font-bold">GST</p>
                <p className="text-white/75 uppercase tracking-wider text-[10px]">Registered</p>
              </div>
            </div>
          </div>
        </section>

        {/* Split 2: Craftsmanship & Quality (Reversed 50% #434D5B / 50% Photo) */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-1.5">
          <div className="bg-[#434D5B] text-white p-8 sm:p-12 flex flex-col justify-between space-y-8 order-2 lg:order-1">
            <div className="space-y-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-white/75">
                EXPERTISE &amp; PILLARS
              </p>
              <h2 className="text-3xl font-bold uppercase tracking-[0.05em]">
                SPECIFICATION-LED GUIDANCE
              </h2>
              <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
                Rather than pushing generic stock, we coordinate physical swatch reviews, technical datasheets, layout quantity calculations, and dependable bulk supply scheduling.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-5 border-t border-white/20 pt-6 text-xs">
              <div>
                <p className="font-bold uppercase tracking-[0.14em]">01. PRODUCT RANGE</p>
                <p className="mt-1 text-white/75">
                  Modular carpet tiles, Axminster &amp; broadloom carpets, oak timber, SPC, vinyl, and outdoor turf.
                </p>
              </div>
              <div>
                <p className="font-bold uppercase tracking-[0.14em]">02. SWATCH COORDINATION</p>
                <p className="mt-1 text-white/75">
                  Physical sample review to confirm colour shade, pile weight, and surface finish before ordering.
                </p>
              </div>
              <div>
                <p className="font-bold uppercase tracking-[0.14em]">03. PROJECT FOCUS</p>
                <p className="mt-1 text-white/75">
                  Dedicated supply planning for offices, hotels, cinemas, retail showrooms, and private residences.
                </p>
              </div>
              <div>
                <p className="font-bold uppercase tracking-[0.14em]">04. TRANSPARENCY</p>
                <p className="mt-1 text-white/75">
                  Clear commercial terms, honest material comparisons, and specialist installation coordination per project.
                </p>
              </div>
            </div>

            <div>
              <Link
                to="/collections"
                className="inline-flex items-center gap-2 bg-white px-6 py-2.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#24231F] hover:bg-[#929082] hover:text-white transition"
              >
                EXPLORE COLLECTIONS <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="min-h-[340px] lg:min-h-[480px] overflow-hidden bg-[#2E3338] order-1 lg:order-2">
            <img
              src="/serviceImg/company1.jpeg"
              alt="Krishna Carpet Quality and Craftsmanship"
              className="h-full w-full object-cover"
            />
          </div>
        </section>
      </div>

      <div className="bg-[#929082] py-4 mt-3">
        <ConsultationBanner
          onOpenQuote={() => dispatch(openLeadPopup({ sourcePage: '/about' }))}
        />
      </div>
    </div>
  );
}
