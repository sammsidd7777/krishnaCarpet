import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight, Play } from 'lucide-react';
import {
  useGetPublicCategoriesQuery,
  useGetPublicProductsQuery,
  useGetPublicProjectsQuery,
} from '../../store/api/baseApi';
import { useAppDispatch } from '../../store';
import { openLeadPopup } from '../../store/slices/uiSlice';
import { businessContact } from '../../config/businessContact';
import { BeforeAfterGallery } from '../components/BeforeAfterGallery';

const HERO_SLIDES = [
  {
    eyebrow: 'KRISHNA CARPET & FLOORING · EST. 2010',
    headline: 'CRAFTED FOR QUIET LUXURY INTERIORS',
    ctaLabel: 'EXPLORE COLLECTION',
    ctaTo: '/collections',
    image: '/serviceImg/woodenhall1.jpeg',
  },
  {
    eyebrow: 'ARCHITECTURAL CARPETS & MODULAR TILES',
    headline: 'SURFACES THAT DEFINE MODERN SPACES',
    ctaLabel: 'VIEW CARPET TILES',
    ctaTo: '/collections/category/carpet-tiles',
    image: '/serviceImg/company1.jpeg',
  },
  {
    eyebrow: 'HOSPITALITY & RESIDENTIAL BROADLOOM',
    headline: 'TIMELESS TEXTURE UNDER EVERY STEP',
    ctaLabel: 'DISCOVER BROADLOOM',
    ctaTo: '/collections/category/wall-to-wall-carpets',
    image: '/serviceImg/room1.jpeg',
  },
];

const ROOM_CARDS = [
  {
    title: 'LIVING ROOM',
    subtitle: 'RUGS & CARPETS',
    image: '/serviceImg/woodenhall.jpeg',
    to: '/collections/category/designer-carpets',
  },
  {
    title: 'BEDROOM',
    subtitle: 'PLUSH CARPETS',
    image: '/serviceImg/room2.jpeg',
    to: '/collections/category/bedroom-carpets',
  },
  {
    title: 'DINING ROOM',
    subtitle: 'WOODEN & SPC',
    image: '/serviceImg/woodenhall2.jpeg',
    to: '/collections/category/wooden-flooring',
  },
  {
    title: 'OFFICE & KIDS',
    subtitle: 'MODULAR TILES',
    image: '/serviceImg/company2.jpeg',
    to: '/collections/category/carpet-tiles',
  },
];

const STYLE_ITEMS = [
  {
    key: 'modern',
    label: 'MODERN & MINIMAL',
    description:
      'Clean architectural tones, linear loop-pile tiles, and Nordic stone-core SPC planks crafted for contemporary homes and workspaces.',
    image: '/serviceImg/company1.jpeg',
    to: '/collections/category/carpet-tiles',
  },
  {
    key: 'classic',
    label: 'CLASSIC & AXMINSTER',
    description:
      'Woven wool-nylon Axminster patterns and velvet wall-to-wall broadloom tailored for hospitality corridors, banquets, and grand suites.',
    image: '/productImg/Axminister Carpet 2.jpeg',
    to: '/collections/category/commercial-carpets',
  },
  {
    key: 'natural',
    label: 'TIMBER & ORGANIC',
    description:
      'European oak engineered wood, carbonized bamboo, and brushed matte textures that bring enduring warmth to residential interiors.',
    image: '/serviceImg/woodenhall1.jpeg',
    to: '/collections/category/wooden-flooring',
  },
];

const TESTIMONIALS = [
  {
    name: 'ROHAN MEHRA',
    role: 'WORKPLACE PROJECTS LEAD · GURUGRAM',
    quote:
      'Working with Krishna Enterprises for our 14,500 sq ft corporate floor in Cyber City was seamless. Their modular acoustic carpet tiles dramatically lowered workspace noise while keeping underfloor cable access effortless.',
  },
  {
    name: 'ANANYA KAPOOR',
    role: 'INTERIOR ARCHITECT · NEW DELHI',
    quote:
      'They coordinated physical swatches for European oak engineered flooring and velvet broadloom within 48 hours. Clear specification sheets, zero guesswork, and dependable delivery right on our handover schedule.',
  },
  {
    name: 'VIKRAMADITYA SINGH',
    role: 'HOSPITALITY DIRECTOR · JAIPUR',
    quote:
      'For our banquet refurbishment we needed heavy-footfall 80/20 wool-nylon Axminster carpets. Krishna Carpet guided us through pile density, underlay selection, and bulk supply with complete transparency.',
  },
];

