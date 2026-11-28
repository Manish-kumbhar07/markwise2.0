export function isHttpsContext(headers?: Headers | null, url?: string): boolean {
  const proto = headers?.get('x-forwarded-proto');
  if (proto && proto.split(',')[0].trim() === 'https') {
    return true;
  }

  const origin = headers?.get('origin') || '';
  if (origin.startsWith('https://')) {
    return true;
  }

  const referer = headers?.get('referer') || '';
  if (referer.startsWith('https://')) {
    return true;
  }

  const host = headers?.get('x-forwarded-host') || headers?.get('host') || '';
  if (host.endsWith('.run.app') || host.endsWith('.vercel.app')) {
    return true;
  }

  if (url && url.startsWith('https://')) {
    return true;
  }

  if (
    process.env.VERCEL === '1' ||
    Boolean(process.env.VERCEL_URL) ||
    (process.env.APP_URL || '').startsWith('https://')
  ) {
    return true;
  }

  return false;
}

export function isCrossSiteIframeContext(headers?: Headers | null): boolean {
  if (!headers) return false;

  if (headers.get('x-markwise-embedded') === '1') {
    return true;
  }

  const fetchDest = (headers.get('sec-fetch-dest') || '').toLowerCase();
  const fetchSite = (headers.get('sec-fetch-site') || '').toLowerCase();
  if (fetchDest === 'iframe' || fetchSite === 'cross-site') {
    return true;
  }

  const host = (headers.get('x-forwarded-host') || headers.get('host') || '').toLowerCase();
  if (host.endsWith('.run.app')) {
    return true;
  }

  return false;
}

export function buildAuthCookieOptions(
  options: Record<string, unknown> | undefined,
  isHttps: boolean,
  isIframe = false
): Record<string, unknown> {
  return {
    ...(options || {}),
    path: (options?.path as string) ?? '/',
    ...(isHttps
      ? isIframe
        ? { sameSite: 'none' as const, secure: true, partitioned: true }
        : { sameSite: 'lax' as const, secure: true }
      : { sameSite: 'lax' as const, secure: false }),
  };
}

