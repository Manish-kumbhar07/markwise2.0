import dns from 'node:dns/promises';
import net from 'node:net';

export interface ScannedWebpageResult {
  url: string;
  finalUrl: string;
  hostname: string;
  title: string;
  metaDescription: string;
  extractedText: string;
  wordCount: number;
}

const MAX_REDIRECTS = 3;
const MAX_BODY_BYTES = 512 * 1024; // 512 KB
const MAX_EXTRACTED_CHARS = 4500;
const FETCH_TIMEOUT_MS = 10000;

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  'localhost.localdomain',
  '0.0.0.0',
  '::1',
  'metadata.google.internal',
  'metadata',
  'instance-data',
]);

function isPrivateIpv4(ip: string): boolean {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 10) return true; // 10.0.0.0/8
  if (a === 127) return true; // 127.0.0.0/8 loopback
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local & cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
  if (a === 192 && b === 168) return true; // 192.168.0.0/16
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
  if (a >= 224) return true; // multicast / reserved
  return false;
}

function isPrivateIp(address: string): boolean {
  const normalized = address.toLowerCase().trim();
  if (net.isIPv4(normalized)) {
    return isPrivateIpv4(normalized);
  }
  if (net.isIPv6(normalized)) {
    if (normalized === '::1' || normalized === '::') return true;
    if (normalized.startsWith('::ffff:')) {
      const mapped = normalized.slice(7);
      if (net.isIPv4(mapped)) return isPrivateIpv4(mapped);
    }
    // Unique local (fc00::/7) and link-local (fe80::/10)
    if (/^(fc|fd|fe8|fe9|fea|feb)/i.test(normalized)) return true;
    return false;
  }
  return true;
}

async function validatePublicUrl(rawUrl: string): Promise<URL> {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    throw new Error('Please enter a webpage URL to scan.');
  }

  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  let parsed: URL;
  try {
    parsed = new URL(withScheme);
  } catch {
    throw new Error('Please enter a valid public URL (e.g. https://example.com).');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only HTTP and HTTPS webpage URLs are supported.');
  }

  if (parsed.username || parsed.password) {
    throw new Error('URLs containing embedded credentials are not allowed.');
  }

  const hostname = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (
    !hostname ||
    BLOCKED_HOSTNAMES.has(hostname) ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal') ||
    hostname.endsWith('.localhost') ||
    !hostname.includes('.')
  ) {
    throw new Error('Please enter a public internet domain.');
  }

  if (net.isIP(hostname)) {
    if (isPrivateIp(hostname)) {
      throw new Error('Private or local network addresses cannot be scanned.');
    }
    return parsed;
  }

  let addresses: Array<{ address: string; family: number }>;
  try {
    addresses = await dns.lookup(hostname, { all: true });
  } catch {
    throw new Error(`Could not resolve domain "${hostname}". Please check the URL.`);
  }

  if (!addresses.length || addresses.some((a) => isPrivateIp(a.address))) {
    throw new Error('Target domain resolves to a restricted network address.');
  }

  return parsed;
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&mdash;/gi, '—')
    .replace(/&ndash;/gi, '–')
    .replace(/&#(\d+);/g, (_, code) => {
      const n = Number(code);
      return Number.isFinite(n) && n >= 32 && n < 127 ? String.fromCharCode(n) : ' ';
    });
}

function extractReadableContent(html: string, fallbackHost: string): {
  title: string;
  metaDescription: string;
  extractedText: string;
} {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch
    ? decodeHtmlEntities(titleMatch[1]).replace(/\s+/g, ' ').trim().slice(0, 140)
    : fallbackHost;

  const metaMatch =
    html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i) ||
    html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i) ||
    html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i);
  const metaDescription = metaMatch
    ? decodeHtmlEntities(metaMatch[1]).replace(/\s+/g, ' ').trim().slice(0, 300)
    : '';

  // Remove non-editorial blocks before stripping tags
  let cleaned = html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi, ' ')
    .replace(/<template\b[^>]*>[\s\S]*?<\/template>/gi, ' ');

  // Preserve paragraph/heading breaks for cleaner readability
  cleaned = cleaned
    .replace(/<\/(h1|h2|h3|h4|p|li|section|article|div|blockquote)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, ' ');

  const lines = decodeHtmlEntities(cleaned)
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter((line) => line.length >= 4);

  // Deduplicate adjacent identical menu/boilerplate lines
  const deduped: string[] = [];
  for (const line of lines) {
    if (deduped[deduped.length - 1] !== line) {
      deduped.push(line);
    }
  }

  let combined = deduped.join('\n\n');
  if (metaDescription && !combined.toLowerCase().includes(metaDescription.toLowerCase().slice(0, 40))) {
    combined = `${metaDescription}\n\n${combined}`;
  }

  const extractedText = combined.trim().slice(0, MAX_EXTRACTED_CHARS);
  return { title: title || fallbackHost, metaDescription, extractedText };
}

