import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import {
  Menu,
  MessageSquare,
  Phone,
  Search,
  X,
} from 'lucide-react';
import brandLogo from '../../assets/krishna-logo.png';
import {
  useGetPublicProductsQuery,
} from '../../store/api/baseApi';
import { useAppDispatch } from '../../store';
import { openLeadPopup } from '../../store/slices/uiSlice';
import { businessContact, createPhoneHref } from '../../config/businessContact';
import { FullscreenNavigationOverlay } from './FullscreenNavigationOverlay';

export function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const { data: prodRes } = useGetPublicProductsQuery({ limit: 100 });

  const allProducts: any[] = useMemo(
    () => (Array.isArray(prodRes?.data) ? prodRes.data : []),
    [prodRes]
  );

  const isHome = location.pathname === '/';
  const [isScrolled, setIsScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setDrawerOpen(false);
    setSearchOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return allProducts
      .filter(
        (p) =>
          p.name?.toLowerCase().includes(q) ||
          p.sku?.toLowerCase().includes(q) ||
          p.category?.name?.toLowerCase().includes(q) ||
          p.material?.toLowerCase().includes(q) ||
          p.color?.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [allProducts, searchQuery]);

  const transparentMode = isHome && !isScrolled && !searchOpen;

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          transparentMode
            ? 'bg-gradient-to-b from-black/55 via-black/25 to-transparent text-white'
            : 'bg-[#F7F5EF]/96 backdrop-blur-md text-[#24231F] border-b border-[#E4E0D6] shadow-xs'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 h-16 md:h-[72px] grid grid-cols-3 items-center">
          {/* LEFT: Small Hamburger Menu + Minimal Desktop Quick Links */}
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              className={`inline-flex items-center gap-2 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] transition ${
                transparentMode
                  ? 'text-white hover:text-[#D8C58F]'
                  : 'text-[#24231F] hover:text-[#929082]'
              }`}
            >
              <Menu className="w-5 h-5 stroke-[1.6]" />
              <span className="hidden sm:inline">Menu</span>
            </button>
            <Link
              to="/collections"
              className={`hidden lg:inline-block text-[11px] font-medium uppercase tracking-[0.18em] transition ${
                transparentMode
                  ? 'text-white/90 hover:text-white'
                  : 'text-[#5C5952] hover:text-[#24231F]'
              }`}
            >
              Collections
            </Link>
            <Link
              to="/portfolio"
              className={`hidden xl:inline-block text-[11px] font-medium uppercase tracking-[0.18em] transition ${
                transparentMode
                  ? 'text-white/90 hover:text-white'
                  : 'text-[#5C5952] hover:text-[#24231F]'
              }`}
            >
              Projects
            </Link>
          </div>

          {/* CENTER: Centered Krishna Carpet Logo */}
          <div className="flex justify-center">
            <Link
              to="/"
              aria-label="Krishna Carpet Home"
              className="inline-flex items-center gap-2.5 group"
            >
              <img
                src={brandLogo}
                alt="Krishna Carpet"
                className={`h-8 sm:h-9 w-auto object-contain transition ${
                  transparentMode ? 'brightness-0 invert' : ''
                }`}
              />
            </Link>
          </div>

          {/* RIGHT: Search, Enquiry, Phone Icons */}
          <div className="flex items-center justify-end gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => setSearchOpen((s) => !s)}
              aria-label="Search products"
              className={`p-1.5 transition ${
                transparentMode
                  ? 'text-white hover:text-[#D8C58F]'
                  : 'text-[#24231F] hover:text-[#929082]'
              }`}
            >
              {searchOpen ? <X className="w-4 h-4" /> : <Search className="w-4 h-4 stroke-[1.7]" />}
            </button>

            <button
              type="button"
              onClick={() => dispatch(openLeadPopup({ sourcePage: location.pathname }))}
              aria-label="Request a quote"
              title="Request a Quote"
              className={`p-1.5 transition ${
                transparentMode
                  ? 'text-white hover:text-[#D8C58F]'
                  : 'text-[#24231F] hover:text-[#929082]'
              }`}
            >
              <MessageSquare className="w-4 h-4 stroke-[1.7]" />
            </button>

            <a
              href={createPhoneHref()}
              aria-label="Call Krishna Enterprises"
              title={businessContact.phoneDisplay}
              className={`hidden sm:inline-flex p-1.5 transition ${
                transparentMode
                  ? 'text-white hover:text-[#D8C58F]'
                  : 'text-[#24231F] hover:text-[#929082]'
              }`}
            >
              <Phone className="w-4 h-4 stroke-[1.7]" />
            </a>
          </div>
        </div>

        {/* Search Bar Overlay */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="bg-[#F7F5EF] border-t border-[#E4E0D6] shadow-lg text-[#24231F]"
            >
              <div className="max-w-[920px] mx-auto px-6 py-5 space-y-4">
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#77746D]" />
                  <input
                    type="text"
                    autoFocus
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && searchQuery.trim()) {
                        setSearchOpen(false);
                        navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
                      }
                    }}
                    placeholder="Search carpets, carpet tiles, wooden flooring, SPC, or SKU..."
                    className="w-full border border-[#D4D1C7] bg-white pl-10 pr-10 py-2.5 text-sm text-[#24231F] placeholder:text-[#77746D] focus:border-[#434D5B] focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#77746D]"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {searchQuery.trim() && (
                  <div>
                    {searchResults.length === 0 ? (
                      <p className="text-xs text-[#77746D]">
                        No matching products found for &ldquo;{searchQuery}&rdquo;.
                      </p>
                    ) : (
                      <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
                        {searchResults.map((p) => (
                          <button
                            key={p._id}
                            type="button"
                            onClick={() => {
                              setSearchOpen(false);
                              setSearchQuery('');
                              navigate(`/collections/product/${encodeURIComponent(p.slug || p._id)}`);
                            }}
                            className="flex items-center gap-3 border border-[#E4E0D6] bg-white p-2 text-left hover:border-[#434D5B] transition"
                          >
                            {p.images?.[0] && (
                              <img
                                src={p.images[0]}
                                alt={p.name}
                                className="h-12 w-12 object-cover shrink-0"
                              />
                            )}
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-[#24231F] truncate">{p.name}</p>
                              <p className="text-[11px] text-[#77746D] truncate">{p.category?.name}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Spacer for non-home pages so fixed header doesn't overlap top content */}
      {!isHome && <div className="h-16 md:h-[72px]" />}

      {/* Full-Screen Cocoon-Style Interactive Navigation Overlay */}
      <FullscreenNavigationOverlay
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onOpenSearch={() => setSearchOpen(true)}
      />
    </>
  );
}
