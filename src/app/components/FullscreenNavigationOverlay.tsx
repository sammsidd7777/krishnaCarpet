import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { Mail, Phone, Search, X } from 'lucide-react';
import brandLogo from '../../assets/krishna-logo.png';
import {
  useGetPublicCategoriesQuery,
  useGetPublicProjectsQuery,
} from '../../store/api/baseApi';
import { useAppDispatch } from '../../store';
import { openLeadPopup, openMeasurementModal } from '../../store/slices/uiSlice';
import { businessContact, createPhoneHref } from '../../config/businessContact';

/**
 * Uniform 8-value elliptical CSS border-radius template (`px`) and 4-value `inset(%)`
 * clip-path template so Framer Motion interpolates every corner smoothly mid-flight
 * with zero snapping or class switching.
 */
interface NavShapeConfig {
  /** Desktop 8-value elliptical border-radius: "tlX trX brX blX / tlY trY brY blY" */
  desktopRadius: string;
  /** Compact mobile/tablet 8-value elliptical border-radius */
  mobileRadius: string;
  /** Directional subtle clip-path reveal on incoming editorial photo */
  enterClip: string;
  /** Transform origin that complements the active corner curvature */
  focalOrigin: string;
  /** Safe bottom-left & bottom-right caption insets (px) so deep bottom curves never clip text */
  captionPadLeft: number;
  captionPadRight: number;
}

interface NavMenuItem {
  id: string;
  label: string;
  to: string;
  image: string;
  caption: string;
  shape: NavShapeConfig;
}

const SHAPE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function normalizeImageUrl(src: string): string {
  if (!src) return '';
  try {
    return encodeURI(decodeURI(src));
  } catch {
    return encodeURI(src);
  }
}

