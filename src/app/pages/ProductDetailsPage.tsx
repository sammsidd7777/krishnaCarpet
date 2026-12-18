import { useEffect, useMemo, useRef, useState, type FormEvent, type TouchEvent } from 'react';
import { Link, useParams } from 'react-router';
import {
  ArrowLeft,
  Calculator,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Layers,
  Maximize2,
  Ruler,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  useCreateLeadMutation,
  useGetPublicProductQuery,
  useTrackVisitMutation,
} from '../../store/api/baseApi';
import { useAppDispatch } from '../../store';
import { openLeadPopup, openMeasurementModal } from '../../store/slices/uiSlice';
import { CarpetImageViewer, type ViewerImage } from '../components/CarpetImageViewer';

const DEFAULT_IMAGE_LABELS = [
  'Main Product View',
  'Close-Up Texture',
  'Pattern & Design',
  'Room Installation',
];

export function ProductDetailsPage() {
  const { idOrSlug = '' } = useParams();
  const dispatch = useAppDispatch();
  const { data: res, isLoading, isError, refetch } = useGetPublicProductQuery(idOrSlug, {
    skip: !idOrSlug,
  });
  const [trackVisit] = useTrackVisitMutation();
  const [createLead, { isLoading: submittingLead }] = useCreateLeadMutation();

  const product = res?.data;

  // Build unified gallery with labels
  const galleryItems = useMemo(() => {
    if (!product) return [];
    const seen = new Set<string>();
    const items: { src: string; label: string }[] = [];

    const add = (src: string, label: string) => {
      if (!src || seen.has(src)) return;
      seen.add(src);
      items.push({ src, label });
    };

    (Array.isArray(product.images) ? product.images : []).forEach((src: string, idx: number) => {
      add(src, DEFAULT_IMAGE_LABELS[idx] || `Product View ${idx + 1}`);
    });
    (Array.isArray(product.textureImages) ? product.textureImages : []).forEach((src: string, idx: number) => {
      add(src, `Close-Up Texture ${idx + 1}`);
    });
    (Array.isArray(product.roomImages) ? product.roomImages : []).forEach((src: string, idx: number) => {
      add(src, `Room Installation ${idx + 1}`);
    });
    (Array.isArray(product.beforeAfterImages) ? product.beforeAfterImages : []).forEach(
      (src: string, idx: number) => {
        add(src, `Before & After ${idx + 1}`);
      }
    );

    return items;
  }, [product]);

  // Room-specific images for "See It In Your Space"
  const roomShowcaseItems = useMemo(() => {
    if (!product) return [];
    const list: { src: string; caption: string }[] = [];
    const seen = new Set<string>();
    const pushRoom = (src: string, caption: string) => {
      if (!src || seen.has(src)) return;
      seen.add(src);
      list.push({ src, caption });
    };
    (Array.isArray(product.roomImages) ? product.roomImages : []).forEach((src: string, i: number) => {
      pushRoom(src, `${product.name} — Interior View ${i + 1}`);
    });
    if (product.images?.[3]) {
      pushRoom(product.images[3], `${product.name} — Installed Room Environment`);
    }
    if (product.images?.[2]) {
      pushRoom(product.images[2], `${product.name} — Floor Pattern Perspective`);
    }
    if (list.length === 0 && product.images?.[0]) {
      pushRoom(product.images[0], `${product.name} — Studio Preview`);
    }
    return list;
  }, [product]);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [isGalleryPaused, setIsGalleryPaused] = useState(false);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);

  const [activeRoomIdx, setActiveRoomIdx] = useState(0);

  // Interactive Coverage Calculator state
  const [calcUnit, setCalcUnit] = useState<'ft' | 'm'>('ft');
  const [calcLength, setCalcLength] = useState('16');
  const [calcWidth, setCalcWidth] = useState('12');
  const [calcWastage, setCalcWastage] = useState<0 | 5 | 10 | 15>(10);

  // Inline Enquiry form state
  const [customerName, setCustomerName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [cityLocation, setCityLocation] = useState('');
  const [propertyType, setPropertyType] = useState<'Residential' | 'Commercial'>('Residential');
  const [requirementDescription, setRequirementDescription] = useState('');
  const [enquirySuccess, setEnquirySuccess] = useState('');
  const [enquiryError, setEnquiryError] = useState('');

  useEffect(() => {
    setActiveImageIdx(0);
    setActiveRoomIdx(0);
    setEnquirySuccess('');
    setEnquiryError('');
  }, [idOrSlug]);

  // Automatic image slider (pauses on hover or when lightbox is open)
  useEffect(() => {
    if (galleryItems.length <= 1 || isGalleryPaused || viewerIndex !== null) return;
    const timer = window.setInterval(() => {
      setActiveImageIdx((prev) => (prev + 1) % galleryItems.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [galleryItems.length, isGalleryPaused, viewerIndex]);

  useEffect(() => {
    if (!product?._id) return;
    trackVisit({
      sessionId: sessionStorage.getItem('kc_visitor_session_id') || undefined,
      path: `/collections/product/${product.slug || product._id}`,
      title: product.seoTitle || product.name,
      entityType: 'product',
      entityId: product._id,
    }).catch(() => {});
  }, [product?._id, product?.slug, product?.seoTitle, product?.name, trackVisit]);

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null || galleryItems.length <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 40) return;
    if (delta < 0) {
      setActiveImageIdx((prev) => (prev + 1) % galleryItems.length);
    } else {
      setActiveImageIdx((prev) => (prev - 1 + galleryItems.length) % galleryItems.length);
    }
  };

  const handleEnquirySubmit = async (e: FormEvent) => {
    e.preventDefault();
    setEnquiryError('');
    setEnquirySuccess('');
    try {
      const response = await createLead({
        customerName,
        mobile,
        email,
        cityLocation,
        propertyType,
        requirementDescription:
          requirementDescription || `Product enquiry for ${product?.name} (${product?.sku || ''})`,
        interestedProduct: product?._id,
        interestedProductName: product?.name,
        interestedCategory: product?.category?.name || '',
        sourcePage: `/collections/product/${product?.slug || idOrSlug}`,
      }).unwrap();
      setEnquirySuccess(
        response?.message || 'Thank you! Your enquiry has been submitted. Our team will contact you shortly.'
      );
      setCustomerName('');
      setMobile('');
      setEmail('');
      setCityLocation('');
      setRequirementDescription('');
    } catch (err: any) {
      setEnquiryError(err?.data?.message || 'Unable to submit enquiry. Please try again.');
    }
  };

  // Coverage calculator math
  const coverage = useMemo(() => {
    const l = parseFloat(calcLength);
    const w = parseFloat(calcWidth);
    if (!Number.isFinite(l) || !Number.isFinite(w) || l <= 0 || w <= 0) {
      return null;
    }
    const rawSqFt = calcUnit === 'ft' ? l * w : l * w * 10.7639104;
    const rawSqM = calcUnit === 'm' ? l * w : (l * w) / 10.7639104;
    const multiplier = 1 + calcWastage / 100;
    return {
      netSqFt: rawSqFt,
      netSqM: rawSqM,
      totalSqFt: rawSqFt * multiplier,
      totalSqM: rawSqM * multiplier,
    };
  }, [calcLength, calcWidth, calcUnit, calcWastage]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F7F5EF] text-[#24231F] pt-32 pb-20 px-6 md:px-12">
        <div className="max-w-[1280px] mx-auto animate-pulse space-y-8">
          <div className="h-5 w-64 bg-[#EEECE5] rounded" />
          <div className="grid lg:grid-cols-12 gap-10">
            <div className="lg:col-span-7 aspect-[4/3] bg-[#EEECE5] rounded-2xl" />
            <div className="lg:col-span-5 space-y-4">
              <div className="h-10 w-3/4 bg-[#EEECE5] rounded" />
              <div className="h-24 w-full bg-[#EEECE5] rounded" />
              <div className="h-32 w-full bg-[#EEECE5] rounded" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="min-h-screen bg-[#F7F5EF] text-[#24231F] pt-36 pb-24 px-6 text-center space-y-5">
        <h1 className="text-3xl font-semibold" style={{ fontFamily: 'Playfair Display, serif' }}>
          Product Not Found
        </h1>
        <p className="text-sm text-[#77746D]">
          The requested flooring or carpet product is unavailable or has been moved.
        </p>
        <div className="flex justify-center gap-3">
          <button
            type="button"
            onClick={() => refetch()}
            className="rounded-lg border border-[#E4E0D6] px-5 py-2.5 text-xs text-[#24231F]"
          >
            Retry
          </button>
          <Link
            to="/collections"
            className="inline-flex items-center gap-2 rounded-lg bg-[#171714] px-6 py-2.5 text-xs font-semibold text-[#F7F5EF]"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Collections
          </Link>
        </div>
      </div>
    );
  }

  const categorySlug = product.category?.slug || '';
  const categoryName = product.category?.name || 'Collections';

  // Build technical specifications only for fields that actually exist
  const specRows: { label: string; value: string }[] = [
    ...(product.sku ? [{ label: 'Product Code / SKU', value: product.sku }] : []),
    ...(product.category?.name ? [{ label: 'Category', value: product.category.name }] : []),
    ...(product.subcategory ? [{ label: 'Product Type', value: product.subcategory }] : []),
    ...(product.brand ? [{ label: 'Collection / Brand', value: product.brand }] : []),
    ...(product.material ? [{ label: 'Material', value: product.material }] : []),
    ...(product.color ? [{ label: 'Primary Colour', value: product.color }] : []),
    ...(Array.isArray(product.availableColors) && product.availableColors.length > 0
      ? [{ label: 'Available Colours', value: product.availableColors.join(', ') }]
      : []),
    ...(product.pattern ? [{ label: 'Pattern', value: product.pattern }] : []),
    ...(product.texture ? [{ label: 'Surface Texture', value: product.texture }] : []),
    ...(Array.isArray(product.availableSizes) && product.availableSizes.length > 0
      ? [{ label: 'Available Sizes', value: product.availableSizes.join(', ') }]
      : []),
    ...(Array.isArray(product.thickness) && product.thickness.length > 0
      ? [{ label: 'Thickness', value: product.thickness.join(' / ') }]
      : []),
    ...(product.width ? [{ label: 'Width', value: product.width }] : []),
    ...(product.length ? [{ label: 'Length', value: product.length }] : []),
    ...(product.rollWidth ? [{ label: 'Roll Width', value: product.rollWidth }] : []),
    ...(product.tileSize ? [{ label: 'Tile / Plank Size', value: product.tileSize }] : []),
    ...(product.backing ? [{ label: 'Backing Type', value: product.backing }] : []),
    ...(product.installationType
      ? [{ label: 'Installation Type', value: product.installationType }]
      : []),
    ...(Array.isArray(product.specifications)
      ? product.specifications
          .filter((s: any) => s?.label && s?.value)
          .map((s: any) => ({
            label: s.label,
            value: `${s.value}${s.unit ? ` ${s.unit}` : ''}`,
          }))
      : []),
  ];

  const featuresList: string[] = Array.isArray(product.features) ? product.features : [];
  const applicationsList: string[] =
    Array.isArray(product.applications) && product.applications.length > 0
      ? product.applications
      : Array.isArray(product.usage)
        ? product.usage
        : [];
  const relatedProducts: any[] = Array.isArray(product.relatedProducts)
    ? product.relatedProducts
    : [];

  const viewerImages: ViewerImage[] = galleryItems.map((item) => ({
    src: item.src,
    title: `${product.name} — ${item.label}`,
    category: categoryName,
    description: product.shortDescription || product.description,
    features: featuresList,
  }));

  return (
    <div className="min-h-screen bg-[#F7F5EF] text-[#24231F] pt-28 pb-24">
      <div className="max-w-[1280px] mx-auto px-6 md:px-12 space-y-20">
        {/* Breadcrumb & Back Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4E0D6] pb-4">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-[#77746D]">
            <Link to="/" className="hover:text-[#B99A52] transition">
              Home
            </Link>
            <span>/</span>
            <Link to="/collections" className="hover:text-[#B99A52] transition">
              Collections
            </Link>
            {categorySlug && (
              <>
                <span>/</span>
                <Link
                  to={`/collections/category/${categorySlug}`}
                  className="hover:text-[#B99A52] transition"
                >
                  {categoryName}
                </Link>
              </>
            )}
            <span>/</span>
            <span className="text-[#B99A52] font-medium">{product.name}</span>
          </nav>

          <Link
            to={categorySlug ? `/collections/category/${categorySlug}` : '/collections'}
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#B99A52] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to {categorySlug ? categoryName : 'Collections'}
          </Link>
        </div>

        {/* A & B: Product Image Gallery + Product Information */}
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* A. Product Image Gallery */}
          <div
            className="lg:col-span-7 space-y-4"
            onMouseEnter={() => setIsGalleryPaused(true)}
            onMouseLeave={() => setIsGalleryPaused(false)}
          >
            <div
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="relative overflow-hidden rounded-2xl border border-[#E4E0D6] bg-white aspect-[4/3] select-none"
            >
              {galleryItems[activeImageIdx] ? (
                <img
                  key={galleryItems[activeImageIdx].src}
                  src={galleryItems[activeImageIdx].src}
                  alt={`${product.name} - ${galleryItems[activeImageIdx].label}`}
                  onClick={() => setViewerIndex(activeImageIdx)}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out hover:scale-110 cursor-zoom-in"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-[#77746D] text-sm">
                  No image available
                </div>
              )}

              <span className="absolute bottom-3.5 left-3.5 rounded-full bg-black/75 backdrop-blur px-3.5 py-1 text-xs text-[#B99A52] border border-[#B99A52]/40">
                {galleryItems[activeImageIdx]?.label}
              </span>

              <button
                type="button"
                aria-label="View fullscreen"
                onClick={() => setViewerIndex(activeImageIdx)}
                className="absolute top-3.5 right-3.5 rounded-full bg-black/70 backdrop-blur p-2.5 text-[#24231F] border border-[#E4E0D6] hover:border-[#B99A52] hover:text-[#B99A52] transition"
              >
                <Maximize2 className="w-4 h-4" />
              </button>

              {galleryItems.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={() =>
                      setActiveImageIdx(
                        (prev) => (prev - 1 + galleryItems.length) % galleryItems.length
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/65 backdrop-blur p-2 text-[#24231F] border border-[#E4E0D6] hover:border-[#B99A52] hover:text-[#B99A52] transition"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={() => setActiveImageIdx((prev) => (prev + 1) % galleryItems.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/65 backdrop-blur p-2 text-[#24231F] border border-[#E4E0D6] hover:border-[#B99A52] hover:text-[#B99A52] transition"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            {/* Indicators */}
            {galleryItems.length > 1 && (
              <div className="flex items-center justify-center gap-2">
                {galleryItems.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Select slide ${idx + 1}`}
                    onClick={() => setActiveImageIdx(idx)}
                    className={`h-1.5 rounded-full transition-all ${
                      activeImageIdx === idx ? 'w-7 bg-[#171714]' : 'w-2 bg-white/25 hover:bg-[#F7F5EF]0'
                    }`}
                  />
                ))}
              </div>
            )}

            {/* Thumbnail Strip */}
            {galleryItems.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {galleryItems.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`group overflow-hidden rounded-xl border text-left transition ${
                      activeImageIdx === idx
                        ? 'border-[#B99A52] ring-1 ring-[#B99A52]'
                        : 'border-[#E4E0D6] opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={item.src}
                      alt={`${product.name} ${item.label}`}
                      loading="lazy"
                      className="h-20 w-full object-cover"
                    />
                    <span className="block bg-white px-2 py-1.5 text-[10px] text-[#4A4942] truncate">
                      {item.label}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* B. Product Information */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="text-xs uppercase tracking-[0.2em] text-[#B99A52]">
                  {categoryName}
                </span>
                {product.subcategory && (
                  <span className="text-xs text-[#77746D]">• {product.subcategory}</span>
                )}
                {product.sku && (
                  <span className="ml-auto rounded bg-[#EEECE5] px-2 py-0.5 text-[10px] font-mono text-[#B99A52]">
                    {product.sku}
                  </span>
                )}
              </div>
              <h1
                className="text-3xl md:text-4xl font-semibold text-[#24231F] leading-tight"
                style={{ fontFamily: 'Playfair Display, serif' }}
              >
                {product.name}
              </h1>
              {product.shortDescription && (
                <p className="mt-3 text-base text-[#24231F] leading-relaxed">
                  {product.shortDescription}
                </p>
              )}
            </div>

            <p className="text-sm text-[#5C5952] leading-relaxed">{product.description}</p>

            {/* Key Features */}
            {featuresList.length > 0 && (
              <div className="rounded-xl border border-[#E4E0D6] bg-white p-5 space-y-3">
                <h2 className="text-xs uppercase tracking-[0.18em] text-[#B99A52] flex items-center gap-2">
                  <Sparkles className="w-4 h-4" /> Key Highlights
                </h2>
                <ul className="space-y-2">
                  {featuresList.map((feat, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-[#24231F]">
                      <Check className="w-4 h-4 text-[#B99A52] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Usage & Applications */}
            {applicationsList.length > 0 && (
              <div className="space-y-2">
                <h2 className="text-xs uppercase tracking-[0.18em] text-[#77746D] flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#B99A52]" /> Usage Areas &amp; Applications
                </h2>
                <div className="flex flex-wrap gap-2">
                  {applicationsList.map((app, i) => (
                    <span
                      key={i}
                      className="rounded-full border border-[#B99A52]/40 bg-[#B99A52]/10 px-3 py-1 text-xs text-[#B99A52]"
                    >
                      {app}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Maintenance Info (only if present) */}
            {product.maintenanceDetails && (
              <div className="rounded-xl border border-[#E4E0D6] bg-white p-4 text-xs text-[#4A4942] space-y-1">
                <p className="font-semibold text-[#24231F] uppercase tracking-wider text-[11px]">
                  Care &amp; Maintenance
                </p>
                <p className="leading-relaxed">{product.maintenanceDetails}</p>
              </div>
            )}

            {/* Showcase Enquiry CTAs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() =>
                  dispatch(
                    openLeadPopup({
                      interestedProduct: product._id,
                      interestedProductName: product.name,
                      interestedCategory: categoryName,
                      sourcePage: `/collections/product/${product.slug || product._id}`,
                    })
                  )
                }
                className="rounded-lg bg-[#171714] px-5 py-3.5 text-xs font-semibold text-[#F7F5EF] hover:bg-[#B99A52] transition"
              >
                Request a Quote
              </button>
              <button
                type="button"
                onClick={() =>
                  dispatch(
                    openLeadPopup({
                      interestedProduct: product._id,
                      interestedProductName: `${product.name} (Sample Request)`,
                      interestedCategory: categoryName,
                      sourcePage: `/collections/product/${product.slug || product._id}`,
                    })
                  )
                }
                className="rounded-lg border border-[#B99A52] px-5 py-3.5 text-xs font-semibold text-[#B99A52] hover:bg-[#171714] hover:text-[#F7F5EF] transition"
              >
                Request a Sample
              </button>
              <button
                type="button"
                onClick={() => dispatch(openMeasurementModal())}
                className="rounded-lg border border-[#E4E0D6] bg-[#F7F5EF] px-5 py-3 text-xs font-medium text-[#24231F] hover:border-[#B99A52] hover:text-[#B99A52] transition"
              >
                Request a Measurement
              </button>
              <Link
                to="/contact"
                className="inline-flex items-center justify-center rounded-lg border border-[#E4E0D6] bg-[#F7F5EF] px-5 py-3 text-xs font-medium text-[#24231F] hover:border-[#B99A52] hover:text-[#B99A52] transition"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>

        {/* C. "See It In Your Space" — Product in Real Rooms */}
        {roomShowcaseItems.length > 0 && (
          <section className="space-y-6 pt-6 border-t border-[#E4E0D6]">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="text-xs uppercase tracking-[0.22em] text-[#B99A52]">
                  Architectural Visualization
                </span>
                <h2
                  className="mt-1 text-2xl md:text-3xl font-semibold text-[#24231F]"
                  style={{ fontFamily: 'Playfair Display, serif' }}
                >
                  See It In Your Space
                </h2>
              </div>
              <p className="text-xs text-[#77746D] max-w-md">
                Explore how {product.name} looks installed across real interior environments.
              </p>
            </div>

            <div className="grid lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-8 relative overflow-hidden rounded-2xl border border-[#E4E0D6] bg-white aspect-[16/9]">
                <img
                  src={roomShowcaseItems[activeRoomIdx]?.src}
                  alt={roomShowcaseItems[activeRoomIdx]?.caption}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <div className="absolute bottom-3 left-3 rounded-full bg-black/75 backdrop-blur px-4 py-1.5 text-xs text-[#24231F] border border-[#E4E0D6]">
                  {roomShowcaseItems[activeRoomIdx]?.caption}
                </div>
              </div>

              <div className="lg:col-span-4 space-y-3">
                {roomShowcaseItems.map((room, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveRoomIdx(idx)}
                    className={`w-full flex items-center gap-3 rounded-xl border p-2.5 text-left transition ${
                      activeRoomIdx === idx
                        ? 'border-[#B99A52] bg-[#B99A52]/10'
                        : 'border-[#E4E0D6] bg-white hover:border-white/25'
                    }`}
                  >
                    <img
                      src={room.src}
                      alt={room.caption}
                      loading="lazy"
                      className="h-16 w-24 rounded-lg object-cover shrink-0"
                    />
                    <span className="text-xs text-[#24231F] line-clamp-2">{room.caption}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* D. Measurements & Installation + Interactive Coverage Calculator */}
        <section className="grid lg:grid-cols-12 gap-8 pt-6 border-t border-[#E4E0D6] items-start">
          <div className="lg:col-span-6 rounded-2xl border border-[#E4E0D6] bg-white p-6 md:p-8 space-y-5">
            <div className="flex items-center gap-2 text-[#B99A52]">
              <Ruler className="w-5 h-5" />
              <h2
                className="text-2xl font-semibold text-[#24231F]"
                style={{ fontFamily: 'Playfair Display, serif' }}
              >
                Measurements &amp; Installation
              </h2>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              {(product.tileSize || product.availableSizes?.[0]) && (
                <div className="rounded-xl border border-[#E4E0D6] bg-[#F7F5EF] p-4">
                  <p className="text-[11px] uppercase tracking-wider text-[#77746D]">
                    Dimensions / Tile Size
                  </p>
                  <p className="mt-1 font-medium text-[#24231F]">
                    {product.tileSize || product.availableSizes.join(', ')}
                  </p>
                </div>
              )}
              {product.rollWidth && (
                <div className="rounded-xl border border-[#E4E0D6] bg-[#F7F5EF] p-4">
                  <p className="text-[11px] uppercase tracking-wider text-[#77746D]">
                    Roll Width
                  </p>
                  <p className="mt-1 font-medium text-[#24231F]">{product.rollWidth}</p>
                </div>
              )}
              {Array.isArray(product.thickness) && product.thickness.length > 0 && (
                <div className="rounded-xl border border-[#E4E0D6] bg-[#F7F5EF] p-4">
                  <p className="text-[11px] uppercase tracking-wider text-[#77746D]">
                    Thickness
                  </p>
                  <p className="mt-1 font-medium text-[#24231F]">{product.thickness.join(' / ')}</p>
                </div>
              )}
              {product.installationType && (
                <div className="rounded-xl border border-[#E4E0D6] bg-[#F7F5EF] p-4">
                  <p className="text-[11px] uppercase tracking-wider text-[#77746D]">
                    Installation Method
                  </p>
                  <p className="mt-1 font-medium text-[#24231F]">{product.installationType}</p>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-[#E4E0D6] bg-[#F7F5EF] p-4 text-xs text-[#4A4942] space-y-1.5">
              <p className="font-semibold text-[#B99A52]">Measurement Guidance</p>
              <p className="leading-relaxed">
                Measure the widest length and width of your room, including alcoves and doorways. We
                recommend adding 5%–10% wastage allowance for straight layouts or 10%–15% for
                angled/patterned installations.
              </p>
            </div>
          </div>

          {/* Interactive Coverage Calculator */}
          <div className="lg:col-span-6 rounded-2xl border border-[#B99A52]/40 bg-white p-6 md:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-[#B99A52]">
                <Calculator className="w-5 h-5" />
                <h3
                  className="text-xl font-semibold text-[#24231F]"
                  style={{ fontFamily: 'Playfair Display, serif' }}
                >
                  Room Coverage Estimator
                </h3>
              </div>

              <div className="flex rounded-lg border border-[#E4E0D6] bg-[#F7F5EF] p-1 text-xs">
                {(['ft', 'm'] as const).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setCalcUnit(u)}
                    className={`rounded px-3 py-1 font-medium ${
                      calcUnit === u ? 'bg-[#171714] text-[#F7F5EF]' : 'text-[#4A4942]'
                    }`}
                  >
                    {u === 'ft' ? 'Feet (ft)' : 'Meters (m)'}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#77746D] mb-1">
                  Room Length ({calcUnit})
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={calcLength}
                  onChange={(e) => setCalcLength(e.target.value)}
                  className="w-full rounded-lg border border-[#E4E0D6] bg-[#F7F5EF] px-3.5 py-2.5 text-sm text-[#24231F] focus:border-[#B99A52] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-[#77746D] mb-1">
                  Room Width ({calcUnit})
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={calcWidth}
                  onChange={(e) => setCalcWidth(e.target.value)}
                  className="w-full rounded-lg border border-[#E4E0D6] bg-[#F7F5EF] px-3.5 py-2.5 text-sm text-[#24231F] focus:border-[#B99A52] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs text-[#77746D]">Wastage Allowance</span>
              <div className="flex flex-wrap gap-2">
                {([0, 5, 10, 15] as const).map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setCalcWastage(pct)}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-medium border ${
                      calcWastage === pct
                        ? 'border-[#B99A52] bg-[#171714] text-[#F7F5EF]'
                        : 'border-[#E4E0D6] bg-[#F7F5EF] text-[#4A4942]'
                    }`}
                  >
                    {pct === 0 ? 'None (0%)' : `+${pct}% Wastage`}
                  </button>
                ))}
              </div>
            </div>

            {coverage ? (
              <div className="rounded-xl border border-[#E4E0D6] bg-[#F7F5EF] p-4 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[11px] text-[#77746D]">Net Room Area</p>
                  <p className="mt-1 text-lg font-semibold text-[#24231F]">
                    {coverage.netSqFt.toFixed(1)} sq ft
                  </p>
                  <p className="text-xs text-[#77746D]">{coverage.netSqM.toFixed(2)} sq m</p>
                </div>
                <div>
                  <p className="text-[11px] text-[#B99A52]">
                    Recommended Order (+{calcWastage}% wastage)
                  </p>
                  <p className="mt-1 text-lg font-semibold text-[#B99A52]">
                    {coverage.totalSqFt.toFixed(1)} sq ft
                  </p>
                  <p className="text-xs text-[#4A4942]">{coverage.totalSqM.toFixed(2)} sq m</p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-[#77746D]">
                Enter valid positive dimensions to estimate required coverage area.
              </p>
            )}
          </div>
        </section>

        {/* Technical Specifications + Product Enquiry Form */}
        <div className="grid lg:grid-cols-12 gap-10 items-start pt-6 border-t border-[#E4E0D6]">
          {/* Specifications Table */}
          <div className="lg:col-span-7 rounded-2xl border border-[#E4E0D6] bg-white p-6 md:p-8 space-y-5">
            <div className="flex items-center justify-between border-b border-[#E4E0D6] pb-4">
              <h2
                className="text-2xl font-semibold text-[#24231F]"
                style={{ fontFamily: 'Playfair Display, serif' }}
              >
                Technical Specifications
              </h2>
              <span className="inline-flex items-center gap-1 text-[11px] text-[#77746D]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#B99A52]" /> Sample Specs
              </span>
            </div>

            <div className="divide-y divide-[#E4E0D6]">
              {specRows.map((row, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-3 gap-2 py-3 text-sm">
                  <span className="text-[#77746D]">{row.label}</span>
                  <span className="sm:col-span-2 text-[#24231F] font-medium">{row.value}</span>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-[#77746D] pt-2">
              Note: Technical specifications shown are indicative sample data. Final batch
              tolerances are confirmed on formal sample approval.
            </p>
          </div>

          {/* Product Enquiry Form */}
          <div
            id="product-enquiry"
            className="lg:col-span-5 rounded-2xl border border-[#B99A52]/40 bg-white p-6 md:p-8 space-y-4"
          >
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#B99A52]">Enquire Now</p>
              <h2
                className="mt-1 text-2xl font-semibold text-[#24231F]"
                style={{ fontFamily: 'Playfair Display, serif' }}
              >
                Ask About {product.name}
              </h2>
              <p className="mt-1 text-xs text-[#77746D]">
                Request physical swatches, site measurement, or project consultation.
              </p>
            </div>

            {enquirySuccess && (
              <div className="rounded-lg border border-emerald-500/40 bg-emerald-50 border-emerald-200 p-3 text-xs text-emerald-800 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{enquirySuccess}</span>
              </div>
            )}
            {enquiryError && (
              <div className="rounded-lg border border-red-500/40 bg-red-50 border-red-200 p-3 text-xs text-red-700">
                {enquiryError}
              </div>
            )}

            <form onSubmit={handleEnquirySubmit} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Your Full Name *"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full rounded-lg border border-[#E4E0D6] bg-[#F7F5EF] px-3.5 py-2.5 text-sm text-[#24231F] focus:border-[#B99A52] focus:outline-none"
              />
              <input
                type="tel"
                required
                placeholder="Mobile / WhatsApp Number *"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="w-full rounded-lg border border-[#E4E0D6] bg-[#F7F5EF] px-3.5 py-2.5 text-sm text-[#24231F] focus:border-[#B99A52] focus:outline-none"
              />
              <input
                type="email"
                placeholder="Email Address (optional)"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-[#E4E0D6] bg-[#F7F5EF] px-3.5 py-2.5 text-sm text-[#24231F] focus:border-[#B99A52] focus:outline-none"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="City / Location"
                  value={cityLocation}
                  onChange={(e) => setCityLocation(e.target.value)}
                  className="w-full rounded-lg border border-[#E4E0D6] bg-[#F7F5EF] px-3.5 py-2.5 text-sm text-[#24231F] focus:border-[#B99A52] focus:outline-none"
                />
                <select
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value as any)}
                  className="w-full rounded-lg border border-[#E4E0D6] bg-[#F7F5EF] px-3.5 py-2.5 text-sm text-[#24231F] focus:border-[#B99A52] focus:outline-none"
                >
                  <option value="Residential">Residential</option>
                  <option value="Commercial">Commercial</option>
                </select>
              </div>
              <textarea
                rows={3}
                placeholder="Estimated area (sq ft), timeline, or project details..."
                value={requirementDescription}
                onChange={(e) => setRequirementDescription(e.target.value)}
                className="w-full rounded-lg border border-[#E4E0D6] bg-[#F7F5EF] px-3.5 py-2.5 text-sm text-[#24231F] focus:border-[#B99A52] focus:outline-none"
              />
              <button
                type="submit"
                disabled={submittingLead}
                className="w-full rounded-lg bg-[#171714] py-3 text-sm font-semibold text-[#F7F5EF] hover:bg-[#B99A52] disabled:opacity-60 transition"
              >
                {submittingLead ? 'Submitting...' : 'Submit Product Enquiry'}
              </button>
            </form>
          </div>
        </div>

        {/* E. Related Products */}
        {relatedProducts.length > 0 && (
          <section className="space-y-6 pt-6 border-t border-[#E4E0D6]">
            <div className="flex items-center justify-between gap-4">
              <h2
                className="text-2xl md:text-3xl font-semibold text-[#24231F]"
                style={{ fontFamily: 'Playfair Display, serif' }}
              >
                Related Products in {categoryName}
              </h2>
              {categorySlug && (
                <Link
                  to={`/collections/category/${categorySlug}`}
                  className="text-xs uppercase tracking-wider text-[#B99A52] hover:underline"
                >
                  View All →
                </Link>
              )}
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((rel: any) => (
                <Link
                  key={rel._id}
                  to={`/collections/product/${rel.slug || rel._id}`}
                  className="group rounded-2xl border border-[#E4E0D6] bg-white overflow-hidden hover:border-[#B99A52]/50 transition"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#EEECE5]">
                    {rel.images?.[0] && (
                      <img
                        src={rel.images[0]}
                        alt={rel.name}
                        loading="lazy"
                        className="h-full w-full object-cover group-hover:scale-105 transition duration-500"
                      />
                    )}
                  </div>
                  <div className="p-4 space-y-1.5">
                    <span className="text-[10px] uppercase tracking-widest text-[#B99A52]">
                      {rel.category?.name || categoryName}
                    </span>
                    <h3 className="text-sm font-semibold text-[#24231F] group-hover:text-[#B99A52] transition">
                      {rel.name}
                    </h3>
                    {(rel.shortDescription || rel.description) && (
                      <p className="text-xs text-[#77746D] line-clamp-2">
                        {rel.shortDescription || rel.description}
                      </p>
                    )}
                    <span className="inline-block pt-1 text-[11px] font-medium text-[#B99A52]">
                      View Details →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      {viewerIndex !== null && (
        <CarpetImageViewer
          images={viewerImages}
          initialIndex={viewerIndex}
          onClose={() => setViewerIndex(null)}
        />
      )}
    </div>
  );
}
