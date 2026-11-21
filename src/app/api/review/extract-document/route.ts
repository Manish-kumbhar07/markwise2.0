import { NextResponse, type NextRequest } from 'next/server';
import mammoth from 'mammoth';
import { createClient } from '@/utils/supabase/server';
import { prisma } from '@/lib/prisma';
import { checkRateLimit } from '@/lib/workspace';
import { formatGeminiError, generateContentResilient, getGeminiClient } from '@/lib/gemini';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 60;

// Capped at 4 MB so multipart/form-data stays safely under Vercel's 4.5 MB serverless payload limit
const MAX_FILE_BYTES = 4 * 1024 * 1024; // 4 MB
const MAX_EXTRACTED_CHARS = 5000;

type SupportedFormat = 'PDF' | 'DOCX' | 'MD' | 'TXT';

function isAllowedOrigin(request: NextRequest): boolean {
  const requestedWith = request.headers.get('x-requested-with');
  if (requestedWith === 'XMLHttpRequest') return true;
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  if (!origin || !host) return true;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function detectFormatFromName(filename: string): SupportedFormat | null {
  const lower = filename.trim().toLowerCase();
  if (lower.endsWith('.pdf')) return 'PDF';
  if (lower.endsWith('.docx')) return 'DOCX';
  if (lower.endsWith('.md') || lower.endsWith('.markdown')) return 'MD';
  if (lower.endsWith('.txt')) return 'TXT';
  return null;
}

function stripFileExtension(filename: string): string {
  return filename
    .replace(/\.[^.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 140);
}

function normalizeExtractedText(raw: string): string {
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function cleanMarkdownToCopy(raw: string): string {
  return normalizeExtractedText(
    raw
      .replace(/^---[\s\S]*?---\n?/m, '') // YAML frontmatter
      .replace(/```[\s\S]*?```/g, (block) => block.replace(/```[a-zA-Z0-9_-]*\n?/g, '').trim())
      .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/^#{1,6}\s+/gm, '')
      .replace(/(\*\*|__)(.*?)\1/g, '$2')
      .replace(/(\*|_)(.*?)\1/g, '$2')
  );
}

/**
 * Pure-Node fallback extractor for simple uncompressed PDF text streams if Gemini key is absent.
 */
function fallbackExtractPdfText(buffer: Buffer): string {
  const latin = buffer.toString('latin1');
  const chunks: string[] = [];
  const matches = latin.matchAll(/\(([^()\\]{3,300})\)/g);
  for (const m of matches) {
    const candidate = m[1]
      .replace(/\\n/g, '\n')
      .replace(/\\r/g, ' ')
      .replace(/\\t/g, ' ')
      .trim();
    if (/[a-zA-Z]{2,}/.test(candidate)) {
      chunks.push(candidate);
    }
    if (chunks.join(' ').length > MAX_EXTRACTED_CHARS + 1000) break;
  }
  return normalizeExtractedText(chunks.join(' '));
}

async function extractPdfWithGemini(buffer: Buffer, signal: AbortSignal): Promise<string> {
  if (!getGeminiClient()) {
    return fallbackExtractPdfText(buffer);
  }

  const { response } = await generateContentResilient({
    signal,
    primaryTimeoutMs: 18_000,
    fallbackTimeoutMs: 22_000,
    contents: [
      {
        role: 'user',
        parts: [
          {
            inlineData: {
              mimeType: 'application/pdf',
              data: buffer.toString('base64'),
            },
          },
          {
            text: 'Extract all readable marketing, product, legal, and body copy verbatim from this PDF document as clean plain text. Preserve paragraph breaks and headings, omit page numbers and decorative watermarks, and do not add commentary or markdown code fences.',
          },
        ],
      },
    ],
  });

  return normalizeExtractedText(response.text || '');
}

export async function POST(request: NextRequest) {
  try {
    if (!isAllowedOrigin(request)) {
      return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
    }

    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user?.id) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: { id: true, workspaceId: true },
    });

    if (!dbUser?.workspaceId) {
      return NextResponse.json({ error: 'Workspace not found.' }, { status: 404 });
    }

    const limit = checkRateLimit(`extract-doc:${dbUser.id}`);
    if (!limit.allowed) {
      return NextResponse.json(
        {
          error: `Rate limit reached. Please wait ${limit.retryAfterSeconds} seconds before uploading another document.`,
        },
        { status: 429 }
      );
    }

    const formData = await request.formData().catch(() => null);
    if (!formData) {
      return NextResponse.json(
        { error: 'Expected multipart form upload containing a document file.' },
        { status: 400 }
      );
    }

    const fileEntry = formData.get('file');
    if (!fileEntry || !(fileEntry instanceof File)) {
      return NextResponse.json({ error: 'No document file uploaded.' }, { status: 400 });
    }

    const filename = (fileEntry.name || 'document').slice(0, 180);
    const format = detectFormatFromName(filename);
    if (!format) {
      return NextResponse.json(
        { error: 'Unsupported file type. Please upload a PDF, DOCX, Markdown (.md), or TXT file.' },
        { status: 400 }
      );
    }

    if (fileEntry.size === 0) {
      return NextResponse.json({ error: 'Uploaded document is empty.' }, { status: 400 });
    }

    if (fileEntry.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: 'Document exceeds the 4 MB upload limit. Please upload a smaller file.' },
        { status: 413 }
      );
    }

    const arrayBuffer = await fileEntry.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Magic-byte validation to prevent spoofed file uploads
    if (format === 'PDF') {
      const header = buffer.subarray(0, 5).toString('ascii');
      if (header !== '%PDF-') {
        return NextResponse.json(
          { error: 'Invalid PDF file signature. Please upload a genuine PDF document.' },
          { status: 400 }
        );
      }
    } else if (format === 'DOCX') {
      const isZip =
        buffer.length >= 4 &&
        buffer[0] === 0x50 &&
        buffer[1] === 0x4b &&
        buffer[2] === 0x03 &&
        buffer[3] === 0x04;
      if (!isZip) {
        return NextResponse.json(
          { error: 'Invalid DOCX file signature. Please upload a valid Word (.docx) document.' },
          { status: 400 }
        );
      }
    } else {
      // Plain text / Markdown should not contain binary NUL bytes
      if (buffer.includes(0x00)) {
        return NextResponse.json(
          { error: 'Invalid text file encoding. Please upload plain UTF-8 Markdown or TXT.' },
          { status: 400 }
        );
      }
    }

    let fullText = '';

    if (format === 'MD') {
      fullText = cleanMarkdownToCopy(buffer.toString('utf8'));
    } else if (format === 'TXT') {
      fullText = normalizeExtractedText(buffer.toString('utf8'));
    } else if (format === 'DOCX') {
      const result = await mammoth.extractRawText({ buffer });
      fullText = normalizeExtractedText(result.value || '');
    } else if (format === 'PDF') {
      fullText = await extractPdfWithGemini(buffer, request.signal);
    }

    if (request.signal.aborted) {
      return NextResponse.json({ canceled: true }, { status: 499 });
    }

    if (!fullText || fullText.length < 10) {
      return NextResponse.json(
        {
          error:
            'Could not extract readable copy from that document. Ensure it contains visible text and try again.',
        },
        { status: 422 }
      );
    }

    const originalCharCount = fullText.length;
    const truncated = originalCharCount > MAX_EXTRACTED_CHARS;
    const extractedText = truncated
      ? fullText.slice(0, MAX_EXTRACTED_CHARS).trim()
      : fullText;
    const wordCount = extractedText.split(/\s+/).filter(Boolean).length;

    return NextResponse.json({
      filename,
      format,
      title: stripFileExtension(filename) || 'Uploaded Document',
      extractedText,
      wordCount,
      originalCharCount,
      truncated,
    });
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return NextResponse.json({ canceled: true }, { status: 499 });
    }
    console.error('[API /api/review/extract-document] Error:', err);
    const formatted = formatGeminiError(err, 'Unable to parse uploaded document.');
    return NextResponse.json({ error: formatted.message }, { status: formatted.status });
  }
}
