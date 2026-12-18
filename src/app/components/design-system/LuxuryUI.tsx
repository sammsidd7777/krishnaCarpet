import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { motion } from 'motion/react';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { businessContact } from '../../../config/businessContact';

export const COCOON_TOKENS = {
  ivory: '#F7F5EF',
  olive: '#929082',
  slate: '#434D5B',
  charcoal: '#3E4753',
  ink: '#24231F',
  muted: '#77746D',
  white: '#FFFFFF',
  border: '#E4E0D6',
};

const CATEGORY_FALLBACK_IMAGES: Record<string, string> = {
  'carpet-tiles': '/serviceImg/company1.jpeg',
  'wall-to-wall-carpets': '/serviceImg/room1.jpeg',
  'office-carpets': '/serviceImg/company2.jpeg',
  'commercial-carpets': '/productImg/Axminister Carpet 2.jpeg',
  'designer-carpets': '/productImg/hand tufted.jpeg',
  'bedroom-carpets': '/serviceImg/room2.jpeg',
  'vinyl-flooring': '/serviceImg/woodenhall.jpeg',
  'wooden-flooring': '/serviceImg/woodenhall1.jpeg',
  'spc-flooring': '/serviceImg/woodenhall2.jpeg',
  'pvc-flooring': '/serviceImg/company.jpeg',
  'laminate-flooring': '/serviceImg/woodenhall1.jpeg',
  'artificial-grass': '/serviceImg/room.jpeg',
};

export function getCategoryFallbackImage(slug?: string, group?: string): string {
  const key = String(slug || '').trim().toLowerCase();
  if (key && CATEGORY_FALLBACK_IMAGES[key]) {
    return CATEGORY_FALLBACK_IMAGES[key];
  }
  if (String(group || '').toLowerCase() === 'flooring') {
    return '/serviceImg/woodenhall1.jpeg';
  }
  return '/serviceImg/company1.jpeg';
}

export function Breadcrumbs({
  items,
  dark = false,
}: {
  items: { label: string; to?: string }[];
  dark?: boolean;
}) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={`flex flex-wrap items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] ${
        dark ? 'text-white/75' : 'text-[#77746D]'
      }`}
    >
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <span key={idx} className="inline-flex items-center gap-2">
            {idx > 0 && <ChevronRight className="w-3 h-3 opacity-55" />}
            {item.to && !isLast ? (
              <Link
                to={item.to}
                className={`transition ${dark ? 'hover:text-white' : 'hover:text-[#24231F]'}`}
              >
                {item.label}
              </Link>
            ) : (
              <span className={dark ? 'text-white' : 'text-[#24231F]'}>{item.label}</span>
            )}
          </span>
        );
      })}
    </nav>
  );
}

