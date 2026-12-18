const PRODUCTION_BACKEND_ORIGIN = 'https://krishnabd.onrender.com';

// Put import.meta.env.PROD branch statically so Rollup tree-shakes dev strings out of production builds
const resolvedOrigin = (() => {
  const configured = (
    import.meta.env.VITE_API_BASE_URL ||
    import.meta.env.VITE_API_URL ||
    ''
  )
    .trim()
    .replace(/\/+$/, '')
    .replace(/\/api$/i, '');

  const isLocalhost = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(configured);

  if (import.meta.env.PROD) {
    return configured && !isLocalhost ? configured : PRODUCTION_BACKEND_ORIGIN;
  }
  return configured;
})();

/**
 * Base backend origin (e.g. "https://krishnabd.onrender.com" in production,
 * or "" when relying on Vite's local dev proxy).
 */
export const API_ORIGIN = resolvedOrigin;

/**
 * Base REST API URL (e.g. "https://krishnabd.onrender.com/api" or "/api" in local dev).
 */
export const API_BASE_URL = resolvedOrigin ? `${resolvedOrigin}/api` : '/api';

/**
 * Socket.IO server origin (undefined falls back to window.location.origin via Vite proxy).
 */
export const SOCKET_ORIGIN: string | undefined = resolvedOrigin || undefined;
