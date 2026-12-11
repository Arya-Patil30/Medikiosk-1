const DEFAULT_PROD_API_BASE = 'https://medikiosk-1-fas9.onrender.com';

/**
 * Normalizes an API base URL by stripping trailing slashes and any accidental
 * trailing `/api` segment so paths starting with `/api/...` never duplicate `/api`.
 */
export function normalizeApiBase(rawBase) {
  if (!rawBase || typeof rawBase !== 'string') return '';
  return rawBase
    .trim()
    .replace(/\/+$/, '')
    .replace(/\/api$/i, '');
}

const configuredBase = import.meta.env.VITE_API_BASE_URL;

export const API_BASE_URL = normalizeApiBase(
  configuredBase && configuredBase.trim()
    ? configuredBase
    : import.meta.env.PROD
      ? DEFAULT_PROD_API_BASE
      : ''
);

/**
 * Builds a complete request URL using VITE_API_BASE_URL in production
 * while preserving relative `/api/...` URLs for Vite's local dev proxy.
 */
export function apiUrl(path) {
  if (!path) return API_BASE_URL || '/';
  if (/^https?:\/\//i.test(path)) return path;
  let cleanPath = path.startsWith('/') ? path : `/${path}`;
  cleanPath = cleanPath.replace(/^\/api\/api(\/|$)/i, '/api$1');
  return API_BASE_URL ? `${API_BASE_URL}${cleanPath}` : cleanPath;
}
