export type FreshnessStatus = 'FRESH' | 'EXPIRING_SOON' | 'EXPIRED';

export interface FactFreshnessInput {
  id: string;
  claim: string;
  evidenceSource: string;
  expiryDate: Date | string;
  status: string;
}

export interface DraftReferenceInput {
  id: string;
  title: string;
  bodyText: string;
  status: string;
}

export interface DriftedDraftMatch {
  draftId: string;
  draftTitle: string;
  draftStatus: string;
  matchedTerms: string[];
}

export interface EnrichedFactItem {
  id: string;
  claim: string;
  evidenceSource: string;
  expiryDate: string;
  status: string;
  freshness: FreshnessStatus;
  daysRemaining: number;
  driftedDrafts: DriftedDraftMatch[];
}

export interface EvidenceFreshnessSummary {
  totalFacts: number;
  freshCount: number;
  expiringSoonCount: number;
  expiredCount: number;
  driftedDraftsCount: number;
  enrichedFacts: EnrichedFactItem[];
}

const STOP_WORDS = new Set([
  'that',
  'this',
  'with',
  'from',
  'have',
  'been',
  'were',
  'will',
  'your',
  'their',
  'about',
  'over',
  'under',
  'more',
  'than',
  'into',
  'also',
  'only',
  'such',
  'each',
  'which',
  'when',
  'where',
  'while',
  'using',
  'based',
  'across',
  'every',
  'within',
  'without',
  'through',
  'during',
  'between',
  'including',
  'guaranteed',
  'verified',
  'approved',
  'report',
  'audit',
  'study',
  'company',
  'platform',
  'product',
  'service',
  'customers',
  'users',
]);

/**
 * Computes deterministic freshness state and days remaining for a Fact Vault record.
 */
export function evaluateFactFreshness(
  expiryDate: Date | string,
  status: string,
  now: Date = new Date()
): { freshness: FreshnessStatus; daysRemaining: number } {
  const parsed = expiryDate instanceof Date ? expiryDate : new Date(expiryDate);
  if (Number.isNaN(parsed.getTime())) {
    return {
      freshness: status.toUpperCase() === 'EXPIRED' ? 'EXPIRED' : 'FRESH',
      daysRemaining: 365,
    };
  }

  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const expiryMidnight = new Date(
    parsed.getFullYear(),
    parsed.getMonth(),
    parsed.getDate()
  ).getTime();

  const daysRemaining = Math.ceil((expiryMidnight - startOfToday) / (1000 * 60 * 60 * 24));

  if (status.toUpperCase() === 'EXPIRED' || daysRemaining < 0) {
    return { freshness: 'EXPIRED', daysRemaining };
  }
  if (daysRemaining <= 30) {
    return { freshness: 'EXPIRING_SOON', daysRemaining };
  }
  return { freshness: 'FRESH', daysRemaining };
}

/**
 * Extracts distinctive numeric claims (e.g. "99.99%", "SOC 2", "ISO 27001", "$250,000")
 * and meaningful keywords from a Fact Vault claim to detect evidence drift in drafts.
 */
function extractDistinctiveSignatures(claim: string): {
  strongTokens: string[];
  keywords: string[];
} {
  const strongTokens: string[] = [];
  const patterns = [
    /\b\d+(?:\.\d+)?%/g, // Percentages like 99.9%, 40%
    /\b(?:SOC\s*2(?:\s+Type\s+II?)?|ISO\s*\d{4,5}|HIPAA|GDPR|PCI[\s-]?DSS|FedRAMP|FDA|FTC|AES-?256|TLS\s*1\.\d)\b/gi,
    /\$\d[\d,.]*(?:\s*(?:million|billion|k|m|b))?/gi,
    /\b\d+(?:\.\d+)?x\b/gi,
  ];

  for (const regex of patterns) {
    const matches = claim.match(regex) || [];
    for (const m of matches) {
      const clean = m.trim().toLowerCase();
      if (clean && !strongTokens.includes(clean)) {
        strongTokens.push(clean);
      }
    }
  }

  const words = claim
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 5 && !STOP_WORDS.has(w) && !/^\d+$/.test(w));

  const keywords = Array.from(new Set(words)).slice(0, 8);
  return { strongTokens, keywords };
}

/**
 * Checks whether a draft references a given Fact Vault claim so stale/expiring evidence
 * triggers actionable Drift Alerts before outdated claims go live.
 */
function findMatchingTerms(claim: string, draftText: string): string[] {
  const haystack = draftText.toLowerCase();
  if (!haystack.trim()) return [];

  const { strongTokens, keywords } = extractDistinctiveSignatures(claim);
  const matched: string[] = [];

  for (const tok of strongTokens) {
    if (haystack.includes(tok)) {
      matched.push(tok);
    }
  }

  const matchedKeywords = keywords.filter((kw) => haystack.includes(kw));

  // Trigger drift if either a strong metric/certification token matches OR 2+ distinctive claim keywords match
  if (matched.length > 0) {
    return Array.from(new Set([...matched, ...matchedKeywords.slice(0, 2)]));
  }
  if (matchedKeywords.length >= 2) {
    return matchedKeywords.slice(0, 3);
  }

  return [];
}

export function analyzeEvidenceFreshness(
  facts: FactFreshnessInput[],
  drafts: DraftReferenceInput[],
  now: Date = new Date()
): EvidenceFreshnessSummary {
  let freshCount = 0;
  let expiringSoonCount = 0;
  let expiredCount = 0;
  const driftedDraftIdSet = new Set<string>();

  const enrichedFacts: EnrichedFactItem[] = facts.map((fact) => {
    const { freshness, daysRemaining } = evaluateFactFreshness(
      fact.expiryDate,
      fact.status,
      now
    );

    if (freshness === 'EXPIRED') expiredCount += 1;
    else if (freshness === 'EXPIRING_SOON') expiringSoonCount += 1;
    else freshCount += 1;

    const driftedDrafts: DriftedDraftMatch[] = [];

    if (freshness !== 'FRESH' && drafts.length > 0) {
      for (const draft of drafts) {
        const combined = `${draft.title}\n${draft.bodyText}`;
        const matchedTerms = findMatchingTerms(fact.claim, combined);
        if (matchedTerms.length > 0) {
          driftedDrafts.push({
            draftId: draft.id,
            draftTitle: draft.title || 'Untitled Draft',
            draftStatus: draft.status,
            matchedTerms,
          });
          driftedDraftIdSet.add(draft.id);
        }
      }
    }

    return {
      id: fact.id,
      claim: fact.claim,
      evidenceSource: fact.evidenceSource,
      expiryDate:
        fact.expiryDate instanceof Date
          ? fact.expiryDate.toISOString()
          : new Date(fact.expiryDate).toISOString(),
      status: freshness === 'EXPIRED' ? 'EXPIRED' : fact.status,
      freshness,
      daysRemaining,
      driftedDrafts,
    };
  });

  // Sort expired first, then expiring soon, then fresh
  const rank: Record<FreshnessStatus, number> = {
    EXPIRED: 0,
    EXPIRING_SOON: 1,
    FRESH: 2,
  };
  enrichedFacts.sort((a, b) => {
    if (rank[a.freshness] !== rank[b.freshness]) {
      return rank[a.freshness] - rank[b.freshness];
    }
    return a.daysRemaining - b.daysRemaining;
  });

  return {
    totalFacts: facts.length,
    freshCount,
    expiringSoonCount,
    expiredCount,
    driftedDraftsCount: driftedDraftIdSet.size,
    enrichedFacts,
  };
}
