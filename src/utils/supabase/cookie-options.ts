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

export function buildAuthCookieOptions(
  options: Record<string, unknown> | undefined,
  isHttps: boolean
): Record<string, unknown> {
  return {
    ...(options || {}),
    path: (options?.path as string) ?? '/',
    ...(isHttps
      ? { sameSite: 'none' as const, secure: true, partitioned: true }
      : { sameSite: 'lax' as const, secure: false }),
  };
}
