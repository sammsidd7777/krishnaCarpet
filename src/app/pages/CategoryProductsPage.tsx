import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpDown,
  ChevronDown,
  Layers,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  useGetPublicCategoriesQuery,
  useGetPublicCategoryQuery,
  useGetPublicProductsQuery,
} from '../../store/api/baseApi';
import { useAppDispatch } from '../../store';
import { openLeadPopup } from '../../store/slices/uiSlice';
import {
  CategoryCard,
  EditorialHero,
  ProductCard,
  getCategoryFallbackImage,
} from '../components/design-system/LuxuryUI';

function EditorialSelect({
  value,
  onChange,
  placeholder,
  options,
  ariaLabel,
}: {
  value: string;
  onChange: (next: string) => void;
  placeholder: string;
  options: { label: string; value: string }[];
  ariaLabel: string;
}) {
  const isActive = Boolean(value);
  return (
    <div className="relative inline-flex items-center">
      <select
        aria-label={ariaLabel}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`appearance-none bg-transparent py-1.5 pl-1.5 pr-6 text-[11px] uppercase tracking-[0.15em] cursor-pointer transition focus:outline-none ${
          isActive
            ? 'font-bold text-[#24231F] underline decoration-[#24231F] underline-offset-4'
            : 'font-medium text-[#5C5952] hover:text-[#24231F]'
        }`}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-1 top-1/2 -translate-y-1/2 w-3 h-3 text-[#77746D]" />
    </div>
  );
}