export function EditorialHero({
  eyebrow,
  title,
  description,
  breadcrumbs,
  backgroundImage,
  rightContent,
  topRightAction,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  breadcrumbs?: { label: string; to?: string }[];
  backgroundImage?: string;
  rightContent?: ReactNode;
  topRightAction?: ReactNode;
}) {
  return (
    <section className="relative bg-[#23272D] text-white min-h-[34vh] sm:min-h-[38vh] lg:h-[42vh] lg:min-h-[340px] lg:max-h-[45vh] flex flex-col justify-between overflow-hidden rounded-br-[64px] md:rounded-br-[88px]">
      {backgroundImage && (
        <img
          src={backgroundImage}
          alt={title}
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-[#141619]/88 via-[#141619]/48 to-[#141619]/35" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#141619]/65 via-[#141619]/20 to-transparent" />

      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-6 sm:px-10 pt-7 sm:pt-9 flex flex-wrap items-center justify-between gap-4">
        <div>
          {breadcrumbs && breadcrumbs.length > 0 && <Breadcrumbs items={breadcrumbs} dark />}
        </div>
        {topRightAction && <div className="shrink-0">{topRightAction}</div>}
      </div>

      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-6 sm:px-10 pt-8 pb-9 sm:pb-11 md:pb-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 md:pr-10 lg:pr-14">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-2.5 max-w-2xl"
          >
            {eyebrow && (
              <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-white/75">
                {eyebrow}
              </p>
            )}
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold uppercase tracking-[0.04em] leading-[1.06] text-white">
              {title}
            </h1>
            {description && (
              <p className="text-xs sm:text-sm text-white/85 leading-relaxed max-w-xl">
                {description}
              </p>
            )}
          </motion.div>
          {rightContent && <div className="shrink-0">{rightContent}</div>}
        </div>
      </div>
    </section>
  );
}

// Keep PageHeader alias for backward compatibility
export const PageHeader = EditorialHero;

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  dark = false,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  dark?: boolean;
}) {
  return (
    <div
      className={`space-y-2 ${
        align === 'center' ? 'text-center mx-auto max-w-2xl' : 'max-w-2xl'
      }`}
    >
      {eyebrow && (
        <p
          className={`text-[10px] font-semibold uppercase tracking-[0.26em] ${
            dark ? 'text-white/75' : 'text-[#77746D]'
          }`}
        >
          {eyebrow}
        </p>
      )}
      <h2
        className={`text-2xl sm:text-3xl md:text-4xl font-bold uppercase tracking-[0.05em] leading-tight ${
          dark ? 'text-white' : 'text-[#24231F]'
        }`}
      >
        {title}
      </h2>
      {description && (
        <p
          className={`text-xs sm:text-sm leading-relaxed ${
            dark ? 'text-white/80' : 'text-[#5C5952]'
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}

export function ConsultationBanner({ onOpenQuote }: { onOpenQuote: () => void }) {
  return (
    <section className="max-w-[1440px] mx-auto px-2 sm:px-3 py-3">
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
            onClick={onOpenQuote}
            className="bg-white px-6 py-2.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#24231F] hover:bg-[#929082] hover:text-white transition"
          >
            TALK TO OUR EXPERT
          </button>
        </div>
      </div>
    </section>
  );
}

export function CategoryCard({
  category,
  curved = false,
}: {
  category: {
    _id?: string;
    name: string;
    slug: string;
    group?: string;
    subtitle?: string;
    description?: string;
    coverImage?: string;
    image?: string;
    productCount?: number;
  };
  curved?: boolean;
}) {
  const cover =
    category.coverImage ||
    category.image ||
    getCategoryFallbackImage(category.slug, category.group);
  const count = category.productCount ?? 0;

  return (
    <Link
      to={`/collections/category/${encodeURIComponent(category.slug)}`}
      className={`group relative block h-[320px] sm:h-[360px] lg:h-[44vh] lg:min-h-[340px] lg:max-h-[440px] overflow-hidden bg-[#2E3338] ${
        curved ? 'rounded-br-[56px] md:rounded-br-[76px]' : ''
      }`}
    >
      <img
        src={cover}
        alt={category.name}
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/28 to-black/15" />

      <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
        {category.group ? (
          <span className="bg-black/45 backdrop-blur-xs px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.22em] text-white/90">
            {category.group}
          </span>
        ) : (
          <span />
        )}
        {count > 0 && (
          <span className="bg-[#F7F5EF]/92 backdrop-blur-xs px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.18em] text-[#24231F]">
            {String(count).padStart(2, '0')} {count === 1 ? 'PIECE' : 'PIECES'}
          </span>
        )}
      </div>

      <div
        className={`absolute inset-x-5 bottom-5 flex items-end justify-between gap-3 text-white ${
          curved ? 'pr-4 sm:pr-6' : ''
        }`}
      >
        <div className="space-y-1 min-w-0">
          <h3 className="text-xl sm:text-2xl font-bold uppercase tracking-[0.05em] leading-snug truncate">
            {category.name}
          </h3>
          {(category.subtitle || category.description) && (
            <p className="text-[11px] text-white/80 line-clamp-2 leading-relaxed max-w-sm">
              {category.subtitle || category.description}
            </p>
          )}
          <span className="inline-flex items-center gap-1.5 pt-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-white/95">
            EXPLORE COLLECTION{' '}
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
          </span>
        </div>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/70 bg-black/25 text-white group-hover:bg-white group-hover:text-[#24231F] transition">
          <ArrowRight className="w-4 h-4" />
        </span>
      </div>
    </Link>
  );
}

export function ProductCard({
  product,
  categoryName,
  onEnquire,
}: {
  product: any;
  categoryName?: string;
  onEnquire: () => void;
}) {
  const detailUrl = `/collections/product/${encodeURIComponent(product.slug || product._id)}`;

  const primaryImg: string =
    product.images?.[0] || product.roomImages?.[0] || product.textureImages?.[0] || '';

  // Resolve an authentic secondary view from actual DB/Cloudinary arrays without duplicating primaryImg
  const secondaryCandidate = resolveSecondaryImage(product, primaryImg);

  // Count distinct available gallery views
  const totalViews = countProductViews(product);

  // Build up to 3 authentic specification lines from real database fields only
  const specEntries = buildProductSpecEntries(product);

  const overlayLabel = product.subcategory || product.pattern || (product.isFeatured ? 'Featured' : '');
  const categoryLabel = categoryName || product.category?.name || product.subcategory || 'Collection';
  const summaryText = product.shortDescription || product.description || '';

  return (
    <article className="group flex h-full flex-col">
      {/* Large Editorial Product Photograph (Consistent 4:5 Gallery Aspect Ratio) */}
      <Link
        to={detailUrl}
        className="relative aspect-[4/5] w-full overflow-hidden bg-[#EAE6DC] block"
      >
        {primaryImg ? (
          <img
            src={primaryImg}
            alt={product.name}
            loading="lazy"
            className={`absolute inset-0 h-full w-full object-cover object-center transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              secondaryCandidate
                ? 'group-hover:opacity-0 group-hover:scale-[1.03]'
                : 'group-hover:scale-[1.045]'
            }`}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-[10px] uppercase tracking-[0.2em] text-[#77746D]">
            {product.name}
          </div>
        )}

        {secondaryCandidate && (
          <img
            src={secondaryCandidate.src}
            alt={`${product.name} — ${secondaryCandidate.label}`}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover object-center opacity-0 scale-100 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-100 group-hover:scale-[1.045]"
          />
        )}

        {/* Subtle editorial hover shade */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/50 via-black/15 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

        {/* Minimal Product Label Overlay */}
        {overlayLabel && (
          <span className="pointer-events-none absolute top-3.5 left-3.5 bg-[#F7F5EF]/92 backdrop-blur-xs px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.22em] text-[#24231F]">
            {overlayLabel}
          </span>
        )}

        {/* Subtle Hover View Indicator */}
        <div className="pointer-events-none absolute inset-x-3.5 bottom-3.5 flex items-center justify-between gap-2 text-[9px] font-semibold uppercase tracking-[0.2em] text-white opacity-0 translate-y-1 transition-all duration-500 group-hover:opacity-100 group-hover:translate-y-0">
          <span>{secondaryCandidate ? secondaryCandidate.label : 'View Specification'}</span>
          {totalViews > 1 && <span className="text-white/85">{totalViews} Views</span>}
        </div>
      </Link>

      {/* Editorial Product Details & Specifications */}
      <div className="pt-4 flex flex-1 flex-col justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#77746D]">
            <span className="truncate">{categoryLabel}</span>
            {product.sku && <span className="shrink-0 text-[#8A867E]">{product.sku}</span>}
          </div>

          <Link to={detailUrl} className="block">
            <h3 className="text-[15px] sm:text-base font-bold uppercase tracking-[0.04em] text-[#24231F] group-hover:text-[#434D5B] transition-colors leading-snug">
              {product.name}
            </h3>
          </Link>

          {summaryText && (
            <p className="text-xs text-[#5C5952] line-clamp-2 leading-relaxed">
              {summaryText}
            </p>
          )}
        </div>

        <div className="space-y-3">
          {specEntries.length > 0 && (
            <dl className="border-t border-[#DFDBD0] pt-2.5 space-y-1.5 text-[11px]">
              {specEntries.map((spec) => (
                <div key={spec.label} className="flex items-baseline justify-between gap-3">
                  <dt className="text-[10px] uppercase tracking-[0.16em] text-[#77746D] shrink-0">
                    {spec.label}
                  </dt>
                  <dd className="text-[#24231F] font-medium text-right truncate">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}

          <div className="pt-3 border-t border-[#DFDBD0] flex items-center justify-between gap-3">
            <Link
              to={detailUrl}
              className="group/link inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] text-[#24231F] hover:text-[#434D5B] transition"
            >
              <span>View Details</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover/link:translate-x-1" />
            </Link>

            <button
              type="button"
              onClick={onEnquire}
              className="inline-flex items-center justify-center border border-[#24231F] bg-transparent px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#24231F] hover:bg-[#24231F] hover:text-[#F7F5EF] transition"
            >
              Request Quote
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

function resolveSecondaryImage(
  product: any,
  primaryImg: string
): { src: string; label: string } | null {
  const candidates: { src?: string; label: string }[] = [
    { src: product?.roomImages?.[0], label: 'Interior View' },
    { src: product?.images?.[3], label: 'Interior View' },
    { src: product?.textureImages?.[0], label: 'Texture Detail' },
    { src: product?.images?.[1], label: 'Close-Up View' },
    { src: product?.images?.[2], label: 'Pattern Detail' },
  ];

  for (const item of candidates) {
    if (item.src && item.src !== primaryImg) {
      return { src: item.src, label: item.label };
    }
  }
  return null;
}

function countProductViews(product: any): number {
  const seen = new Set<string>();
  const lists = [product?.images, product?.roomImages, product?.textureImages];
  for (const list of lists) {
    if (Array.isArray(list)) {
      for (const src of list) {
        if (src) seen.add(src);
      }
    }
  }
  return seen.size;
}

function buildProductSpecEntries(product: any): { label: string; value: string }[] {
  const entries: { label: string; value: string }[] = [];
  const usedLabels = new Set<string>();

  const pushSpec = (label: string, value?: string) => {
    const clean = String(value || '').trim();
    const key = label.toLowerCase();
    if (!clean || usedLabels.has(key) || entries.length >= 3) return;
    usedLabels.add(key);
    entries.push({ label, value: clean });
  };

  pushSpec('Material', product?.material);

  if (product?.tileSize) {
    pushSpec('Tile Size', product.tileSize);
  } else if (product?.rollWidth) {
    pushSpec('Roll Width', product.rollWidth);
  } else if (Array.isArray(product?.availableSizes) && product.availableSizes[0]) {
    pushSpec('Dimensions', product.availableSizes[0]);
  } else if (product?.width && product?.length) {
    pushSpec('Dimensions', `${product.width} × ${product.length}`);
  }

  if (Array.isArray(product?.thickness) && product.thickness[0]) {
    pushSpec('Thickness', product.thickness[0]);
  }

  pushSpec('Colour', product?.color);

  if (entries.length < 3 && Array.isArray(product?.specifications)) {
    for (const s of product.specifications) {
      if (s?.label && s?.value) {
        pushSpec(s.label, `${s.value}${s.unit ? ` ${s.unit}` : ''}`);
      }
    }
  }

  return entries;
}
