import { useAppDispatch } from '../../store';
import { openLeadPopup, openMeasurementModal } from '../../store/slices/uiSlice';
import { ConsultationBanner, EditorialHero } from '../components/design-system/LuxuryUI';

const SERVICE_BLOCKS = [
  {
    eyebrow: '01 / DESIGN COORDINATION',
    title: 'CUSTOMIZATION & SWATCH SELECTION',
    description:
      'Tailored guidance in selecting carpets, engineered timber, SPC, and vinyl aligned with your architectural drawings, colour palette, acoustic needs, and project budget.',
    image: '/serviceImg/room1.jpeg',
    tone: 'olive' as const,
  },
  {
    eyebrow: '02 / LAYOUT & QUANTITIES',
    title: 'MEASUREMENT & WASTAGE PLANNING',
    description:
      'Detailed review of floor plans, surface conditions, and room dimensions to calculate accurate material quantities and minimize roll or plank wastage. On-site measurement availability is confirmed per enquiry.',
    image: '/serviceImg/company1.jpeg',
    tone: 'slate' as const,
  },
  {
    eyebrow: '03 / LOGISTICS',
    title: 'SUPPLY & BULK DELIVERY COORDINATION',
    description:
      'Structured coordination with vetted suppliers for material sourcing, protective packaging, dispatch, and scheduled delivery across residential, corporate, and hospitality sites.',
    image: '/serviceImg/woodenhall2.jpeg',
    tone: 'olive' as const,
  },
  {
    eyebrow: '04 / EXECUTION SCOPE',
    title: 'SPECIALIST INSTALLATION COORDINATION',
    description:
      'Where a project requires installation, execution scope, specialist service providers, location coverage, and commercial terms are coordinated and agreed clearly prior to commitment.',
    image: '/productImg/Axminister Carpet 2.jpeg',
    tone: 'slate' as const,
  },
];

export function ServicesPage() {
  const dispatch = useAppDispatch();

  return (
    <div className="bg-[#F7F5EF] text-[#24231F] min-h-screen">
      <EditorialHero
        eyebrow="END-TO-END PROJECT SUPPORT"
        title="SERVICES & COORDINATION"
        description="From material specification and physical swatches to layout sizing, supply planning, and installation coordination."
        backgroundImage="/serviceImg/company.jpeg"
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Services' }]}
      />

      <div className="max-w-[1440px] mx-auto px-2 sm:px-3 py-3 space-y-3">
        {SERVICE_BLOCKS.map((srv, idx) => {
          const reverse = idx % 2 === 1;
          const panelBg = srv.tone === 'olive' ? 'bg-[#929082]' : 'bg-[#434D5B]';
          return (
            <section key={srv.title} className="grid grid-cols-1 lg:grid-cols-12 gap-1.5">
              <div
                className={`lg:col-span-7 min-h-[320px] lg:min-h-[420px] overflow-hidden bg-[#2E3338] ${
                  reverse ? 'lg:order-2' : ''
                }`}
              >
                <img
                  src={srv.image}
                  alt={srv.title}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>

              <div
                className={`lg:col-span-5 ${panelBg} text-white p-8 sm:p-12 flex flex-col justify-between space-y-6 ${
                  reverse ? 'lg:order-1 rounded-bl-[56px]' : 'rounded-br-[56px]'
                }`}
              >
                <div className="space-y-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-white/75">
                    {srv.eyebrow}
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-bold uppercase tracking-[0.04em]">
                    {srv.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
                    {srv.description}
                  </p>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() =>
                      idx === 1
                        ? dispatch(openMeasurementModal())
                        : dispatch(openLeadPopup({ sourcePage: '/services' }))
                    }
                    className="bg-white px-6 py-2.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#24231F] hover:bg-[#24231F] hover:text-white transition"
                  >
                    {idx === 1 ? 'REQUEST MEASUREMENT' : 'DISCUSS YOUR PROJECT'}
                  </button>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      <div className="bg-[#929082] py-4 mt-3">
        <ConsultationBanner
          onOpenQuote={() => dispatch(openLeadPopup({ sourcePage: '/services' }))}
        />
      </div>
    </div>
  );
}