export function CategoryProductsPage() {
  const { categorySlug = '' } = useParams();
  const decodedSlug = decodeURIComponent(categorySlug).trim();
  const normalizedSlug = decodedSlug.toLowerCase();
  const dispatch = useAppDispatch();

  // Fetch single category AND fallback to all public categories list so navigation works reliably
  const {
    data: singleCatRes,
    isLoading: singleCatLoading,
    isError: singleCatError,
  } = useGetPublicCategoryQuery(decodedSlug, { skip: !decodedSlug });

  const { data: allCatsRes, isLoading: allCatsLoading } = useGetPublicCategoriesQuery();

  const allCategories: any[] = useMemo(
    () => (Array.isArray(allCatsRes?.data) ? allCatsRes.data : []),
    [allCatsRes]
  );

  const category = useMemo(() => {
    if (singleCatRes?.data) return singleCatRes.data;
    return (
      allCategories.find(
        (c) =>
          String(c.slug || '').toLowerCase() === normalizedSlug ||
          String(c._id || '') === decodedSlug
      ) || null
    );
  }, [singleCatRes, allCategories, normalizedSlug, decodedSlug]);

  const {
    data: prodRes,
    isLoading: prodLoading,
    isError: prodError,
    refetch: refetchProducts,
  } = useGetPublicProductsQuery(
    { category: category?.slug || decodedSlug, limit: 100 },
    { skip: !decodedSlug }
  );

  // Strictly isolate products belonging ONLY to this category
  const rawProducts: any[] = useMemo(() => {
    if (Array.isArray(singleCatRes?.data?.products)) {
      return singleCatRes.data.products;
    }
    const list: any[] = Array.isArray(prodRes?.data) ? prodRes.data : [];
    if (!category) return [];
    return list.filter(
      (p) =>
        String(p.category?._id || p.category) === String(category._id) ||
        String(p.category?.slug || '').toLowerCase() === String(category.slug || '').toLowerCase()
    );
  }, [singleCatRes, prodRes, category]);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterMaterial, setFilterMaterial] = useState('');
  const [filterThickness, setFilterThickness] = useState('');
  const [filterColor, setFilterColor] = useState('');
  const [filterUsage, setFilterUsage] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'latest' | 'name'>('featured');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Reset filters and drawer when navigating between category routes
  useEffect(() => {
    setSearchQuery('');
    setFilterType('');
    setFilterMaterial('');
    setFilterThickness('');
    setFilterColor('');
    setFilterUsage('');
    setSortBy('featured');
    setMobileFilterOpen(false);
  }, [decodedSlug]);

  // Lock page scroll & handle Escape while mobile filter drawer is open
  useEffect(() => {
    if (!mobileFilterOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileFilterOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileFilterOpen]);

  const filterOptions = useMemo(() => {
    const types = new Set<string>();
    const materials = new Set<string>();
    const thicknesses = new Set<string>();
    const colors = new Set<string>();
    const usages = new Set<string>();

    rawProducts.forEach((p) => {
      if (p.subcategory) types.add(p.subcategory);
      if (p.material) materials.add(p.material);
      if (Array.isArray(p.thickness)) {
        p.thickness.forEach((t: string) => t && thicknesses.add(t));
      }
      if (p.color) colors.add(p.color);
      [
        ...(Array.isArray(p.usage) ? p.usage : []),
        ...(Array.isArray(p.applications) ? p.applications : []),
      ].forEach((u: string) => u && usages.add(u));
    });

    return {
      types: Array.from(types).sort(),
      materials: Array.from(materials).sort(),
      thicknesses: Array.from(thicknesses).sort(),
      colors: Array.from(colors).sort(),
      usages: Array.from(usages).sort(),
    };
  }, [rawProducts]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = rawProducts.filter((p) => {
      if (filterType && p.subcategory !== filterType) return false;
      if (filterMaterial && p.material !== filterMaterial) return false;
      if (
        filterThickness &&
        !(Array.isArray(p.thickness) && p.thickness.includes(filterThickness))
      ) {
        return false;
      }
      if (filterColor && p.color !== filterColor) return false;
      if (filterUsage) {
        const combined = [
          ...(Array.isArray(p.usage) ? p.usage : []),
          ...(Array.isArray(p.applications) ? p.applications : []),
        ];
        if (!combined.includes(filterUsage)) return false;
      }
      if (!q) return true;
      return (
        p.name?.toLowerCase().includes(q) ||
        p.sku?.toLowerCase().includes(q) ||
        p.shortDescription?.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q) ||
        p.material?.toLowerCase().includes(q) ||
        p.color?.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'name') {
      return [...list].sort((a, b) => String(a.name).localeCompare(String(b.name)));
    }
    if (sortBy === 'latest') {
      return [...list].sort(
        (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
      );
    }
    return list;
  }, [
    rawProducts,
    searchQuery,
    filterType,
    filterMaterial,
    filterThickness,
    filterColor,
    filterUsage,
    sortBy,
  ]);

  const activeFilterChips = useMemo(() => {
    const chips: { key: string; label: string; onRemove: () => void }[] = [];
    if (searchQuery.trim()) {
      chips.push({
        key: 'search',
        label: `Search: "${searchQuery.trim()}"`,
        onRemove: () => setSearchQuery(''),
      });
    }
    if (filterType) {
      chips.push({ key: 'type', label: filterType, onRemove: () => setFilterType('') });
    }
    if (filterMaterial) {
      chips.push({ key: 'material', label: filterMaterial, onRemove: () => setFilterMaterial('') });
    }
    if (filterThickness) {
      chips.push({
        key: 'thickness',
        label: `Thickness: ${filterThickness}`,
        onRemove: () => setFilterThickness(''),
      });
    }
    if (filterColor) {
      chips.push({ key: 'color', label: filterColor, onRemove: () => setFilterColor('') });
    }
    if (filterUsage) {
      chips.push({ key: 'usage', label: filterUsage, onRemove: () => setFilterUsage('') });
    }
    return chips;
  }, [searchQuery, filterType, filterMaterial, filterThickness, filterColor, filterUsage]);

  const hasActiveFilters = activeFilterChips.length > 0;

  const clearFilters = () => {
    setSearchQuery('');
    setFilterType('');
    setFilterMaterial('');
    setFilterThickness('');
    setFilterColor('');
    setFilterUsage('');
  };

  // Curate related collections (same group prioritized first, excluding current category)
  const relatedCategories = useMemo(() => {
    const others = allCategories.filter(
      (c) =>
        String(c.slug || '').toLowerCase() !== String(category?.slug || normalizedSlug).toLowerCase() &&
        (!category?._id || String(c._id || '') !== String(category._id))
    );
    if (!category?.group) return others.slice(0, 3);
    const sameGroup = others.filter((c) => c.group === category.group);
    const otherGroup = others.filter((c) => c.group !== category.group);
    return [...sameGroup, ...otherGroup].slice(0, 3);
  }, [allCategories, category, normalizedSlug]);

  const resolvingCategory = (singleCatLoading || allCatsLoading) && !category;

  if (!resolvingCategory && !category && (singleCatError || !allCatsLoading)) {
    return (
      <div className="min-h-screen bg-[#F7F5EF] text-[#24231F] pt-36 pb-24 px-6 text-center space-y-5">
        <span className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#77746D]">
          404 · COLLECTION UNAVAILABLE
        </span>
        <h1 className="text-3xl md:text-4xl font-bold uppercase tracking-[0.04em]">
          Category Not Found
        </h1>
        <p className="text-xs sm:text-sm text-[#5C5952] max-w-md mx-auto leading-relaxed">
          The requested collection category &ldquo;{decodedSlug}&rdquo; does not exist or is currently inactive.
        </p>
        <Link
          to="/collections"
          className="inline-flex items-center gap-2 bg-[#24231F] px-6 py-3 text-[11px] font-bold uppercase tracking-[0.18em] text-[#F7F5EF] hover:bg-[#434D5B] transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to All Collections
        </Link>
      </div>
    );
  }

  const activeCategoryName = category?.name || decodedSlug;
  const activeCategorySlug = category?.slug || decodedSlug;

  // Prefer interior room photographs for the hero background, falling back to category cover
  const bannerImage =
    category?.galleryImages?.[0] ||
    rawProducts[0]?.roomImages?.[0] ||
    rawProducts[0]?.images?.[3] ||
    category?.coverImage ||
    category?.image ||
    rawProducts[0]?.images?.[0] ||
    getCategoryFallbackImage(activeCategorySlug, category?.group);

  // Distinct category-relevant interior photograph for the Category Story split section
  const storyImage =
    category?.galleryImages?.[1] ||
    rawProducts[1]?.roomImages?.[0] ||
    rawProducts[1]?.images?.[3] ||
    rawProducts[0]?.images?.[2] ||
    rawProducts[0]?.roomImages?.[0] ||
    rawProducts[0]?.images?.[3] ||
    category?.coverImage ||
    category?.image ||
    rawProducts[0]?.images?.[0] ||
    getCategoryFallbackImage(activeCategorySlug, category?.group);

  // Real specification highlights aggregated strictly from this category's database items
  const storyHighlights = [
    filterOptions.materials.length > 0
      ? {
          title: 'CONSTRUCTION',
          detail: filterOptions.materials.slice(0, 2).join(' · '),
        }
      : category?.subtitle
        ? { title: 'SURFACE PROFILE', detail: category.subtitle }
        : null,
    filterOptions.usages.length > 0
      ? {
          title: 'IDEAL SPACES',
          detail: filterOptions.usages.slice(0, 3).join(', '),
        }
      : {
          title: 'APPLICATIONS',
          detail:
            category?.group === 'Flooring'
              ? 'Residential, hospitality & commercial interiors'
              : 'Offices, hospitality suites & residential rooms',
        },
    filterOptions.thicknesses.length > 0
      ? {
          title: 'THICKNESS RANGE',
          detail: filterOptions.thicknesses.slice(0, 3).join(' / '),
        }
      : filterOptions.types.length > 0
        ? {
            title: 'WEAVE & FORMAT',
            detail: filterOptions.types.slice(0, 2).join(' · '),
          }
        : {
            title: 'ADVISORY',
            detail: 'Physical swatches & site sizing across India',
          },
  ].filter(Boolean) as { title: string; detail: string }[];

  const openCategoryEnquiry = () => {
    dispatch(
      openLeadPopup({
        interestedCategory: activeCategoryName,
        sourcePage: `/collections/category/${activeCategorySlug}`,
      })
    );
  };

  return (
    <div className="min-h-screen bg-[#F7F5EF] text-[#24231F] overflow-x-clip">
      {/* =====================================================================
          1. CATEGORY HERO SECTION (~35–45vh, Asymmetric Curved BR)
         ===================================================================== */}
      <EditorialHero
        eyebrow={
          category?.group
            ? `${category.group} Collection · Architectural Catalogue`
            : 'Architectural Material Catalogue'
        }
        title={resolvingCategory ? 'Loading Collection…' : activeCategoryName}
        description={category?.description || category?.subtitle}
        backgroundImage={bannerImage}
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Collections', to: '/collections' },
          { label: activeCategoryName },
        ]}
        topRightAction={
          <Link
            to="/collections"
            className="group inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-white/80 hover:text-white transition"
          >
            <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-300 group-hover:-translate-x-1" />
            <span className="border-b border-white/35 pb-0.5 group-hover:border-white transition">
              All Categories
            </span>
          </Link>
        }
        rightContent={
          <div className="flex items-baseline md:flex-col md:items-end gap-2.5 md:gap-1 border-t border-white/20 pt-3 md:border-t-0 md:border-l md:border-white/25 md:pl-6 md:pt-0">
            <span className="text-2xl sm:text-3xl font-light tracking-[0.04em] text-white leading-none">
              {prodLoading ? '—' : String(rawProducts.length).padStart(2, '0')}
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/75">
              {rawProducts.length === 1 ? 'Specification' : 'Specifications'}
            </span>
          </div>
        }
      />

      {/* =====================================================================
          2. MINIMAL EDITORIAL FILTER & SORT BAR (Warm Ivory + Thin Separators)
         ===================================================================== */}
      <section aria-label="Filter and sort products" className="bg-[#F7F5EF] border-b border-[#DCD7CC]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-10">
          {/* Mobile / Tablet Compact Bar (< lg) */}
          <div className="flex lg:hidden items-center justify-between gap-3 py-3.5">
            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#24231F]"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 stroke-[1.7]" />
              <span>Filter</span>
              {activeFilterChips.length > 0 && (
                <span className="inline-flex h-4 min-w-4 items-center justify-center bg-[#24231F] px-1 text-[9px] font-bold text-[#F7F5EF]">
                  {activeFilterChips.length}
                </span>
              )}
            </button>

            <div className="flex items-center gap-3">
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#77746D]">
                {filteredProducts.length} {filteredProducts.length === 1 ? 'Piece' : 'Pieces'}
              </span>
              <span className="h-3.5 w-px bg-[#DCD7CC]" aria-hidden="true" />
              <div className="inline-flex items-center gap-1">
                <ArrowUpDown className="w-3 h-3 text-[#77746D]" />
                <EditorialSelect
                  ariaLabel="Sort products"
                  value={sortBy}
                  onChange={(next) => setSortBy((next || 'featured') as 'featured' | 'latest' | 'name')}
                  placeholder=""
                  options={[
                    { label: 'Featured', value: 'featured' },
                    { label: 'Latest', value: 'latest' },
                    { label: 'Name A–Z', value: 'name' },
                  ]}
                />
              </div>
            </div>
          </div>

          {/* Desktop Minimal Editorial Bar (>= lg) */}
          <div className="hidden lg:flex items-center justify-between gap-6 py-4">
            {/* Left: Filter Icon + Dynamic Attribute Dropdowns */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-[#77746D] pr-1">
                <SlidersHorizontal className="w-3.5 h-3.5 stroke-[1.6] text-[#24231F]" />
                Filter
              </span>

              {filterOptions.types.length > 0 && (
                <>
                  <span className="h-3.5 w-px bg-[#DCD7CC]" aria-hidden="true" />
                  <EditorialSelect
                    ariaLabel="Filter by product type"
                    value={filterType}
                    onChange={setFilterType}
                    placeholder="Product Type"
                    options={filterOptions.types.map((t) => ({ label: t, value: t }))}
                  />
                </>
              )}

              {filterOptions.materials.length > 0 && (
                <>
                  <span className="h-3.5 w-px bg-[#DCD7CC]" aria-hidden="true" />
                  <EditorialSelect
                    ariaLabel="Filter by material"
                    value={filterMaterial}
                    onChange={setFilterMaterial}
                    placeholder="Material"
                    options={filterOptions.materials.map((m) => ({ label: m, value: m }))}
                  />
                </>
              )}

              {filterOptions.thicknesses.length > 0 && (
                <>
                  <span className="h-3.5 w-px bg-[#DCD7CC]" aria-hidden="true" />
                  <EditorialSelect
                    ariaLabel="Filter by thickness"
                    value={filterThickness}
                    onChange={setFilterThickness}
                    placeholder="Thickness"
                    options={filterOptions.thicknesses.map((t) => ({ label: t, value: t }))}
                  />
                </>
              )}

              {filterOptions.colors.length > 0 && (
                <>
                  <span className="h-3.5 w-px bg-[#DCD7CC]" aria-hidden="true" />
                  <EditorialSelect
                    ariaLabel="Filter by colour"
                    value={filterColor}
                    onChange={setFilterColor}
                    placeholder="Colour"
                    options={filterOptions.colors.map((c) => ({ label: c, value: c }))}
                  />
                </>
              )}

              {filterOptions.usages.length > 0 && (
                <>
                  <span className="h-3.5 w-px bg-[#DCD7CC]" aria-hidden="true" />
                  <EditorialSelect
                    ariaLabel="Filter by usage area"
                    value={filterUsage}
                    onChange={setFilterUsage}
                    placeholder="Application"
                    options={filterOptions.usages.map((u) => ({ label: u, value: u }))}
                  />
                </>
              )}
            </div>

            {/* Right: Inline Search + Sort + Live Count */}
            <div className="flex items-center gap-4 shrink-0">
              <div className="relative">
                <Search className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#77746D]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search collection…"
                  aria-label="Search within category"
                  className="w-44 xl:w-52 bg-transparent border-b border-[#D5CFC3] focus:border-[#24231F] pl-5 pr-5 py-1 text-xs text-[#24231F] placeholder:text-[#858179] transition focus:outline-none"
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

              <span className="h-3.5 w-px bg-[#DCD7CC]" aria-hidden="true" />

              <div className="inline-flex items-center gap-1.5">
                <ArrowUpDown className="w-3.5 h-3.5 text-[#5C5952]" />
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#77746D]">
                  Sort
                </span>
                <EditorialSelect
                  ariaLabel="Sort products"
                  value={sortBy}
                  onChange={(next) => setSortBy((next || 'featured') as 'featured' | 'latest' | 'name')}
                  placeholder=""
                  options={[
                    { label: 'Featured', value: 'featured' },
                    { label: 'Latest', value: 'latest' },
                    { label: 'Name (A–Z)', value: 'name' },
                  ]}
                />
              </div>

              <span className="h-3.5 w-px bg-[#DCD7CC]" aria-hidden="true" />

              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#77746D]">
                {filteredProducts.length} {filteredProducts.length === 1 ? 'Piece' : 'Pieces'}
              </span>
            </div>
          </div>

          {/* Active Filters Strip */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-2 border-t border-[#E6E1D6] py-3">
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#77746D] mr-1">
                Active:
              </span>
              {activeFilterChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={chip.onRemove}
                  className="inline-flex items-center gap-1.5 border border-[#CFC9BC] bg-white/75 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#24231F] hover:border-[#24231F] transition"
                >
                  <span>{chip.label}</span>
                  <X className="w-3 h-3 text-[#77746D]" />
                </button>
              ))}
              <button
                type="button"
                onClick={clearFilters}
                className="ml-auto text-[10px] font-bold uppercase tracking-[0.18em] text-[#5C5952] underline underline-offset-4 hover:text-[#24231F] transition"
              >
                Clear All
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Responsive Mobile Filter Drawer */}
      <AnimatePresence>
        {mobileFilterOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={() => setMobileFilterOpen(false)}
              className="fixed inset-0 z-[80] bg-black/45 backdrop-blur-[2px] lg:hidden"
            />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Filter and sort collection"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 right-0 z-[90] w-full max-w-sm bg-[#F7F5EF] text-[#24231F] flex flex-col border-l border-[#DCD7CC] shadow-2xl lg:hidden"
            >
              <div className="flex items-center justify-between px-6 py-5 border-b border-[#DCD7CC]">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 stroke-[1.6]" />
                  <h2 className="text-xs font-bold uppercase tracking-[0.22em]">
                    Filter &amp; Sort
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Close filter drawer"
                  onClick={() => setMobileFilterOpen(false)}
                  className="p-1 text-[#5C5952] hover:text-[#24231F]"
                >
                  <X className="w-5 h-5 stroke-[1.6]" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
                {/* Search inside drawer */}
                <div className="space-y-2">
                  <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#77746D]">
                    Search Within {activeCategoryName}
                  </label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#77746D]" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Name, SKU, material, colour…"
                      className="w-full border border-[#D4CFC2] bg-white pl-9 pr-8 py-2.5 text-xs text-[#24231F] placeholder:text-[#858179] focus:border-[#24231F] focus:outline-none"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#77746D]"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {filterOptions.types.length > 0 && (
                  <div className="space-y-2 border-t border-[#E4E0D6] pt-4">
                    <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#77746D]">
                      Product Type
                    </label>
                    <select
                      value={filterType}
                      onChange={(e) => setFilterType(e.target.value)}
                      className="w-full border border-[#D4CFC2] bg-white px-3 py-2.5 text-xs text-[#24231F] focus:border-[#24231F] focus:outline-none"
                    >
                      <option value="">All Product Types</option>
                      {filterOptions.types.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {filterOptions.materials.length > 0 && (
                  <div className="space-y-2 border-t border-[#E4E0D6] pt-4">
                    <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#77746D]">
                      Material
                    </label>
                    <select
                      value={filterMaterial}
                      onChange={(e) => setFilterMaterial(e.target.value)}
                      className="w-full border border-[#D4CFC2] bg-white px-3 py-2.5 text-xs text-[#24231F] focus:border-[#24231F] focus:outline-none"
                    >
                      <option value="">All Materials</option>
                      {filterOptions.materials.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {filterOptions.thicknesses.length > 0 && (
                  <div className="space-y-2 border-t border-[#E4E0D6] pt-4">
                    <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#77746D]">
                      Thickness
                    </label>
                    <select
                      value={filterThickness}
                      onChange={(e) => setFilterThickness(e.target.value)}
                      className="w-full border border-[#D4CFC2] bg-white px-3 py-2.5 text-xs text-[#24231F] focus:border-[#24231F] focus:outline-none"
                    >
                      <option value="">All Thicknesses</option>
                      {filterOptions.thicknesses.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {filterOptions.colors.length > 0 && (
                  <div className="space-y-2 border-t border-[#E4E0D6] pt-4">
                    <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#77746D]">
                      Colour
                    </label>
                    <select
                      value={filterColor}
                      onChange={(e) => setFilterColor(e.target.value)}
                      className="w-full border border-[#D4CFC2] bg-white px-3 py-2.5 text-xs text-[#24231F] focus:border-[#24231F] focus:outline-none"
                    >
                      <option value="">All Colours</option>
                      {filterOptions.colors.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {filterOptions.usages.length > 0 && (
                  <div className="space-y-2 border-t border-[#E4E0D6] pt-4">
                    <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#77746D]">
                      Usage &amp; Application
                    </label>
                    <select
                      value={filterUsage}
                      onChange={(e) => setFilterUsage(e.target.value)}
                      className="w-full border border-[#D4CFC2] bg-white px-3 py-2.5 text-xs text-[#24231F] focus:border-[#24231F] focus:outline-none"
                    >
                      <option value="">All Applications</option>
                      {filterOptions.usages.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="space-y-2 border-t border-[#E4E0D6] pt-4">
                  <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#77746D]">
                    Sort Order
                  </label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as 'featured' | 'latest' | 'name')}
                    className="w-full border border-[#D4CFC2] bg-white px-3 py-2.5 text-xs text-[#24231F] focus:border-[#24231F] focus:outline-none"
                  >
                    <option value="featured">Featured First</option>
                    <option value="latest">Latest Arrivals</option>
                    <option value="name">Alphabetical (A–Z)</option>
                  </select>
                </div>
              </div>

              <div className="px-6 py-4 border-t border-[#DCD7CC] flex items-center gap-3 bg-[#F7F5EF]">
                <button
                  type="button"
                  onClick={clearFilters}
                  disabled={!hasActiveFilters}
                  className="border border-[#24231F]/40 px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#24231F] disabled:opacity-40 transition"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  className="flex-1 bg-[#24231F] px-5 py-2.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#F7F5EF] hover:bg-[#434D5B] transition"
                >
                  Show {filteredProducts.length} {filteredProducts.length === 1 ? 'Piece' : 'Pieces'}
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* =====================================================================
          3. EDITORIAL PRODUCT CATALOGUE GRID (Non-stretching 3-col Desktop)
         ===================================================================== */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-10 py-10 sm:py-12 lg:py-14">
        {/* Loading Skeletons */}
        {(prodLoading || resolvingCategory) && (
          <div className="grid grid-cols-1 min-[560px]:grid-cols-2 lg:grid-cols-3 gap-x-6 lg:gap-x-9 gap-y-11 sm:gap-y-14">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="space-y-4 animate-pulse">
                <div className="aspect-[4/5] bg-[#E8E4DA]" />
                <div className="space-y-2.5">
                  <div className="h-3 w-1/3 bg-[#E8E4DA]" />
                  <div className="h-5 w-3/4 bg-[#E8E4DA]" />
                  <div className="h-10 w-full bg-[#E8E4DA]" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {prodError && !prodLoading && (
          <div className="border border-[#DCD7CC] bg-white/70 p-12 text-center space-y-4 max-w-xl mx-auto">
            <p className="text-xs uppercase tracking-[0.2em] text-[#77746D]">Connection Issue</p>
            <p className="text-sm text-[#24231F]">
              Unable to load specifications for this collection right now.
            </p>
            <button
              type="button"
              onClick={() => refetchProducts()}
              className="bg-[#24231F] px-6 py-2.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#F7F5EF] hover:bg-[#434D5B] transition"
            >
              Retry Loading
            </button>
          </div>
        )}

        {/* Empty State */}
        {!prodLoading && !resolvingCategory && !prodError && filteredProducts.length === 0 && (
          <div className="border border-[#DCD7CC] bg-white/60 py-16 px-6 text-center space-y-4 max-w-xl mx-auto">
            <Layers className="w-7 h-7 text-[#929082] mx-auto stroke-[1.5]" />
            <h2 className="text-lg font-bold uppercase tracking-[0.06em] text-[#24231F]">
              No Matching Specifications
            </h2>
            <p className="text-xs sm:text-sm text-[#5C5952] leading-relaxed max-w-md mx-auto">
              {hasActiveFilters
                ? 'No pieces in this collection match your current filter selection.'
                : 'New architectural specifications for this collection are currently being curated.'}
            </p>
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center justify-center bg-[#24231F] px-6 py-2.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#F7F5EF] hover:bg-[#434D5B] transition"
              >
                Clear All Filters
              </button>
            ) : (
              <button
                type="button"
                onClick={openCategoryEnquiry}
                className="inline-flex items-center justify-center bg-[#24231F] px-6 py-2.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#F7F5EF] hover:bg-[#434D5B] transition"
              >
                Request Physical Swatches
              </button>
            )}
          </div>
        )}

        {/* Product Grid: 3 equal tracks on desktop so 1 or 2 products never stretch oversized */}
        {!prodLoading && !prodError && filteredProducts.length > 0 && (
          <div className="grid grid-cols-1 min-[560px]:grid-cols-2 lg:grid-cols-3 gap-x-6 lg:gap-x-9 gap-y-11 sm:gap-y-14">
            {filteredProducts.map((p: any, idx: number) => (
              <motion.div
                key={p._id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{
                  duration: 0.45,
                  delay: Math.min(idx * 0.04, 0.2),
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <ProductCard
                  product={p}
                  categoryName={category?.name}
                  onEnquire={() =>
                    dispatch(
                      openLeadPopup({
                        interestedProduct: p._id,
                        interestedProductName: p.name,
                        interestedCategory: category?.name || p.category?.name,
                        sourcePage: `/collections/category/${activeCategorySlug}`,
                      })
                    )
                  }
                />
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* =====================================================================
          5. CATEGORY STORY SECTION (Asymmetric 58% / 42% Editorial Split)
         ===================================================================== */}
      {category && (
        <section
          aria-label={`About ${activeCategoryName}`}
          className="max-w-[1440px] mx-auto px-2 sm:px-3 pt-2 pb-4"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-1.5 home-editorial-band">
            {/* LEFT 58% (7 cols): Large Flooring / Interior Photograph */}
            <div className="lg:col-span-7 home-editorial-media bg-[#2E3338]">
              <img
                src={storyImage}
                alt={`${activeCategoryName} interior specification`}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 hover:scale-103"
              />
            </div>

            {/* RIGHT 42% (5 cols): Warm Grey / Olive Editorial Story Panel with Curved BR */}
            <div className="lg:col-span-5 bg-[#929082] text-white p-6 sm:p-8 lg:px-10 lg:py-7 flex flex-col justify-between gap-4 sm:gap-5 rounded-br-[64px] md:rounded-br-[88px]">
              <div className="space-y-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-white/80">
                  {category.group
                    ? `${category.group} · Material Perspective`
                    : 'Architectural Specification'}
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold uppercase tracking-[0.04em] leading-tight">
                  {activeCategoryName}
                </h2>
                <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
                  {category.description ||
                    category.subtitle ||
                    `Curated ${activeCategoryName.toLowerCase()} specifications sourced by Krishna Enterprises for residential, corporate, and hospitality projects across India.`}
                </p>
              </div>

              {storyHighlights.length > 0 && (
                <div
                  className={`grid gap-3 sm:gap-4 border-t border-white/25 pt-4 text-[11px] ${
                    storyHighlights.length === 3
                      ? 'grid-cols-1 sm:grid-cols-3'
                      : 'grid-cols-1 sm:grid-cols-2'
                  }`}
                >
                  {storyHighlights.map((item) => (
                    <div key={item.title}>
                      <p className="font-bold uppercase tracking-[0.12em] text-white">
                        {item.title}
                      </p>
                      <p className="mt-1 text-white/80 leading-snug line-clamp-2">{item.detail}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-between pt-1 pr-3 sm:pr-4">
                <button
                  type="button"
                  onClick={openCategoryEnquiry}
                  className="inline-flex items-center justify-center bg-white px-6 py-2.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#24231F] hover:bg-[#434D5B] hover:text-white transition"
                >
                  Request Swatches &amp; Quote
                </button>
                <button
                  type="button"
                  onClick={openCategoryEnquiry}
                  aria-label={`Enquire about ${activeCategoryName}`}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/70 text-white hover:bg-white hover:text-[#24231F] transition"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* =====================================================================
          6. RELATED COLLECTIONS (Large Image-Based Editorial Tiles)
         ===================================================================== */}
      {relatedCategories.length > 0 && (
        <section
          aria-label="Related collections"
          className="max-w-[1440px] mx-auto px-2 sm:px-3 pt-8 pb-12 space-y-5"
        >
          <div className="px-2 sm:px-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#77746D]">
                Explore Further
              </p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-bold uppercase tracking-[0.05em] text-[#24231F]">
                Related Collections
              </h2>
            </div>
            <Link
              to="/collections"
              className="group inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#24231F] hover:text-[#434D5B] transition"
            >
              <span>All Collections</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5">
            {relatedCategories.map((relCat: any, idx: number) => (
              <CategoryCard
                key={relCat._id || relCat.slug}
                category={relCat}
                curved={idx === relatedCategories.length - 1}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
