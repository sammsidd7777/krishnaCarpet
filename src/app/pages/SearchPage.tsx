import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Search, Layers } from 'lucide-react';
import {
  useGetPublicCategoriesQuery,
  useGetPublicProductsQuery,
} from '../../store/api/baseApi';
import { useAppDispatch } from '../../store';
import { openLeadPopup } from '../../store/slices/uiSlice';
import {
  CategoryCard,
  ConsultationBanner,
  EditorialHero,
  ProductCard,
} from '../components/design-system/LuxuryUI';

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const dispatch = useAppDispatch();

  const { data: prodRes, isLoading: prodLoading } = useGetPublicProductsQuery({ limit: 100 });
  const { data: catRes } = useGetPublicCategoriesQuery();

  const products: any[] = useMemo(
    () => (Array.isArray(prodRes?.data) ? prodRes.data : []),
    [prodRes]
  );
  const categories: any[] = useMemo(
    () => (Array.isArray(catRes?.data) ? catRes.data : []),
    [catRes]
  );

  const normalized = query.trim().toLowerCase();

  const matchingProducts = useMemo(() => {
    if (!normalized) return products.slice(0, 9);
    return products.filter(
      (p) =>
        p.name?.toLowerCase().includes(normalized) ||
        p.sku?.toLowerCase().includes(normalized) ||
        p.category?.name?.toLowerCase().includes(normalized) ||
        p.material?.toLowerCase().includes(normalized) ||
        p.color?.toLowerCase().includes(normalized) ||
        p.description?.toLowerCase().includes(normalized)
    );
  }, [products, normalized]);

  const matchingCategories = useMemo(() => {
    if (!normalized) return categories.slice(0, 3);
    return categories.filter(
      (c) =>
        c.name?.toLowerCase().includes(normalized) ||
        c.description?.toLowerCase().includes(normalized)
    );
  }, [categories, normalized]);

  return (
    <div className="bg-[#F7F5EF] text-[#24231F] min-h-screen">
      <EditorialHero
        eyebrow="CATALOGUE SEARCH"
        title={normalized ? `RESULTS FOR "${query}"` : 'SEARCH COLLECTIONS'}
        description="Search carpets, modular tiles, wooden flooring, SPC, vinyl, materials, or product SKUs."
        backgroundImage="/serviceImg/company1.jpeg"
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Search' }]}
      />

      <section className="max-w-[1440px] mx-auto px-2 sm:px-3 py-6 space-y-8">
        {/* Search Input Bar */}
        <div className="bg-white border border-[#E4E0D6] p-5">
          <div className="relative max-w-2xl">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#77746D]" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSearchParams(e.target.value ? { q: e.target.value } : {});
              }}
              placeholder="Type carpet tiles, oak, SPC, beige, KC-CT-001..."
              className="w-full border border-[#D4D1C7] bg-[#F7F5EF] pl-10 pr-4 py-3 text-sm text-[#24231F] placeholder:text-[#77746D] focus:border-[#434D5B] focus:outline-none"
            />
          </div>
        </div>

        {/* Matching Categories */}
        {matchingCategories.length > 0 && (
          <div className="space-y-3">
            <p className="px-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#77746D]">
              RELEVANT COLLECTIONS ({matchingCategories.length})
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5">
              {matchingCategories.slice(0, 3).map((cat) => (
                <CategoryCard key={cat._id || cat.slug} category={cat} />
              ))}
            </div>
          </div>
        )}

        {/* Matching Products */}
        <div className="space-y-3">
          <p className="px-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#77746D]">
            {normalized ? `MATCHING PRODUCTS (${matchingProducts.length})` : 'FEATURED PRODUCTS'}
          </p>

          {prodLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-1.5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-80 bg-[#E4E0D6]/60 animate-pulse" />
              ))}
            </div>
          ) : matchingProducts.length === 0 ? (
            <div className="border border-[#E4E0D6] bg-white p-14 text-center space-y-3">
              <Layers className="w-8 h-8 text-[#929082] mx-auto" />
              <h2 className="text-base font-bold uppercase tracking-wider">No Products Found</h2>
              <p className="text-xs text-[#77746D]">
                We couldn&rsquo;t find any products matching &ldquo;{query}&rdquo;.
              </p>
              <Link
                to="/collections"
                className="inline-block bg-[#434D5B] px-6 py-2.5 text-[11px] font-bold uppercase tracking-[0.18em] text-white"
              >
                Browse All Collections
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {matchingProducts.map((p) => (
                <ProductCard
                  key={p._id}
                  product={p}
                  onEnquire={() =>
                    dispatch(
                      openLeadPopup({
                        interestedProduct: p._id,
                        interestedProductName: p.name,
                        interestedCategory: p.category?.name,
                        sourcePage: '/search',
                      })
                    )
                  }
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <div className="bg-[#929082] py-4">
        <ConsultationBanner
          onOpenQuote={() => dispatch(openLeadPopup({ sourcePage: '/search' }))}
        />
      </div>
    </div>
  );
}
