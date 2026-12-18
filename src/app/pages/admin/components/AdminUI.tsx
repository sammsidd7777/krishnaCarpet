import { useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Inbox, Search, X } from 'lucide-react';

export const ADMIN_TOKENS = {
  bgMain: '#E9E9E5',
  bgSurface: '#F8F7F2',
  bgCard: '#FFFFFF',
  accent: '#F8D65C',
  accentHover: '#E9BD38',
  textPrimary: '#242424',
  textSecondary: '#777777',
  border: '#E8E6DF',
};

export function StatCard({
  label,
  value,
  hint,
  highlight = false,
  loading = false,
}: {
  label: string;
  value: string | number;
  hint?: string;
  highlight?: boolean;
  loading?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-5 transition-all hover:shadow-sm ${
        highlight
          ? 'border-[#E9BD38]/50 bg-[#F8D65C]/20'
          : 'border-[#E8E6DF] bg-white'
      }`}
    >
      <p className="text-xs font-medium text-[#777777]">{label}</p>
      <p className="mt-2 text-2xl md:text-3xl font-semibold tracking-tight text-[#242424]">
        {loading ? '—' : value}
      </p>
      {hint && <p className="mt-1 text-[11px] text-[#777777]">{hint}</p>}
    </div>
  );
}

export function SearchBar({
  value,
  onChange,
  placeholder = 'Search...',
  className = '',
}: {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div className={`relative ${className}`}>
      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#777777]" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-full border border-[#E8E6DF] bg-white pl-10 pr-4 py-2 text-sm text-[#242424] placeholder:text-[#777777] focus:border-[#E9BD38] focus:outline-none"
      />
    </div>
  );
}

export function FilterDropdown({
  value,
  onChange,
  options,
  className = '',
}: {
  value: string;
  onChange: (val: string) => void;
  options: { value: string; label: string }[];
  className?: string;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`rounded-full border border-[#E8E6DF] bg-white px-4 py-2 text-xs font-medium text-[#242424] focus:border-[#E9BD38] focus:outline-none ${className}`}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}

export function StatusBadge({
  label,
  tone = 'neutral',
}: {
  label: string;
  tone?: 'accent' | 'success' | 'warning' | 'danger' | 'neutral';
}) {
  const styles: Record<string, string> = {
    accent: 'bg-[#F8D65C]/35 text-[#242424] border-[#E9BD38]/40',
    success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    warning: 'bg-amber-50 text-amber-800 border-amber-200',
    danger: 'bg-red-50 text-red-700 border-red-200',
    neutral: 'bg-[#F8F7F2] text-[#777777] border-[#E8E6DF]',
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${styles[tone]}`}
    >
      {label}
    </span>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  maxWidth = 'max-w-3xl',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  maxWidth?: string;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4 overflow-y-auto">
      <div
        className={`w-full ${maxWidth} max-h-[90vh] overflow-y-auto rounded-2xl border border-[#E8E6DF] bg-white p-6 shadow-xl space-y-4 text-[#242424]`}
      >
        <div className="flex items-center justify-between border-b border-[#E8E6DF] pb-3">
          <h3 className="text-lg font-semibold text-[#242424]">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-[#777777] hover:bg-[#F8F7F2] hover:text-[#242424]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Pagination({
  page,
  totalPages,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  onPageChange: (p: number) => void;
}) {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between pt-3 text-xs text-[#777777]">
      <span>
        Page {page} of {totalPages}
      </span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="rounded-full border border-[#E8E6DF] bg-white p-1.5 text-[#242424] disabled:opacity-40 hover:bg-[#F8F7F2]"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="rounded-full border border-[#E8E6DF] bg-white p-1.5 text-[#242424] disabled:opacity-40 hover:bg-[#F8F7F2]"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="rounded-2xl border border-[#E8E6DF] bg-white p-12 text-center space-y-2">
      <Inbox className="h-8 w-8 text-[#E9BD38] mx-auto" />
      <h4 className="text-sm font-semibold text-[#242424]">{title}</h4>
      {description && <p className="text-xs text-[#777777]">{description}</p>}
    </div>
  );
}

export function LoadingSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-16 rounded-2xl border border-[#E8E6DF] bg-white animate-pulse"
        />
      ))}
    </div>
  );
}

export function usePagination<T>(items: T[], perPage = 10) {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(items.length / perPage));
  const safePage = Math.min(page, totalPages);
  const paged = items.slice((safePage - 1) * perPage, safePage * perPage);
  return { page: safePage, totalPages, setPage, paged };
}