export function FullscreenNavigationOverlay({
  open,
  onClose,
  onOpenSearch,
}: {
  open: boolean;
  onClose: () => void;
  onOpenSearch: () => void;
}) {
  const location = useLocation();
  const dispatch = useAppDispatch();
  const preloadedImagesRef = useRef<Map<string, HTMLImageElement>>(new Map());

  const { data: catRes } = useGetPublicCategoriesQuery();
  const { data: projRes } = useGetPublicProjectsQuery();

  const categories: any[] = useMemo(
    () => (Array.isArray(catRes?.data) ? catRes.data : []),
    [catRes]
  );
  const projects: any[] = useMemo(
    () => (Array.isArray(projRes?.data) ? projRes.data : []),
    [projRes]
  );

  const findCatImg = (slug: string, fallback: string) => {
    const found = categories.find((c) => c.slug === slug);
    return normalizeImageUrl(found?.coverImage || found?.image || fallback);
  };

  const menuItems: NavMenuItem[] = useMemo(
    () => [
      {
        id: 'home',
        label: 'Home',
        to: '/',
        image: normalizeImageUrl('/serviceImg/woodenhall1.jpeg'),
        caption: 'Luxury Carpets & Architectural Flooring',
        // Rounded top-right sweeping architectural arch
        shape: {
          desktopRadius: '0px 255px 0px 0px / 0px 215px 0px 0px',
          mobileRadius: '0px 88px 0px 0px / 0px 74px 0px 0px',
          enterClip: 'inset(3% 0% 2% 2%)',
          focalOrigin: '35% 60%',
          captionPadLeft: 28,
          captionPadRight: 32,
        },
      },
      {
        id: 'collections',
        label: 'Collections',
        to: '/collections',
        image: findCatImg('designer-carpets', '/productImg/Axminister Carpet 2.jpeg'),
        caption: 'Curated Carpet & Flooring Catalogue',
        // Rounded bottom-right editorial curve
        shape: {
          desktopRadius: '0px 0px 255px 0px / 0px 0px 220px 0px',
          mobileRadius: '0px 0px 88px 0px / 0px 0px 76px 0px',
          enterClip: 'inset(2% 0% 3% 2%)',
          focalOrigin: '35% 40%',
          captionPadLeft: 28,
          captionPadRight: 148,
        },
      },
      {
        id: 'carpet',
        label: 'Carpet',
        to: '/collections/category/wall-to-wall-carpets',
        image: findCatImg('wall-to-wall-carpets', '/serviceImg/room1.jpeg'),
        caption: 'Plush Wall-to-Wall & Broadloom Carpets',
        // Asymmetric diagonal leaf: rounded top-left & bottom-right corners
        shape: {
          desktopRadius: '215px 0px 235px 0px / 180px 0px 210px 0px',
          mobileRadius: '76px 0px 82px 0px / 64px 0px 72px 0px',
          enterClip: 'inset(3% 2% 3% 0%)',
          focalOrigin: '50% 50%',
          captionPadLeft: 28,
          captionPadRight: 140,
        },
      },
      {
        id: 'carpet-tiles',
        label: 'Carpet Tiles',
        to: '/collections/category/carpet-tiles',
        image: findCatImg('carpet-tiles', '/serviceImg/company1.jpeg'),
        caption: 'Acoustic Modular Commercial Carpet Tiles',
        // Rounded bottom-left architectural curve
        shape: {
          desktopRadius: '0px 0px 0px 260px / 0px 0px 0px 220px',
          mobileRadius: '0px 0px 0px 88px / 0px 0px 0px 76px',
          enterClip: 'inset(2% 2% 3% 0%)',
          focalOrigin: '65% 40%',
          captionPadLeft: 148,
          captionPadRight: 28,
        },
      },
      {
        id: 'flooring',
        label: 'Flooring',
        to: '/collections/category/wooden-flooring',
        image: findCatImg('wooden-flooring', '/serviceImg/woodenhall.jpeg'),
        caption: 'European Engineered Wood & Hardwood',
        // Reverse diagonal: rounded top-right & bottom-left corners
        shape: {
          desktopRadius: '0px 230px 0px 215px / 0px 195px 0px 230px',
          mobileRadius: '0px 80px 0px 74px / 0px 68px 0px 78px',
          enterClip: 'inset(3% 0% 3% 0%)',
          focalOrigin: '50% 50%',
          captionPadLeft: 142,
          captionPadRight: 28,
        },
      },
      {
        id: 'spc-vinyl',
        label: 'SPC & Vinyl',
        to: '/collections/category/spc-flooring',
        image: findCatImg('spc-flooring', '/serviceImg/woodenhall2.jpeg'),
        caption: 'Waterproof Rigid-Core SPC & Luxury Vinyl',
        // Opposing editorial arch: tall top-left & sculpted bottom-right corners
        shape: {
          desktopRadius: '245px 0px 195px 0px / 260px 0px 175px 0px',
          mobileRadius: '84px 0px 70px 0px / 86px 0px 62px 0px',
          enterClip: 'inset(0% 3% 3% 1%)',
          focalOrigin: '55% 55%',
          captionPadLeft: 28,
          captionPadRight: 126,
        },
      },
      {
        id: 'projects',
        label: 'Projects',
        to: '/portfolio',
        image: normalizeImageUrl(projects[0]?.afterImages?.[0] || '/serviceImg/company2.jpeg'),
        caption: 'Completed Corporate, Hotel & Residential Spaces',
        // Monolithic rounded top-left corner
        shape: {
          desktopRadius: '265px 0px 0px 0px / 225px 0px 0px 0px',
          mobileRadius: '90px 0px 0px 0px / 78px 0px 0px 0px',
          enterClip: 'inset(3% 2% 0% 2%)',
          focalOrigin: '60% 60%',
          captionPadLeft: 28,
          captionPadRight: 32,
        },
      },
      {
        id: 'visualizer',
        label: 'Room Visualizer',
        to: '/visualize',
        image: normalizeImageUrl('/serviceImg/room2.jpeg'),
        caption: 'Preview Carpets Inside Your Own Room',
        // Asymmetric arched portal: gentle top-left + sweeping top-right dome
        shape: {
          desktopRadius: '145px 265px 0px 0px / 135px 245px 0px 0px',
          mobileRadius: '54px 90px 0px 0px / 50px 82px 0px 0px',
          enterClip: 'inset(4% 1% 0% 1%)',
          focalOrigin: '50% 65%',
          captionPadLeft: 28,
          captionPadRight: 32,
        },
      },
      {
        id: 'calculator',
        label: 'Area Calculator',
        to: '/carpet-calculator',
        image: normalizeImageUrl('/productImg/Tile Carpet 2.jpeg'),
        caption: 'Estimate Exact Carpet Area & Wastage',
        // Sculpted bottom-left & top-right asymmetric S-curve
        shape: {
          desktopRadius: '0px 185px 0px 255px / 0px 225px 0px 190px',
          mobileRadius: '0px 68px 0px 88px / 0px 78px 0px 66px',
          enterClip: 'inset(2% 1% 3% 1%)',
          focalOrigin: '55% 45%',
          captionPadLeft: 146,
          captionPadRight: 28,
        },
      },
      {
        id: 'services',
        label: 'Services',
        to: '/services',
        image: normalizeImageUrl('/serviceImg/company.jpeg'),
        caption: 'Sourcing, Swatches, Sizing & Coordination',
        // Rounded top-right & bottom-right architectural D-contour
        shape: {
          desktopRadius: '0px 230px 230px 0px / 0px 205px 240px 0px',
          mobileRadius: '0px 80px 80px 0px / 0px 72px 82px 0px',
          enterClip: 'inset(2% 3% 2% 0%)',
          focalOrigin: '35% 50%',
          captionPadLeft: 28,
          captionPadRight: 142,
        },
      },
      {
        id: 'about',
        label: 'About Us',
        to: '/about',
        image: normalizeImageUrl('/productImg/hand tufted.jpeg'),
        caption: 'Krishna Enterprises · Est. 1 February 2010',
        // Asymmetric organic curved 4-corner silhouette
        shape: {
          desktopRadius: '235px 68px 250px 44px / 180px 76px 215px 52px',
          mobileRadius: '82px 26px 88px 18px / 64px 28px 76px 20px',
          enterClip: 'inset(2% 2% 2% 2%)',
          focalOrigin: '50% 50%',
          captionPadLeft: 56,
          captionPadRight: 144,
        },
      },
      {
        id: 'contact',
        label: 'Contact Us',
        to: '/contact',
        image: normalizeImageUrl('/serviceImg/room.jpeg'),
        caption: `${businessContact.shortAddress} · ${businessContact.phoneDisplay}`,
        // Inverted asymmetric corner composition
        shape: {
          desktopRadius: '52px 250px 58px 235px / 60px 215px 66px 195px',
          mobileRadius: '20px 86px 24px 84px / 22px 74px 26px 68px',
          enterClip: 'inset(3% 1% 2% 1%)',
          focalOrigin: '50% 48%',
          captionPadLeft: 142,
          captionPadRight: 60,
        },
      },
    ],
    [categories, projects]
  );

  // Determine initial active item from current route (most specific path match first)
  const routeDefaultId = useMemo(() => {
    const sortedBySpecificity = [...menuItems].sort((a, b) => b.to.length - a.to.length);
    const match = sortedBySpecificity.find((item) =>
      item.to === '/' ? location.pathname === '/' : location.pathname.startsWith(item.to)
    );
    return match?.id || 'home';
  }, [location.pathname, menuItems]);

  const [activeId, setActiveId] = useState<string>(routeDefaultId);

  useEffect(() => {
    if (open) {
      setActiveId(routeDefaultId);
    }
  }, [open, routeDefaultId]);

  // Eagerly preload and decode all menu photographs & retain bitmap references to prevent flicker
  useEffect(() => {
    const cache = preloadedImagesRef.current;
    menuItems.forEach((item) => {
      if (!item.image || cache.has(item.image)) return;
      const img = new Image();
      img.decoding = 'async';
      img.src = item.image;
      img.decode?.().catch(() => {
        // Ignore decode errors on non-cached or unsupported formats; src load still proceeds
      });
      cache.set(item.image, img);
    });
  }, [menuItems]);

  // Lock background page scroll & listen for Escape while open
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const activeItem = menuItems.find((m) => m.id === activeId) || menuItems[0];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Full-screen navigation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: SHAPE_EASE }}
          className="fixed inset-0 z-[100] w-screen h-screen flex flex-col text-white overflow-hidden"
          style={{
            background:
              'linear-gradient(130deg, #172039 0%, #263253 34%, #1A2440 58%, #293556 100%)',
          }}
        >
          {/* Top Header Inside Overlay */}
          <div className="shrink-0 w-full max-w-[1440px] mx-auto px-6 sm:px-10 h-16 md:h-20 grid grid-cols-3 items-center">
            {/* Top-Left: Large Thin X Close Button */}
            <div className="flex items-center">
              <motion.button
                type="button"
                onClick={onClose}
                aria-label="Close navigation menu"
                whileHover={{ rotate: 90, scale: 1.08 }}
                whileTap={{ scale: 0.94 }}
                transition={{ duration: 0.2 }}
                className="p-2 text-white/90 hover:text-white"
              >
                <X className="w-7 h-7 stroke-[1.35]" />
              </motion.button>
            </div>

            {/* Top-Center: Krishna Carpet Logo */}
            <div className="flex justify-center">
              <Link to="/" onClick={onClose} aria-label="Krishna Carpet Home">
                <img
                  src={brandLogo}
                  alt="Krishna Carpet"
                  className="h-9 sm:h-10 w-auto object-contain brightness-0 invert"
                />
              </Link>
            </div>

            {/* Top-Right: Utility Pills & Icons */}
            <div className="flex items-center justify-end gap-3 sm:gap-4">
              <Link
                to="/collections/category/spc-flooring"
                onClick={onClose}
                className="hidden sm:inline-flex items-center rounded-full border border-white/60 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white hover:bg-white hover:text-[#172039] transition"
              >
                PRET
              </Link>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  dispatch(openLeadPopup({ sourcePage: location.pathname }));
                }}
                aria-label="Send an enquiry"
                className="p-1.5 text-white/85 hover:text-white transition"
              >
                <Mail className="w-4 h-4 stroke-[1.7]" />
              </button>
              <a
                href={createPhoneHref()}
                aria-label="Call Krishna Carpet"
                className="hidden sm:inline-flex p-1.5 text-white/85 hover:text-white transition"
              >
                <Phone className="w-4 h-4 stroke-[1.7]" />
              </a>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSearch();
                }}
                aria-label="Search collections"
                className="p-1.5 text-white/85 hover:text-white transition"
              >
                <Search className="w-4 h-4 stroke-[1.7]" />
              </button>
            </div>
          </div>

          {/* Main 50/50 Interactive Split Body */}
          <div className="flex-1 min-h-0 w-full max-w-[1440px] mx-auto px-6 sm:px-10 pb-6 md:pb-8 grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10 items-stretch overflow-y-auto lg:overflow-hidden">
            {/* Mobile Compact Preview Image with Morphing Border Radius (top on mobile, hidden on lg) */}
            <motion.div
              initial={{ borderRadius: activeItem.shape.mobileRadius }}
              animate={{ borderRadius: activeItem.shape.mobileRadius }}
              transition={{ duration: 0.68, ease: SHAPE_EASE }}
              style={{ willChange: 'border-radius' }}
              className="lg:hidden relative h-44 sm:h-52 w-full overflow-hidden isolate bg-[#141C33] shrink-0 shadow-[0_18px_45px_-18px_rgba(7,11,24,0.7)] after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:ring-1 after:ring-inset after:ring-white/15"
            >
              <AnimatePresence initial={false} mode="sync">
                <motion.div
                  key={activeItem.id}
                  initial={{
                    opacity: 0,
                    scale: 1.06,
                    clipPath: activeItem.shape.enterClip,
                  }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    clipPath: 'inset(0% 0% 0% 0%)',
                  }}
                  exit={{
                    opacity: 0,
                    scale: 1.02,
                  }}
                  transition={{ duration: 0.62, ease: SHAPE_EASE }}
                  style={{ transformOrigin: activeItem.shape.focalOrigin }}
                  className="absolute inset-0"
                >
                  <img
                    src={activeItem.image}
                    alt={activeItem.label}
                    draggable={false}
                    className="h-full w-full object-cover select-none"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F162B]/70 via-transparent to-transparent" />
                </motion.div>
              </AnimatePresence>
              <p className="absolute bottom-3 left-5 right-5 z-10 truncate text-[10px] font-semibold uppercase tracking-[0.2em] text-white/90 pointer-events-none">
                {activeItem.caption}
              </p>
            </motion.div>

            {/* LEFT (~50%): Vertical Staggered Navigation Menu + Bottom Utility Links */}
            <div className="flex flex-col justify-between min-h-0 py-1 lg:py-4">
              <nav
                aria-label="Overlay Navigation"
                className="flex flex-col justify-center space-y-2 sm:space-y-2.5 lg:space-y-3 overflow-y-auto pr-2"
              >
                {menuItems.map((item, idx) => {
                  const isActive = activeId === item.id;
                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: 0.35,
                        delay: Math.min(idx * 0.03, 0.32),
                        ease: SHAPE_EASE,
                      }}
                    >
                      <Link
                        to={item.to}
                        onMouseEnter={() => setActiveId(item.id)}
                        onFocus={() => setActiveId(item.id)}
                        onTouchStart={() => setActiveId(item.id)}
                        onClick={onClose}
                        className="group relative inline-flex items-center py-0.5 focus:outline-none"
                      >
                        {/* Animated Editorial Highlight Stem */}
                        <motion.span
                          aria-hidden="true"
                          initial={false}
                          animate={{
                            scaleX: isActive ? 1 : 0,
                            opacity: isActive ? 1 : 0,
                          }}
                          transition={{ duration: 0.35, ease: SHAPE_EASE }}
                          className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 h-[1.5px] w-4 origin-left bg-[#D8C58F]"
                        />
                        <motion.span
                          initial={false}
                          animate={{
                            x: isActive ? 24 : 0,
                            opacity: isActive ? 1 : 0.46,
                          }}
                          transition={{ duration: 0.35, ease: SHAPE_EASE }}
                          className={`inline-block text-lg sm:text-xl lg:text-[22px] tracking-[0.02em] transition-colors duration-200 ${
                            isActive
                              ? 'text-white font-medium'
                              : 'text-white/85 font-normal group-hover:text-white'
                          }`}
                        >
                          {item.label}
                        </motion.span>
                      </Link>
                    </motion.div>
                  );
                })}
              </nav>

              {/* Bottom-Left Compact Horizontal Links */}
              <div className="pt-5 mt-4 border-t border-white/10 lg:border-0 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-white/90">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    dispatch(openLeadPopup({ sourcePage: location.pathname }));
                  }}
                  className="hover:text-[#D8C58F] transition"
                >
                  My Enquiries
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    dispatch(openMeasurementModal());
                  }}
                  className="hover:text-[#D8C58F] transition"
                >
                  Site Measurement
                </button>
                <Link to="/contact" onClick={onClose} className="hover:text-[#D8C58F] transition">
                  Contact Us
                </Link>
                <Link
                  to="/admin/login"
                  onClick={onClose}
                  className="text-white/60 hover:text-white transition"
                >
                  Admin Login
                </Link>
              </div>
            </div>

            {/* RIGHT (~50%): Persistent Editorial Stage with Animated Morphing Asymmetric Border Radius */}
            <div className="hidden lg:flex relative h-full w-full min-h-0 items-stretch justify-center">
              <motion.div
                initial={{ borderRadius: activeItem.shape.desktopRadius }}
                animate={{ borderRadius: activeItem.shape.desktopRadius }}
                transition={{ duration: 0.72, ease: SHAPE_EASE }}
                style={{ willChange: 'border-radius' }}
                className="relative h-full w-full overflow-hidden isolate bg-[#141C33] shadow-[0_30px_80px_-24px_rgba(6,10,22,0.72)] after:pointer-events-none after:absolute after:inset-0 after:z-20 after:rounded-[inherit] after:ring-1 after:ring-inset after:ring-white/14"
              >
                <AnimatePresence initial={false} mode="sync">
                  <motion.div
                    key={activeItem.id}
                    initial={{
                      opacity: 0,
                      scale: 1.065,
                      clipPath: activeItem.shape.enterClip,
                    }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                      clipPath: 'inset(0% 0% 0% 0%)',
                    }}
                    exit={{
                      opacity: 0,
                      scale: 1.025,
                    }}
                    transition={{ duration: 0.68, ease: SHAPE_EASE }}
                    style={{
                      transformOrigin: activeItem.shape.focalOrigin,
                      willChange: 'transform, opacity, clip-path',
                    }}
                    className="absolute inset-0"
                  >
                    <img
                      src={activeItem.image}
                      alt={activeItem.label}
                      draggable={false}
                      className="h-full w-full object-cover select-none"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#10172C]/75 via-[#10172C]/15 to-transparent" />
                  </motion.div>
                </AnimatePresence>

                {/* Subtle Editorial Caption — dynamically glides clear of morphing bottom curves */}
                <motion.div
                  initial={false}
                  animate={{
                    paddingLeft: activeItem.shape.captionPadLeft,
                    paddingRight: activeItem.shape.captionPadRight,
                  }}
                  transition={{ duration: 0.72, ease: SHAPE_EASE }}
                  className="absolute bottom-7 left-0 right-0 z-10 pointer-events-none"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={activeItem.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.28, ease: SHAPE_EASE }}
                    >
                      <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#D8C58F]">
                        {activeItem.label}
                      </p>
                      <p className="mt-1 text-sm text-white/95 font-medium truncate">
                        {activeItem.caption}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
