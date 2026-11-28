export type HeroIndustryKey = 'saas' | 'finance' | 'healthcare';

export interface HeroIndustryPreset {
  key: HeroIndustryKey;
  label: string;
  draftCode: string;
  sampleCopy: string;
}

export interface HeroClaimFinding {
  ruleId: string;
  ruleTitle: string;
  severity: 'HIGH' | 'MEDIUM';
  flaggedPhrase: string;
  why: string;
  factGap: string;
  suggestedFix: string;
}

export interface HeroClaimEvaluation {
  status: 'flagged' | 'clean';
  finding: HeroClaimFinding | null;
}

export const HERO_INDUSTRY_PRESETS: HeroIndustryPreset[] = [
  {
    key: 'saas',
    label: 'SaaS',
    draftCode: 'Draft #042',
    sampleCopy:
      'Our platform guarantees the fastest enterprise deployment in the industry with 100% unbreakable security.',
  },
  {
    key: 'finance',
    label: 'Finance',
    draftCode: 'Draft #118',
    sampleCopy:
      'Apex Treasury delivers guaranteed 6.4% APY returns on corporate cash with zero market risk.',
  },
  {
    key: 'healthcare',
    label: 'Healthcare',
    draftCode: 'Draft #205',
    sampleCopy:
      'CareSync cures chronic patient delays with 100% breach-proof HIPAA telemetry across clinics.',
  },
];

interface RulePattern {
  pattern: RegExp;
  ruleId: string;
  ruleTitle: string;
  severity: 'HIGH' | 'MEDIUM';
  why: string;
  factGap: string;
  suggestedFix: string;
}

const RULE_PATTERNS: RulePattern[] = [
  {
    pattern: /guarantees the fastest[^.,;!?]*/i,
    ruleId: 'BR-014 v2',
    ruleTitle: 'Unsupported performance superlative',
    severity: 'HIGH',
    why: 'Absolute speed guarantees require a dated, third-party benchmark in your Fact Vault before publication.',
    factGap: 'No active deployment-speed benchmark linked in Fact Vault',
    suggestedFix: 'delivers rapid enterprise deployment—typically live within 14 days',
  },
  {
    pattern: /(?:100%\s+)?unbreakable security/i,
    ruleId: 'SEC-004 v1',
    ruleTitle: 'Absolute security guarantee prohibited',
    severity: 'HIGH',
    why: 'Claiming "unbreakable" security exposes legal liability under FTC truthfulness guidelines.',
    factGap: 'Replace with verified SOC 2 Type II or encryption scope anchor',
    suggestedFix: 'SOC 2 Type II audited security controls',
  },
  {
    pattern: /guaranteed\s+[0-9.]+%\s+APY\s+returns?/i,
    ruleId: 'FIN-002 v3',
    ruleTitle: 'Prohibited guaranteed yield claim',
    severity: 'HIGH',
    why: 'FINRA/SEC marketing rules prohibit framing variable treasury yields as guaranteed fixed returns.',
    factGap: 'Rate effective date and variable APY disclosure missing',
    suggestedFix: 'variable yields up to 6.4% APY (subject to market rates)',
  },
  {
    pattern: /zero(?:\s+market)?\s+risk/i,
    ruleId: 'FIN-009 v1',
    ruleTitle: 'Zero-risk investment claim',
    severity: 'HIGH',
    why: 'Saying "zero risk" misleads regulated buyers by omitting custody, liquidity, or market disclosures.',
    factGap: 'Missing FDIC/custodial coverage limits in Fact Vault',
    suggestedFix: 'institutional-grade risk controls with transparent disclosures',
  },
  {
    pattern: /cures\s+chronic[^.,;!?]*/i,
    ruleId: 'MED-003 v2',
    ruleTitle: 'Unsubstantiated clinical cure claim',
    severity: 'HIGH',
    why: 'Words like "cures" trigger FDA/FTC clinical substantiation requirements unless backed by an approved trial.',
    factGap: 'No approved clinical trial citation attached in Fact Vault',
    suggestedFix: 'helps clinical teams reduce patient scheduling delays',
  },
  {
    pattern: /(?:100%\s+)?breach-proof/i,
    ruleId: 'MED-011 v1',
    ruleTitle: 'Absolute HIPAA privacy guarantee',
    severity: 'HIGH',
    why: 'Healthcare privacy rules prohibit guaranteeing zero possibility of a security incident.',
    factGap: 'Cite annual HIPAA readiness attestation instead of absolute immunity',
    suggestedFix: 'HIPAA-aligned encrypted',
  },
  {
    pattern: /\b(fastest|number\s*one|#1|best-in-class|100%\s+guaranteed|risk-free|lowest price|carbon neutral)\b/i,
    ruleId: 'BR-021 v1',
    ruleTitle: 'Unverified marketing superlative',
    severity: 'MEDIUM',
    why: 'Superlative and absolute claims must reference an unexpired Fact Vault record with source and date.',
    factGap: 'Missing approved source citation in Fact Vault',
    suggestedFix: 'independently benchmarked',
  },
];

export function evaluateHeroClaim(copy: string): HeroClaimEvaluation {
  const trimmed = copy.trim();
  if (!trimmed) {
    return { status: 'clean', finding: null };
  }

  for (const rule of RULE_PATTERNS) {
    const match = trimmed.match(rule.pattern);
    if (match && match[0]) {
      return {
        status: 'flagged',
        finding: {
          ruleId: rule.ruleId,
          ruleTitle: rule.ruleTitle,
          severity: rule.severity,
          flaggedPhrase: match[0],
          why: rule.why,
          factGap: rule.factGap,
          suggestedFix: rule.suggestedFix,
        },
      };
    }
  }

  return { status: 'clean', finding: null };
}

export function applyHeroFixToCopy(copy: string, finding: HeroClaimFinding): string {
  const idx = copy.indexOf(finding.flaggedPhrase);
  if (idx === -1) return copy;
  return (
    copy.slice(0, idx) +
    finding.suggestedFix +
    copy.slice(idx + finding.flaggedPhrase.length)
  );
}
