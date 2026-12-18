import { useMemo, useState } from 'react';
import { MapPin } from 'lucide-react';
import { useGetPublicProjectsQuery } from '../../store/api/baseApi';
import { useAppDispatch } from '../../store';
import { openLeadPopup } from '../../store/slices/uiSlice';
import { ConsultationBanner, EditorialHero } from '../components/design-system/LuxuryUI';
import { BeforeAfterGallery } from '../components/BeforeAfterGallery';
import { BeforeAfterSlider } from './admin/components/BeforeAfterSlider';

export function PortfolioPage() {
  const dispatch = useAppDispatch();
  const { data: projRes, isLoading } = useGetPublicProjectsQuery();
  const projects: any[] = useMemo(
    () => (Array.isArray(projRes?.data) ? projRes.data : []),
    [projRes]
  );

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activePhotoMap, setActivePhotoMap] = useState<Record<string, number>>({});

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    projects.forEach((p) => p.category && set.add(p.category));
    return Array.from(set);
  }, [projects]);

  const filtered = useMemo(
    () =>
      selectedCategory === 'All'
        ? projects
        : projects.filter((p) => p.category === selectedCategory),
    [projects, selectedCategory]
  );

  return (
    <div className="bg-[#F7F5EF] text-[#24231F] min-h-screen">
      <EditorialHero
        eyebrow="SELECTED INSTALLATIONS"
        title="PROJECTS & PORTFOLIO"
        description="Explore completed corporate, hospitality, and residential carpet and flooring installations across India."
        backgroundImage="/serviceImg/company2.jpeg"
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Projects' }]}
      />

      <section className="max-w-[1440px] mx-auto px-2 sm:px-3 py-6 space-y-5">
        {/* Category Filters */}
        <div className="bg-white border border-[#E4E0D6] px-5 py-4 flex flex-wrap items-center gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 text-[11px] font-bold uppercase tracking-[0.16em] transition ${
                selectedCategory === cat
                  ? 'bg-[#434D5B] text-white'
                  : 'bg-[#F7F5EF] text-[#5C5952] hover:text-[#24231F]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Projects Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-96 bg-[#E4E0D6]/60 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {filtered.map((proj, idx) => {
              const afterImgs: string[] = proj.afterImages?.length ? proj.afterImages : proj.images || [];
              const beforeImg: string | undefined = proj.beforeImages?.[0];
              const activeIdx = activePhotoMap[proj._id] || 0;

              return (
                <article
                  key={proj._id}
                  className={`border border-[#E4E0D6] bg-white overflow-hidden flex flex-col justify-between ${
                    idx % 2 === 1 ? 'rounded-br-[48px]' : ''
                  }`}
                >
                  <div>
                    {beforeImg && afterImgs[0] ? (
                      <BeforeAfterSlider
                        beforeImage={beforeImg}
                        afterImage={afterImgs[activeIdx] || afterImgs[0]}
                        title={proj.title}
                        heightClass="h-72 sm:h-80"
                      />
                    ) : (
                      <div className="h-72 sm:h-80 bg-[#EEECE5] overflow-hidden">
                        {afterImgs[activeIdx] && (
                          <img
                            src={afterImgs[activeIdx]}
                            alt={proj.title}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                    )}

                    {/* Multi-photo thumbnail strip */}
                    {afterImgs.length > 1 && (
                      <div className="grid grid-cols-4 gap-1 p-1.5 bg-[#F7F5EF] border-b border-[#E4E0D6]">
                        {afterImgs.slice(0, 4).map((src, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() =>
                              setActivePhotoMap((prev) => ({ ...prev, [proj._id]: i }))
                            }
                            className={`h-14 overflow-hidden border transition ${
                              activeIdx === i ? 'border-[#434D5B]' : 'border-transparent opacity-70 hover:opacity-100'
                            }`}
                          >
                            <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="p-6 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-[0.2em]">
                        <span className="bg-[#434D5B] text-white px-2.5 py-1">{proj.category}</span>
                        <span className="inline-flex items-center gap-1 text-[#77746D]">
                          <MapPin className="w-3 h-3" /> {proj.location}
                        </span>
                      </div>
                      <h2 className="text-xl font-bold uppercase tracking-[0.04em] text-[#24231F]">
                        {proj.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-[#5C5952] leading-relaxed">
                        {proj.description}
                      </p>
                      {proj.carpetOrFlooringType && (
                        <p className="text-[11px] text-[#77746D] border-t border-[#E4E0D6] pt-2.5">
                          <strong className="text-[#24231F] uppercase">Materials:</strong>{' '}
                          {proj.carpetOrFlooringType}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="px-6 pb-6">
                    <button
                      type="button"
                      onClick={() =>
                        dispatch(
                          openLeadPopup({
                            interestedCategory: proj.category,
                            interestedProductName: `Similar to: ${proj.title}`,
                            sourcePage: '/portfolio',
                          })
                        )
                      }
                      className="bg-[#24231F] px-5 py-2.5 text-[10px] font-bold uppercase tracking-[0.18em] text-white hover:bg-[#434D5B] transition"
                    >
                      ENQUIRE ABOUT SIMILAR PROJECT
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Customer-Facing Before & After Gallery */}
      <BeforeAfterGallery />

      <div className="bg-[#929082] py-4">
        <ConsultationBanner
          onOpenQuote={() => dispatch(openLeadPopup({ sourcePage: '/portfolio' }))}
        />
      </div>
    </div>
  );
}
