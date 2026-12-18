import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router';
import { businessContact, createMailtoHref, createPhoneHref } from '../../config/businessContact';

const POPULAR_SEARCHES = [
  { label: 'Carpet Tiles', to: '/collections/category/carpet-tiles' },
  { label: 'Wall-to-Wall Carpets', to: '/collections/category/wall-to-wall-carpets' },
  { label: 'Office Carpets', to: '/collections/category/office-carpets' },
  { label: 'Commercial Carpets', to: '/collections/category/commercial-carpets' },
  { label: 'Designer Carpets', to: '/collections/category/designer-carpets' },
  { label: 'Bedroom Carpets', to: '/collections/category/bedroom-carpets' },
  { label: 'Wooden Flooring', to: '/collections/category/wooden-flooring' },
  { label: 'SPC Flooring', to: '/collections/category/spc-flooring' },
  { label: 'Vinyl Flooring', to: '/collections/category/vinyl-flooring' },
  { label: 'PVC Flooring', to: '/collections/category/pvc-flooring' },
  { label: 'Laminate Flooring', to: '/collections/category/laminate-flooring' },
  { label: 'Artificial Grass', to: '/collections/category/artificial-grass' },
];

export function Footer() {
  return (
    <footer className="bg-[#929082] text-white border-t border-white/20" id="contact">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 pt-11 pb-8 space-y-10">
        {/* Popular Searches Strip */}
        <div className="space-y-3 border-b border-white/20 pb-8">
          <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-white/95">
            POPULAR SEARCHES
          </p>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[11px] tracking-[0.02em] text-white/85">
            {POPULAR_SEARCHES.map((item, idx) => (
              <span key={item.label} className="inline-flex items-center gap-2.5">
                {idx > 0 && <span className="h-2.5 w-px bg-white/30" aria-hidden="true" />}
                <Link
                  to={item.to}
                  className="hover:text-white hover:underline underline-offset-4 transition"
                >
                  {item.label}
                </Link>
              </span>
            ))}
          </div>
        </div>

        {/* Four-Column Information Layout */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-10 gap-y-8 text-xs">
          {/* Column 1: INFO */}
          <div className="space-y-3.5">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.24em] text-white pb-2.5 border-b border-white/15">
              INFO
            </h3>
            <ul className="space-y-2.5 text-white/80">
              <li>
                <Link to="/" className="hover:text-white transition">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/collections" className="hover:text-white transition">
                  Collections
                </Link>
              </li>
              <li>
                <Link to="/portfolio" className="hover:text-white transition">
                  Projects
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-white transition">
                  Services
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2: CUSTOMER CARE */}
          <div className="space-y-3.5">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.24em] text-white pb-2.5 border-b border-white/15">
              CUSTOMER CARE
            </h3>
            <ul className="space-y-2.5 text-white/80">
              <li>
                <Link to="/visualize" className="hover:text-white transition">
                  Room Visualizer
                </Link>
              </li>
              <li>
                <Link to="/carpet-calculator" className="hover:text-white transition">
                  Carpet Area Calculator
                </Link>
              </li>
              <li>
                <a
                  href={businessContact.indiamartUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-white transition"
                >
                  IndiaMART Showroom <ArrowUpRight className="w-3 h-3" />
                </a>
              </li>
              <li>
                <Link to="/admin/login" className="hover:text-white transition">
                  Admin Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: REACH US */}
          <div className="space-y-3.5">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.24em] text-white pb-2.5 border-b border-white/15">
              REACH US
            </h3>
            <ul className="space-y-2.5 text-white/85">
              <li className="flex items-center gap-2.5">
                <Phone className="w-3.5 h-3.5 shrink-0 text-white/75" />
                <a href={createPhoneHref()} className="hover:text-white transition">
                  {businessContact.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-3.5 h-3.5 shrink-0 text-white/75" />
                <a
                  href={createMailtoHref()}
                  className="hover:text-white break-all transition"
                >
                  {businessContact.email}
                </a>
              </li>
              <li className="text-[11px] text-white/75 pt-1">
                {businessContact.workingHoursShort}
              </li>
              <li className="text-[11px] tracking-[0.04em] text-white/75">
                GSTIN: {businessContact.gstin}
              </li>
            </ul>
          </div>

          {/* Column 4: NEW DELHI OFFICE */}
          <div className="space-y-3.5">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.24em] text-white pb-2.5 border-b border-white/15">
              NEW DELHI OFFICE
            </h3>
            <a
              href={businessContact.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-2.5 text-white/85 hover:text-white leading-relaxed transition"
            >
              <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-white/75" />
              <span>{businessContact.address}</span>
            </a>
          </div>
        </div>

        {/* Large Architectural Krishna Carpet Brand Wordmark */}
        <div className="border-t border-white/20 pt-8 pb-1 text-center select-none overflow-hidden">
          <p className="text-[clamp(2.4rem,9.4vw,7.75rem)] leading-[0.94] tracking-[0.07em] uppercase text-[#6D6B5F]">
            <span className="font-extrabold">KRISHNA</span>{' '}
            <span className="font-extralight">CARPET</span>
          </p>
        </div>

        {/* Bottom Heritage & Copyright Strip */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-[10px] uppercase tracking-[0.16em] text-white/75 border-t border-white/20 pt-5">
          <p>© {new Date().getFullYear()} Krishna Enterprises. All Rights Reserved.</p>
          <p>Thoughtfully Sourced Carpets &amp; Flooring Since 2010</p>
        </div>
      </div>
    </footer>
  );
}