async function readBoundedText(response: Response): Promise<string> {
  if (!response.body) {
    return (await response.text()).slice(0, MAX_BODY_BYTES);
  }
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        totalBytes += value.byteLength;
        if (totalBytes > MAX_BODY_BYTES) {
          const allowed = value.subarray(0, value.byteLength - (totalBytes - MAX_BODY_BYTES));
          if (allowed.byteLength > 0) chunks.push(allowed);
          break;
        }
        chunks.push(value);
      }
    }
  } finally {
    reader.releaseLock();
  }

  const merged = new Uint8Array(chunks.reduce((acc, c) => acc + c.byteLength, 0));
  let offset = 0;
  for (const c of chunks) {
    merged.set(c, offset);
    offset += c.byteLength;
  }
  return new TextDecoder('utf-8', { fatal: false }).decode(merged);
}

export async function scanPublicWebpage(
  rawUrl: string,
  externalSignal?: AbortSignal
): Promise<ScannedWebpageResult> {
  if (externalSignal?.aborted) {
    throw new DOMException('Scan canceled by user.', 'AbortError');
  }
  let currentUrl = await validatePublicUrl(rawUrl);
  let response: Response | null = null;

  for (let hops = 0; hops <= MAX_REDIRECTS; hops++) {
    if (externalSignal?.aborted) {
      throw new DOMException('Scan canceled by user.', 'AbortError');
    }
    const timeoutSignal = AbortSignal.timeout(FETCH_TIMEOUT_MS);
    const combinedSignal = externalSignal
      ? AbortSignal.any([externalSignal, timeoutSignal])
      : timeoutSignal;

    response = await fetch(currentUrl.toString(), {
      method: 'GET',
      redirect: 'manual',
      signal: combinedSignal,
      headers: {
        'User-Agent': 'MarkwiseComplianceScanner/1.0 (+https://markwise.ai)',
        Accept: 'text/html, text/plain;q=0.9, */*;q=0.1',
      },
    });

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location');
      if (!location || hops === MAX_REDIRECTS) {
        throw new Error('Webpage redirected too many times.');
      }
      const nextUrl = new URL(location, currentUrl);
      currentUrl = await validatePublicUrl(nextUrl.toString());
      continue;
    }

    break;
  }

  if (!response) {
    throw new Error('Failed to fetch the target webpage.');
  }

  if (!response.ok) {
    throw new Error(`Target webpage responded with status ${response.status}.`);
  }

  const contentType = (response.headers.get('content-type') || '').toLowerCase();
  if (
    contentType &&
    !contentType.includes('text/html') &&
    !contentType.includes('text/plain') &&
    !contentType.includes('application/xhtml')
  ) {
    throw new Error('The target URL did not return readable HTML or text content.');
  }

  const rawBody = await readBoundedText(response);
  const { title, metaDescription, extractedText } = contentType.includes('text/plain')
    ? {
        title: currentUrl.hostname,
        metaDescription: '',
        extractedText: rawBody.trim().slice(0, MAX_EXTRACTED_CHARS),
      }
    : extractReadableContent(rawBody, currentUrl.hostname);

  if (!extractedText || extractedText.length < 20) {
    throw new Error(
      'No readable text copy could be extracted from that page (it may require client-side JavaScript or block bots).'
    );
  }

  const wordCount = extractedText.split(/\s+/).filter(Boolean).length;

  return {
    url: rawUrl.trim(),
    finalUrl: currentUrl.toString(),
    hostname: currentUrl.hostname,
    title,
    metaDescription,
    extractedText,
    wordCount,
  };
}
