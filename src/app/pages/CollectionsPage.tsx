import { useMemo, useState } from 'react';
import { Layers, Search, SlidersHorizontal, X } from 'lucide-react';
import { useGetPublicCategoriesQuery } from '../../store/api/baseApi';
import { useAppDispatch } from '../../store';
import { openLeadPopup } from '../../store/slices/uiSlice';
import {
  CategoryCard,
  ConsultationBanner,
  EditorialHero,
} from '../components/design-system/LuxuryUI';

export function CollectionsPage() {
  const dispatch = useAppDispatch();
  const { data: categoriesRes, isLoading, isError, refetch } = useGetPublicCategoriesQuery();
  const [activeGroup, setActiveGroup] = useState<'all' | 'Carpets' | 'Flooring'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = useMemo(() => {
    return Array.isArray(categoriesRes?.data) ? categoriesRes.data : [];
  }, [categoriesRes]);

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return categories.filter((cat: any) => {
      if (activeGroup !== 'all' && cat.group && cat.group !== activeGroup) return false;
      if (activeGroup !== 'all' && !cat.group) {
        const isCarpet = cat.name?.toLowerCase().includes('carpet');
        if (activeGroup === 'Carpets' && !isCarpet) return false;
        if (activeGroup === 'Flooring' && isCarpet) return false;
      }
      if (!q) return true;
      return (
        cat.name?.toLowerCase().includes(q) ||
        cat.subtitle?.toLowerCase().includes(q) ||
        cat.description?.toLowerCase().includes(q)
      );
    });
  }, [categories, activeGroup, searchQuery]);

  return (
    <div className="bg-[#F7F5EF] text-[#24231F] min-h-screen overflow-x-clip">
      <EditorialHero
        eyebrow="ARCHITECTURAL MATERIAL CATALOGUE"
        title="ALL COLLECTIONS"
        description="Explore our curated carpet and flooring categories. Select any collection to browse detailed specifications, textures, and interior installations."
        backgroundImage="/serviceImg/woodenhall1.jpeg"
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Collections' }]}
        rightContent={
          <div className="flex items-baseline md:flex-col md:items-end gap-2.5 md:gap-1 border-t border-white/20 pt-3 md:border-t-0 md:border-l md:border-white/25 md:pl-6 md:pt-0">
            <span className="text-2xl sm:text-3xl font-light tracking-[0.04em] text-white leading-none">
              {isLoading ? '—' : String(categories.length).padStart(2, '0')}
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/75">
              {categories.length === 1 ? 'Collection' : 'Collections'}
            </span>
          </div>
        }
      />

      {/* Minimal Warm-Ivory Filter Bar */}
      <div className="bg-[#F7F5EF] border-b border-[#DCD7CC]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-10 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-[#77746D]">
              <SlidersHorizontal className="w-3.5 h-3.5 stroke-[1.6] text-[#24231F]" />
              Category
            </span>
            <span className="h-3.5 w-px bg-[#DCD7CC]" aria-hidden="true" />
            {(['all', 'Carpets', 'Flooring'] as const).map((grp) => {
              const isSelected = activeGroup === grp;
              return (
                <button
                  key={grp}
                  type="button"
                  onClick={() => setActiveGroup(grp)}
                  className={`py-1 text-[11px] uppercase tracking-[0.16em] transition ${
                    isSelected
                      ? 'font-bold text-[#24231F] border-b-[1.5px] border-[#24231F]'
                      : 'font-medium text-[#5C5952] hover:text-[#24231F]'
                  }`}
                >
                  {grp === 'all' ? `All (${categories.length})` : grp}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-56">
            <Search className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#77746D]" />
            <input
              type="text"
              placeholder="Filter collections…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent border-b border-[#D5CFC3] focus:border-[#24231F] pl-5 pr-5 py-1 text-xs text-[#24231F] placeholder:text-[#858179] transition focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
                className="absolute right-0 top-1/2 -translate-y-1/2 text-[#77746D] hover:text-[#24231F]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      <section className="max-w-[1440px] mx-auto px-2 sm:px-3 py-8 sm:py-10">
        {/* Loading */}
        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="h-[360px] bg-[#E8E4DA] animate-pulse" />
            ))}
          </div>
        )}

        {/* Error */}
        {isError && !isLoading && (
          <div className="border border-[#DCD7CC] bg-white/70 p-10 text-center space-y-3 max-w-xl mx-auto">
            <p className="text-xs text-[#5C5952]">Unable to load collections right now.</p>
            <button
              type="button"
              onClick={() => refetch()}
              className="bg-[#24231F] px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#F7F5EF] hover:bg-[#434D5B] transition"
            >
              Retry
            </button>
          </div>
        )}

        {/* Empty */}
        {!isLoading && !isError && filteredCategories.length === 0 && (
          <div className="border border-[#DCD7CC] bg-white/60 p-14 text-center space-y-3 max-w-xl mx-auto">
            <Layers className="w-7 h-7 text-[#929082] mx-auto stroke-[1.5]" />
            <p className="text-sm font-bold uppercase tracking-[0.06em]">No Collections Found</p>
            <p className="text-xs text-[#5C5952]">Try another category filter or search term.</p>
          </div>
        )}

        {/* Tight Cocoon Editorial Grid */}
        {!isLoading && !isError && filteredCategories.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5">
            {filteredCategories.map((cat: any, idx: number) => (
              <CategoryCard
                key={cat._id || cat.slug}
                category={cat}
                curved={idx === filteredCategories.length - 1}
              />
            ))}
          </div>
        )}
      </section>

      <div className="bg-[#929082] py-4">
        <ConsultationBanner
          onOpenQuote={() => dispatch(openLeadPopup({ sourcePage: '/collections' }))}
        />
      </div>
    </div>
  );
}