const BLOG_POSTS = [
  {
    title: 'The Evolution of Quiet Luxury: Why Modern Interiors Are Moving to Acoustic Flooring',
    excerpt:
      'How architects across India pair modular nylon carpet tiles and engineered oak to balance warmth, sound absorption, and everyday durability.',
    image: '/serviceImg/room1.jpeg',
    to: '/collections',
  },
  {
    title: 'SPC vs Engineered Wood: Choosing the Right Hard Surface for Indian Climates',
    excerpt:
      'A practical specification comparison covering moisture resistance, core density, acoustic IXPE backing, and long-term maintenance.',
    image: '/serviceImg/woodenhall2.jpeg',
    to: '/collections/category/spc-flooring',
  },
];

export function HomePage() {
  const dispatch = useAppDispatch();
  const [heroIdx, setHeroIdx] = useState(0);
  const [styleIdx, setStyleIdx] = useState(0);
  const [blogIdx, setBlogIdx] = useState(0);

  const { data: catRes } = useGetPublicCategoriesQuery();
  const { data: prodRes } = useGetPublicProductsQuery({ limit: 40 });
  const { data: projRes } = useGetPublicProjectsQuery();

  const categories: any[] = useMemo(
    () => (Array.isArray(catRes?.data) ? catRes.data : []),
    [catRes]
  );
  const products: any[] = useMemo(
    () => (Array.isArray(prodRes?.data) ? prodRes.data : []),
    [prodRes]
  );
  const projects: any[] = useMemo(
    () => (Array.isArray(projRes?.data) ? projRes.data : []),
    [projRes]
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setHeroIdx((i) => (i + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => window.clearInterval(id);
  }, []);

  const bestSellers = useMemo(() => {
    const featured = products.filter((p) => p.isFeatured);
    return (featured.length >= 3 ? featured : products).slice(0, 3);
  }, [products]);

  const currentSlide = HERO_SLIDES[heroIdx];
  const activeStyle = STYLE_ITEMS[styleIdx];
  const activeBlog = BLOG_POSTS[blogIdx];

  return (
    <div className="bg-[#F7F5EF] text-[#24231F] font-sans overflow-x-clip">
      {/* =====================================================================
          SECTION 1 — FULL-SCREEN STYLE HERO (85vh desktop, curved BR)
         ===================================================================== */}
      <section className="relative w-full h-[64svh] min-h-[460px] max-h-[560px] sm:h-[72vh] sm:min-h-[520px] sm:max-h-none md:h-[85vh] md:min-h-[520px] bg-[#1D2024] overflow-hidden rounded-br-[64px] md:rounded-br-[88px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={heroIdx}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <img
              src={currentSlide.image}
              alt={currentSlide.headline}
              className="h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-black/35" />
          </motion.div>
        </AnimatePresence>

        <div className="relative z-10 h-full max-w-[1440px] mx-auto px-6 sm:px-10 pt-20 pb-12 sm:pb-14 md:pb-16 flex flex-col justify-end">
          <motion.div
            key={`hero-copy-${heroIdx}`}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="max-w-xl space-y-4"
          >
            <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.26em] text-white/80">
              {currentSlide.eyebrow}
            </p>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold uppercase tracking-[0.04em] text-white leading-[1.06]">
              {currentSlide.headline}
            </h1>
            <div className="pt-1 flex flex-wrap items-center gap-3">
              <Link
                to={currentSlide.ctaTo}
                className="inline-flex items-center gap-2 bg-white px-6 py-2.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#24231F] hover:bg-[#434D5B] hover:text-white transition"
              >
                {currentSlide.ctaLabel}
              </Link>
              <button
                type="button"
                onClick={() => dispatch(openLeadPopup({ sourcePage: '/' }))}
                className="inline-flex items-center gap-2 border border-white/75 bg-black/25 px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white hover:bg-white hover:text-[#24231F] transition"
              >
                REQUEST A QUOTE
              </button>
            </div>
          </motion.div>

          {/* Subtle bottom-right slider dots positioned clear of curved BR corner */}
          <div className="absolute right-12 sm:right-16 bottom-5 sm:bottom-8 flex items-center gap-2">
            {HERO_SLIDES.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                onClick={() => setHeroIdx(idx)}
                className={`h-1.5 transition-all ${heroIdx === idx ? 'w-6 bg-white' : 'w-1.5 bg-white/45 hover:bg-white/75'
                  }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2 — BEST SELLERS ASYMMETRIC COLLAGE (50% / 50%, curved BR)
         ===================================================================== */}
      <section className="max-w-[1440px] mx-auto px-2 sm:px-3 pt-2 sm:pt-3">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-1.5 home-editorial-band--collage">
          {/* LEFT 50%: Large Featured Landscape / Tall Image */}
          <Link
            to={
              bestSellers[0]
                ? `/collections/product/${encodeURIComponent(bestSellers[0].slug || bestSellers[0]._id)}`
                : '/collections'
            }
            className="group relative h-[34vh] min-h-[240px] max-h-[330px] sm:h-[38vh] sm:min-h-[260px] sm:max-h-[360px] lg:h-full lg:min-h-0 lg:max-h-none overflow-hidden bg-[#2E3338] block"
          >
            <img
              src={bestSellers[0]?.images?.[3] || bestSellers[0]?.images?.[0] || '/serviceImg/room.jpeg'}
              alt={bestSellers[0]?.name || 'Best Seller Carpet'}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/15" />
            <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-white/80">
                  {bestSellers[0]?.category?.name || 'SIGNATURE COLLECTION'}
                </p>
                <p className="text-sm sm:text-base font-bold uppercase tracking-[0.08em] text-white mt-0.5">
                  {bestSellers[0]?.name || 'CHARCOAL MODULAR CARPET TILE'}
                </p>
              </div>
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/70 bg-black/30 text-white transition group-hover:bg-white group-hover:text-[#24231F]">
                <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </Link>

          {/* RIGHT 50%: Dark Charcoal Heading Panel + 2 Vertical Images Below */}
          <div className="flex flex-col gap-1.5 lg:h-full lg:min-h-0">
            {/* Upper Charcoal Heading Panel */}
            <div className="bg-[#3E4753] text-white px-6 py-4 sm:px-8 sm:py-5 flex items-center justify-between gap-4 shrink-0">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-white/70">
                  EXPLORE OUR
                </p>
                <h2 className="mt-1 text-xl sm:text-2xl font-bold uppercase tracking-[0.06em]">
                  BEST SELLERS
                </h2>
              </div>
              <Link
                to="/collections"
                aria-label="Explore all best sellers"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/60 text-white hover:bg-white hover:text-[#24231F] transition"
              >
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Lower Two Vertical Panels */}
            <div className="grid grid-cols-2 gap-1.5 flex-1 min-h-0">
              {[bestSellers[1], bestSellers[2]].map((item, idx) => {
                const isOuterRight = idx === 1;
                const fallbackImg = idx === 0 ? '/serviceImg/woodenhall.jpeg' : '/serviceImg/company2.jpeg';
                return (
                  <Link
                    key={item?._id || idx}
                    to={
                      item
                        ? `/collections/product/${encodeURIComponent(item.slug || item._id)}`
                        : '/collections'
                    }
                    className={`group relative h-[28vh] min-h-[200px] max-h-[270px] sm:h-[32vh] sm:min-h-[220px] sm:max-h-[300px] lg:h-full lg:min-h-0 lg:max-h-none overflow-hidden bg-[#2E3338] block ${isOuterRight ? 'rounded-br-[64px] md:rounded-br-[80px]' : ''
                      }`}
                  >
                    <img
                      src={item?.images?.[0] || fallbackImg}
                      alt={item?.name || 'Featured Product'}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/10" />
                    <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[9px] uppercase tracking-[0.2em] text-white/75 truncate">
                          {item?.category?.name || 'COLLECTION'}
                        </p>
                        <p className="text-xs font-bold uppercase tracking-[0.06em] text-white truncate">
                          {item?.name || 'FEATURED FLOORING'}
                        </p>
                      </div>
                      <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/70 bg-black/30 text-white opacity-90 group-hover:bg-white group-hover:text-[#24231F] transition ${isOuterRight ? 'mr-3 sm:mr-4' : ''}`}>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 3 — FEATURED COLLABORATIONS / BRAND STORY (58% / 42% Split)
         ===================================================================== */}
      <section className="max-w-[1440px] mx-auto px-2 sm:px-3 pt-2 sm:pt-3">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-1.5 home-editorial-band">
          {/* LEFT 58% (7 cols): Full-Height Editorial Photo */}
          <div className="lg:col-span-7 home-editorial-media bg-[#2E3338]">
            <img
              src={projects[0]?.afterImages?.[0] || '/serviceImg/woodenhall2.jpeg'}
              alt="Krishna Carpet Featured Collaborations"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 hover:scale-103"
            />
          </div>

          {/* RIGHT 42% (5 cols): Muted Olive-Taupe Panel with Curved BR */}
          <div className="lg:col-span-5 bg-[#929082] text-white p-6 sm:p-8 lg:px-10 lg:py-7 flex flex-col justify-between gap-4 sm:gap-5 rounded-br-[64px] md:rounded-br-[88px]">
            <div className="space-y-2.5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-white/80">
                FEATURED PROJECT PARTNERSHIPS
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold uppercase tracking-[0.04em] leading-tight">
                CURATED COLLABORATIONS
              </h2>
              <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
                Partnering with architects, interior designers, and hospitality leaders since 2010 to source tailored carpets and architectural surfaces.
              </p>
            </div>

            {/* 3 Small Project Columns */}
            <div className="grid grid-cols-3 gap-3 sm:gap-4 border-t border-white/25 pt-4 text-[11px]">
              <div>
                <p className="font-bold uppercase tracking-[0.12em]">CORPORATE</p>
                <p className="mt-1 text-white/80 leading-snug">
                  Acoustic modular tiles for offices &amp; IT parks.
                </p>
              </div>
              <div>
                <p className="font-bold uppercase tracking-[0.12em]">HOSPITALITY</p>
                <p className="mt-1 text-white/80 leading-snug">
                  Woven Axminster &amp; plush suite broadloom.
                </p>
              </div>
              <div>
                <p className="font-bold uppercase tracking-[0.12em]">RESIDENTIAL</p>
                <p className="mt-1 text-white/80 leading-snug">
                  European oak, SPC &amp; hand-tufted rugs.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1 pr-3 sm:pr-4">
              <Link
                to="/portfolio"
                className="inline-flex items-center justify-center bg-white px-6 py-2.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#24231F] hover:bg-[#434D5B] hover:text-white transition"
              >
                EXPLORE PROJECTS
              </Link>
              <Link
                to="/portfolio"
                aria-label="View projects"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/70 text-white hover:bg-white hover:text-[#24231F] transition"
              >
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 4 — ROOM-BASED COLLECTIONS (4 Equal Cards in 1 Row)
         ===================================================================== */}
      <section className="max-w-[1440px] mx-auto px-2 sm:px-3 pt-2 sm:pt-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-1.5">
          {ROOM_CARDS.map((room, idx) => (
            <Link
              key={room.title}
              to={room.to}
              className={`group home-room-card bg-[#2E3338] block ${idx === 3 ? 'rounded-br-[48px]' : ''
                }`}
            >
              <img
                src={room.image}
                alt={room.title}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/15" />
              <div className="absolute inset-x-5 bottom-5 flex flex-col justify-end text-white space-y-1">
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/80">
                  {room.subtitle}
                </p>
                <h3 className="text-xl sm:text-2xl font-bold uppercase tracking-[0.05em]">
                  {room.title}
                </h3>
                <span className="inline-flex items-center gap-1.5 pt-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/90 group-hover:translate-x-1 transition">
                  VIEW ALL <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* =====================================================================
          SECTION 5 — SHOP BY STYLE (56% Photo Left / 44% Olive Panel Right)
         ===================================================================== */}
      <section className="max-w-[1440px] mx-auto px-2 sm:px-3 pt-2 sm:pt-3">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-1.5 home-editorial-band">
          {/* LEFT 56% */}
          <div className="lg:col-span-7 home-editorial-media bg-[#2E3338]">
            <AnimatePresence mode="wait">
              <motion.img
                key={activeStyle.key}
                src={activeStyle.image}
                alt={activeStyle.label}
                initial={{ opacity: 0, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45 }}
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
            </AnimatePresence>
          </div>

          {/* RIGHT 44% */}
          <div className="lg:col-span-5 bg-[#929082] text-white p-6 sm:p-8 lg:px-10 lg:py-7 flex flex-col justify-between gap-3.5 sm:gap-4 rounded-br-[64px] md:rounded-br-[88px]">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-white/80">
                SHOP BY
              </p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-bold uppercase tracking-[0.05em]">
                STYLE
              </h2>
            </div>

            <div className="space-y-1.5 border-y border-white/25 py-3.5">
              {STYLE_ITEMS.map((st, idx) => (
                <button
                  key={st.key}
                  type="button"
                  onClick={() => setStyleIdx(idx)}
                  className={`w-full flex items-center justify-between text-left py-1 text-xs sm:text-sm font-bold uppercase tracking-[0.14em] transition ${styleIdx === idx ? 'text-white' : 'text-white/55 hover:text-white/90'
                    }`}
                >
                  <span>{st.label}</span>
                  <ArrowRight
                    className={`w-4 h-4 transition-transform ${styleIdx === idx ? 'translate-x-1 opacity-100' : 'opacity-40'
                      }`}
                  />
                </button>
              ))}
            </div>

            <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
              {activeStyle.description}
            </p>

            <div>
              <Link
                to={activeStyle.to}
                className="inline-flex items-center gap-2 bg-white px-6 py-2.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#24231F] hover:bg-[#434D5B] hover:text-white transition"
              >
                SHOP COLLECTION
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 6 — PRET / FEATURED FLOORING (Reversed 44% Charcoal / 56% Photo)
         ===================================================================== */}
      <section className="max-w-[1440px] mx-auto px-2 sm:px-3 pt-2 sm:pt-3 pb-3">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-1.5 home-editorial-band">
          {/* LEFT 44%: Dark Charcoal Panel */}
          <div className="lg:col-span-5 bg-[#3E4753] text-white p-6 sm:p-8 lg:px-10 lg:py-7 flex flex-col justify-between gap-4 sm:gap-5">
            <div className="space-y-2.5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-white/70">
                EXPLORE
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold uppercase tracking-[0.06em]">
                PRET FLOORING
              </h2>
              <p className="text-xs sm:text-sm text-white/80 leading-relaxed max-w-md">
                Ready-to-supply SPC click-lock planks, commercial luxury vinyl, and modular carpet tiles engineered for rapid project turnarounds without compromising interior elegance.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 text-[10px] uppercase tracking-[0.16em] text-white/75">
              {categories.slice(6, 11).map((cat) => (
                <Link
                  key={cat._id || cat.slug}
                  to={`/collections/category/${encodeURIComponent(cat.slug)}`}
                  className="border border-white/25 px-3 py-1.5 hover:bg-white hover:text-[#24231F] transition"
                >
                  {cat.name}
                </Link>
              ))}
            </div>

            <div>
              <Link
                to="/collections/category/spc-flooring"
                className="inline-flex items-center gap-2 bg-white px-6 py-2.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#24231F] hover:bg-[#929082] hover:text-white transition"
              >
                EXPLORE PRET
              </Link>
            </div>
          </div>

          {/* RIGHT 56%: Large Lifestyle Photograph */}
          <div className="lg:col-span-7 home-editorial-media bg-[#2E3338]">
            <img
              src="/serviceImg/woodenhall1.jpeg"
              alt="PRET Flooring Collection"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 hover:scale-103"
            />
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 7 — LOWER EDITORIAL BANDS (DIRECTLY MATCHING COCOON SCREENSHOT)
         ===================================================================== */}
      <div className="bg-[#929082] pt-2 pb-10 space-y-3">
        <div className="max-w-[1440px] mx-auto px-2 sm:px-3 space-y-3">
          {/* 7A. DESIGN PHILOSOPHY (50% Photo + 50% #434D5B Slate Panel) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 home-editorial-band">
            <div className="home-editorial-media bg-[#2E3338]">
              <img
                src="/productImg/hand tufted.jpeg"
                alt="Krishna Carpet Design Philosophy"
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 rounded-full bg-[#24231F]/65 backdrop-blur-xs px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-white hover:bg-white hover:text-[#24231F] transition"
                >
                  <Play className="w-3 h-3 fill-current" /> OUR STORY
                </Link>
              </div>
            </div>

            <div className="bg-[#434D5B] text-white p-6 sm:p-8 lg:px-10 lg:py-7 flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/75">
                  DESIGN
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold uppercase tracking-[0.06em]">
                  PHILOSOPHY
                </h2>
                <p className="text-xs sm:text-sm text-white/80 leading-relaxed max-w-lg">
                  At Krishna Enterprises, we believe every interior starts from the ground up — sourcing durable carpets and architectural flooring that balance form, acoustics, and everyday living.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3 sm:gap-4 border-t border-white/20 pt-4 text-[10px] sm:text-[11px]">
                <div>
                  <p className="font-bold uppercase tracking-[0.12em]">ORIGINALITY FIRST</p>
                  <p className="mt-1 text-white/75">Thoughtfully curated surfaces, never generic stock.</p>
                </div>
                <div>
                  <p className="font-bold uppercase tracking-[0.12em]">TRUSTED SOURCING</p>
                  <p className="mt-1 text-white/75">Active in the flooring trade since 1 Feb 2010.</p>
                </div>
                <div>
                  <p className="font-bold uppercase tracking-[0.12em]">SHAPED AROUND YOU</p>
                  <p className="mt-1 text-white/75">Physical swatches &amp; sizing guidance for every room.</p>
                </div>
              </div>
            </div>
          </div>

          {/* 7B. GET FREE CONSULTATION BANNER (#434D5B with Curved TR) */}
          <div className="bg-[#434D5B] text-white px-7 py-6 sm:px-10 sm:py-8 rounded-tr-[48px] md:rounded-tr-[64px] flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/75">
                NEED HELP?
              </p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-bold uppercase tracking-[0.05em]">
                GET FREE CONSULTATION
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-semibold">Krishna Carpet Advisory</p>
                <p className="text-[11px] text-white/70">
                  {businessContact.cityLabel} · {businessContact.phoneDisplay}
                </p>
              </div>
              <div className="h-11 w-11 rounded-full border-2 border-white/70 bg-[#929082] flex items-center justify-center text-xs font-bold uppercase">
                KC
              </div>
              <button
                type="button"
                onClick={() => dispatch(openLeadPopup({ sourcePage: '/' }))}
                className="bg-white px-6 py-2.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#24231F] hover:bg-[#929082] hover:text-white transition"
              >
                TALK TO OUR EXPERT
              </button>
            </div>
          </div>

          {/* 7C. CUSTOMER TESTIMONIALS (3 White Cards with Selective Top Curves) */}
          <div className="pt-3 pb-1 space-y-4">
            <div className="flex items-end justify-between px-2 text-white">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/80">
                  CUSTOMER
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold uppercase tracking-[0.05em]">
                  TESTIMONIALS
                </h2>
              </div>
              <div className="hidden sm:flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/25 text-white">
                  <ChevronLeft className="w-4 h-4" />
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#24231F]">
                  <ChevronRight className="w-4 h-4" />
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-1.5">
              {TESTIMONIALS.map((item, idx) => (
                <div
                  key={item.name}
                  className={`bg-white text-[#24231F] p-6 sm:p-7 flex flex-col justify-between min-h-[210px] sm:min-h-[230px] ${idx === 0
                    ? 'rounded-tl-[36px]'
                    : idx === 1
                      ? 'rounded-tr-[36px]'
                      : 'rounded-tl-[36px]'
                    }`}
                >
                  <div className="border-b border-[#E4E0D6] pb-3 mb-3.5">
                    <p className="text-xs font-bold uppercase tracking-[0.12em]">{item.name}</p>
                    <p className="text-[10px] uppercase tracking-[0.14em] text-[#77746D] mt-0.5">
                      {item.role}
                    </p>
                  </div>
                  <p className="text-xs sm:text-sm text-[#4A4942] leading-relaxed">{item.quote}</p>
                </div>
              ))}
            </div>
          </div>

          {/* 7D. BEFORE & AFTER INTERIOR TRANSFORMATION */}
          <div className="home-transformation-band bg-[#F7F5EF] overflow-hidden">
            <BeforeAfterGallery />
          </div>

          {/* 7E. RECOGNIZED WITH AWARDS & CERTIFICATIONS (50% Photo + 50% #434D5B Curved TR) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 home-editorial-band--compact">
            <div className="home-editorial-media bg-white">
              <img
                src="/serviceImg/company.jpeg"
                alt="Krishna Enterprises Credentials"
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
            </div>
            <div className="bg-[#434D5B] text-white p-6 sm:p-8 lg:px-10 lg:py-7 rounded-tr-[48px] md:rounded-tr-[64px] flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/75">
                  RECOGNIZED WITH
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold uppercase tracking-[0.05em]">
                  QUALITY &amp; CERTIFICATIONS
                </h2>
                <p className="text-sm font-semibold text-white">
                  16+ Years of Verified Flooring Supply Across India
                </p>
                <p className="text-xs text-white/80 leading-relaxed max-w-md">
                  Registered GST proprietorship (07CMEPT6862R1ZY) active since February 2010, supplying EN 13501-1 fire-rated carpets, E0/CARB-compliant timber, and commercial-grade SPC &amp; vinyl.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-[11px] uppercase tracking-[0.18em] text-white/75 border-t border-white/20 pt-4">
                <span>EST. 2010</span>
                <span>·</span>
                <span>EN 13501-1 RATED</span>
                <span>·</span>
                <span>GST VERIFIED</span>
              </div>
            </div>
          </div>

          {/* 7F. OUR BLOGS / JOURNAL (50% Photo + 50% White Curved BR) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 home-editorial-band--compact">
            <div className="home-editorial-media bg-[#2E3338]">
              <img
                src={activeBlog.image}
                alt={activeBlog.title}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
            </div>
            <div className="bg-white text-[#24231F] p-6 sm:p-8 lg:px-10 lg:py-7 rounded-br-[48px] md:rounded-br-[64px] flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#77746D]">
                  OUR
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold uppercase tracking-[0.05em]">
                  BLOGS &amp; GUIDES
                </h2>
                <p className="text-sm sm:text-base font-semibold text-[#24231F] leading-snug">
                  {activeBlog.title}
                </p>
                <p className="text-xs text-[#77746D] leading-relaxed">{activeBlog.excerpt}</p>
                <Link
                  to={activeBlog.to}
                  className="inline-block text-xs font-bold underline underline-offset-4 text-[#24231F] hover:text-[#434D5B]"
                >
                  Read More
                </Link>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous article"
                  onClick={() => setBlogIdx((i) => (i - 1 + BLOG_POSTS.length) % BLOG_POSTS.length)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#24231F] text-white hover:bg-[#434D5B] transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next article"
                  onClick={() => setBlogIdx((i) => (i + 1) % BLOG_POSTS.length)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#24231F] text-white hover:bg-[#434D5B] transition"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* 7G. STORIES IN THE MEDIA & PRESS (Reversed: 50% White Curved BL + 50% Photo) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 home-editorial-band--compact">
            <div className="bg-white text-[#24231F] p-6 sm:p-8 lg:px-10 lg:py-7 rounded-bl-[48px] md:rounded-bl-[64px] flex flex-col justify-center gap-4 order-2 lg:order-1">
              <div className="space-y-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#77746D]">
                  STORIES IN THE
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold uppercase tracking-[0.05em]">
                  MEDIA &amp; SHOWCASE
                </h2>
                <p className="text-sm font-semibold text-[#24231F]">
                  Featured Across Residential, Corporate &amp; Hospitality Interiors
                </p>
                <p className="text-xs text-[#77746D] leading-relaxed">
                  Explore our portfolio of completed carpet tile fit-outs, engineered timber residences, boutique hotel corridors, and rooftop turf transformations across Delhi NCR and India.
                </p>
                <Link
                  to="/portfolio"
                  className="inline-block text-xs font-bold underline underline-offset-4 text-[#24231F] hover:text-[#434D5B]"
                >
                  Read More
                </Link>
              </div>
            </div>
            <div className="home-editorial-media bg-[#2E3338] order-1 lg:order-2">
              <img
                src="/productImg/Axminister Carpet 4.jpeg"
                alt="Krishna Carpet Media & Showcase"
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
