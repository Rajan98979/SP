const APP_MODE = (import.meta.env.VITE_APP_MODE || 'all').toLowerCase();

export function isAdminSubdomain() {
  if (APP_MODE === 'admin') return true;
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname.toLowerCase();
  return host.startsWith('admin.');
}

export function isPublicOnlyBuild() {
  return APP_MODE === 'public' && !isAdminSubdomain();
}

export function adminRoute(subPath = '') {
  const clean = subPath.replace(/^\/+/, '');
  if (isAdminSubdomain()) {
    return clean ? `/${clean}` : '/';
  }
  return clean ? `/admin/${clean}` : '/admin';
}

export function getPublicSiteUrl() {
  if (import.meta.env.VITE_PUBLIC_SITE_URL) {
    return import.meta.env.VITE_PUBLIC_SITE_URL;
  }
  if (typeof window !== 'undefined' && isAdminSubdomain()) {
    const hostWithoutAdmin = window.location.hostname.replace(/^admin\./i, '');
    const port = window.location.port ? `:${window.location.port}` : '';
    return `${window.location.protocol}//${hostWithoutAdmin}${port}`;
  }
  return '/';
}
