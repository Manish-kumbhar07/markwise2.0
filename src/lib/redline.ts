export interface DiffSegment {
  type: 'equal' | 'added' | 'removed';
  text: string;
}

export interface WordDiffResult {
  segments: DiffSegment[];
  wordsAdded: number;
  wordsRemoved: number;
  unchangedWords: number;
  hasChanges: boolean;
}

/**
 * Tokenizes text into words and whitespace/punctuation runs so spacing is preserved
 * cleanly during side-by-side and inline redline rendering.
 */
function tokenize(text: string): string[] {
  if (!text) return [];
  return text.match(/\S+|\s+/g) ?? [];
}

function isWordToken(token: string): boolean {
  return /\S/.test(token);
}

/**
 * Computes a deterministic LCS word-level diff between two strings.
 * Caps DP table size safely for very long drafts by falling back to paragraph/line chunks.
 */
export function computeWordDiff(before: string, after: string): WordDiffResult {
  const aRaw = (before || '').trim();
  const bRaw = (after || '').trim();

  if (aRaw === bRaw) {
    const words = aRaw ? aRaw.split(/\s+/).filter(Boolean).length : 0;
    return {
      segments: aRaw ? [{ type: 'equal', text: aRaw }] : [],
      wordsAdded: 0,
      wordsRemoved: 0,
      unchangedWords: words,
      hasChanges: false,
    };
  }

  const a = tokenize(aRaw);
  const b = tokenize(bRaw);

  // Guard against quadratic blowup on huge documents (max ~900 tokens per side)
  if (a.length * b.length > 850_000) {
    const aLines = aRaw.split('\n');
    const bLines = bRaw.split('\n');
    const segments: DiffSegment[] = [];
    const maxLen = Math.max(aLines.length, bLines.length);
    let wordsAdded = 0;
    let wordsRemoved = 0;
    let unchangedWords = 0;

    for (let i = 0; i < maxLen; i++) {
      const left = aLines[i];
      const right = bLines[i];
      if (left === right && left !== undefined) {
        segments.push({ type: 'equal', text: left + '\n' });
        unchangedWords += left.split(/\s+/).filter(Boolean).length;
      } else {
        if (left !== undefined) {
          segments.push({ type: 'removed', text: left + '\n' });
          wordsRemoved += left.split(/\s+/).filter(Boolean).length;
        }
        if (right !== undefined) {
          segments.push({ type: 'added', text: right + '\n' });
          wordsAdded += right.split(/\s+/).filter(Boolean).length;
        }
      }
    }

    return {
      segments,
      wordsAdded,
      wordsRemoved,
      unchangedWords,
      hasChanges: wordsAdded > 0 || wordsRemoved > 0,
    };
  }

  const n = a.length;
  const m = b.length;
  const dp: Uint32Array[] = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));

  for (let i = n - 1; i >= 0; i--) {
    const row = dp[i];
    const nextRow = dp[i + 1];
    const tokenA = a[i];
    for (let j = m - 1; j >= 0; j--) {
      if (tokenA === b[j]) {
        row[j] = nextRow[j + 1] + 1;
      } else {
        row[j] = nextRow[j] >= row[j + 1] ? nextRow[j] : row[j + 1];
      }
    }
  }

  const rawSegments: DiffSegment[] = [];
  let i = 0;
  let j = 0;

  while (i < n && j < m) {
    if (a[i] === b[j]) {
      rawSegments.push({ type: 'equal', text: a[i] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      rawSegments.push({ type: 'removed', text: a[i] });
      i++;
    } else {
      rawSegments.push({ type: 'added', text: b[j] });
      j++;
    }
  }

  while (i < n) {
    rawSegments.push({ type: 'removed', text: a[i++] });
  }
  while (j < m) {
    rawSegments.push({ type: 'added', text: b[j++] });
  }

  // Merge adjacent segments of the same type for clean rendering
  const segments: DiffSegment[] = [];
  let wordsAdded = 0;
  let wordsRemoved = 0;
  let unchangedWords = 0;

  for (const seg of rawSegments) {
    if (isWordToken(seg.text)) {
      if (seg.type === 'added') wordsAdded++;
      else if (seg.type === 'removed') wordsRemoved++;
      else unchangedWords++;
    }

    const prev = segments[segments.length - 1];
    if (prev && prev.type === seg.type) {
      prev.text += seg.text;
    } else {
      segments.push({ ...seg });
    }
  }

  return {
    segments,
    wordsAdded,
    wordsRemoved,
    unchangedWords,
    hasChanges: wordsAdded > 0 || wordsRemoved > 0,
  };
}

export function extractFlaggedPhraseFromExplanation(explanation: string): string | undefined {
  if (!explanation) return undefined;
  const quoted = explanation.match(/"([^"]{3,120})"/);
  if (quoted?.[1]) return quoted[1].trim();
  const singleQuoted = explanation.match(/'([^']{3,120})'/);
  if (singleQuoted?.[1]) return singleQuoted[1].trim();
  return undefined;
}

export function replaceCaseInsensitiveOnce(
  source: string,
  target: string,
  replacement: string
): { text: string; replaced: boolean } {
  if (!target.trim()) return { text: source, replaced: false };
  const idx = source.toLowerCase().indexOf(target.toLowerCase());
  if (idx === -1) return { text: source, replaced: false };
  return {
    text: source.slice(0, idx) + replacement + source.slice(idx + target.length),
    replaced: true,
  };
}

export interface RedlineIssueInput {
  explanation: string;
  suggestedFix: string;
  status: string;
}

/**
 * Derives both the original pre-fix submission and a proposed compliant copy
 * (previewing what applying all remaining OPEN suggested fixes produces).
 */
export function buildRedlineTexts(
  currentText: string,
  snapshotOriginalText: string | null | undefined,
  issues: RedlineIssueInput[]
): {
  originalText: string;
  proposedText: string;
  appliedDiffAvailable: boolean;
  proposedDiffAvailable: boolean;
} {
  let originalText = (snapshotOriginalText || '').trim();

  if (!originalText) {
    // Reconstruct pre-fix text from accepted issues when no snapshot log existed yet
    let reconstructed = currentText;
    for (const issue of issues) {
      if (issue.status !== 'ACCEPTED' && issue.status !== 'RULE_CREATED') continue;
      const phrase = extractFlaggedPhraseFromExplanation(issue.explanation);
      if (phrase && issue.suggestedFix) {
        const res = replaceCaseInsensitiveOnce(reconstructed, issue.suggestedFix, phrase);
        if (res.replaced) {
          reconstructed = res.text;
        }
      }
    }
    originalText = reconstructed;
  }

  // Compute proposed text by applying all OPEN issues' suggested fixes
  let proposedText = currentText;
  for (const issue of issues) {
    if (issue.status !== 'OPEN') continue;
    const phrase = extractFlaggedPhraseFromExplanation(issue.explanation);
    if (phrase && issue.suggestedFix) {
      const res = replaceCaseInsensitiveOnce(proposedText, phrase, issue.suggestedFix);
      if (res.replaced) {
        proposedText = res.text;
      }
    }
  }

  return {
    originalText,
    proposedText,
    appliedDiffAvailable: originalText.trim() !== currentText.trim(),
    proposedDiffAvailable: proposedText.trim() !== currentText.trim(),
  };
}
