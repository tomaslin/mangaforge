const BASE_URL = import.meta.env.BASE_URL;
export const STATIC_ONLY = import.meta.env.VITE_STATIC_ONLY === 'true';

/**
 * Resolve an app-owned path against Vite's configured base URL.
 * This keeps root-relative paths working on both localhost and a
 * repository subpath such as https://user.github.io/repository/.
 */
export function appUrl(path: string | undefined): string | undefined {
  if (!path) return undefined;
  if (/^(?:[a-z]+:)?\/\//i.test(path) || path.startsWith('data:') || path.startsWith('blob:')) {
    return path;
  }

  const normalizedPath = path.replace(/^\/+/, '');
  const normalizedBase = BASE_URL.endsWith('/') ? BASE_URL : `${BASE_URL}/`;
  return `${normalizedBase}${normalizedPath}`;
}

export function apiUrl(path: string): string {
  return appUrl(path) ?? path;
}
