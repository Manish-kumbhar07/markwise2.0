export interface RulebookRuleTemplate {
  key: string;
  title: string;
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  type: 'LEGAL' | 'TERMINOLOGY' | 'TONE' | 'STYLE';
  citation: string;
  definition: string;
  sampleViolation: string;
  sampleFix: string;
}

export interface RulebookPack {
  id: string;
  name: string;
  shortName: string;
  industry: string;
  tagline: string;
  description: string;
  frameworks: string[];
  accent: 'emerald' | 'coral' | 'blue' | 'amber';
  rules: RulebookRuleTemplate[];
}

export const INDUSTRY_RULEBOOK_PACKS: RulebookPack[] = [
  {
    id: 'fintech-ftc',
    name: 'FinTech & FTC Advertising Compliance',
    shortName: 'FinTech / FTC',
    industry: 'Financial Services',
    tagline: 'Guardrails for yield claims, APR disclosures, and investment marketing.',
    description:
      'Enforces FTC Section 5 substantiation standards, SEC Marketing Rule balance requirements, and clear consumer fee disclosures across landing pages, ads, and emails.',
    frameworks: ['FTC Section 5', 'SEC Marketing Rule', 'CFPB'],
    accent: 'emerald',
    rules: [
      {
        key: 'ftc-no-guaranteed-returns',
        title: 'Prohibit Guaranteed Financial Return Claims',
        severity: 'HIGH',
        type: 'LEGAL',
        citation: 'SEC Rule 206(4)-1 / FTC Sec. 5',
        definition:
          'Never promise guaranteed returns, risk-free profits, or certain investment outcomes. Always qualify financial performance projections with market-risk context and avoid words like "guaranteed return", "certain profit", or "cannot lose".',
        sampleViolation: 'Our automated treasury account guarantees 8% annual returns with zero downside.',
        sampleFix: 'Our automated treasury account targets competitive yields; rates are variable and subject to market conditions.',
      },
      {
        key: 'ftc-apr-fee-disclosure',
        title: 'Mandatory APR, Fee & Eligibility Disclosures',
        severity: 'HIGH',
        type: 'LEGAL',
        citation: 'TILA Reg Z / CFPB',
        definition:
          'Any copy quoting interest rates, APY/APR figures, "free" accounts, or promotional bonuses must clearly state whether rates are variable, subject to credit approval, or require qualifying terms and fees.',
        sampleViolation: 'Get an instant credit line at 4.9% APR with zero fees forever.',
        sampleFix: 'Qualified applicants may receive rates starting at 4.9% variable APR. Terms, eligibility criteria, and fee schedules apply.',
      },
      {
        key: 'ftc-substantiated-benchmarks',
        title: 'Substantiated Performance & Savings Comparisons',
        severity: 'HIGH',
        type: 'TERMINOLOGY',
        citation: 'FTC Policy Statement on Substantiation',
        definition:
          'Comparative claims such as "fastest transfers", "lowest fees in the industry", or "save 40% vs. banks" must cite a verified Fact Vault benchmark, date range, and comparison baseline.',
        sampleViolation: 'The fastest and cheapest cross-border payments platform on the market.',
        sampleFix: 'Cross-border settlements completed in under 2 business days based on Q1 internal corridor averages.',
      },
      {
        key: 'ftc-no-risk-free-copy',
        title: 'Avoid Unqualified "Risk-Free" Financial Phrasing',
        severity: 'MEDIUM',
        type: 'LEGAL',
        citation: 'FINRA Rule 2210',
        definition:
          'Do not describe financial products, crypto assets, or lending offers as "risk-free", "100% safe", or "foolproof". Specify exact protections (such as FDIC pass-through coverage limits) instead of blanket safety claims.',
        sampleViolation: 'Your funds are 100% safe and completely risk-free in every market.',
        sampleFix: 'Eligible deposits are held with partner banks and qualify for FDIC pass-through insurance up to $250,000 per depositor.',
      },
      {
        key: 'ftc-testimonial-disclaimer',
        title: 'Clear Testimonial & Hypothetical Results Framing',
        severity: 'MEDIUM',
        type: 'STYLE',
        citation: 'FTC 16 CFR Part 255',
        definition:
          'Customer testimonials or illustrative ROI calculators highlighting atypical earnings or savings must disclose that individual outcomes vary and past performance does not guarantee future results.',
        sampleViolation: 'Customer Jane doubled her savings in 60 days — you will too.',
        sampleFix: 'Customer results vary based on account activity and market conditions; past performance does not guarantee future results.',
      },
    ],
  },
  {
    id: 'healthcare-hipaa-fda',
    name: 'Healthcare, HIPAA & FDA Claims',
    shortName: 'Healthcare / HIPAA',
    industry: 'Health & Life Sciences',
    tagline: 'Prevents unapproved clinical claims, PHI leaks, and overbroad HIPAA statements.',
    description:
      'Protects digital health, biotech, and wellness teams from unauthorized disease-treatment claims, unverified clinical statistics, and inaccurate HIPAA compliance wording.',
    frameworks: ['FDA 21 CFR', 'HIPAA Privacy', 'FTC Health'],
    accent: 'coral',
    rules: [
      {
        key: 'fda-no-unapproved-cure',
        title: 'Prohibit Unapproved Cure, Treat, or Prevent Claims',
        severity: 'HIGH',
        type: 'LEGAL',
        citation: 'FDA 21 CFR 101.93',
        definition:
          'Unless explicitly cleared by the FDA and documented in the Fact Vault, never state that a product, app, or supplement cures, treats, diagnoses, or prevents a specific disease or medical condition.',
        sampleViolation: 'Our wearable sensor prevents heart disease and cures chronic insomnia.',
        sampleFix: 'Our wearable sensor tracks wellness metrics designed to help you monitor sleep and heart-rate trends.',
      },
      {
        key: 'fda-clinical-evidence-anchor',
        title: 'Clinically Proven Claims Require Peer-Reviewed Evidence',
        severity: 'HIGH',
        type: 'TERMINOLOGY',
        citation: 'FTC Health Products Compliance Guidance',
        definition:
          'Phrases like "clinically proven", "doctor recommended", or specific efficacy percentages must link to a verified, unexpired clinical study in the Fact Vault with clear sample context.',
        sampleViolation: 'Clinically proven to reduce stress by 94% in just one week.',
        sampleFix: 'In an internal 8-week user survey (n=240), participants reported improved daily relaxation habits.',
      },
      {
        key: 'hipaa-scope-baa-precision',
        title: 'HIPAA Compliance Scope & BAA Precision',
        severity: 'HIGH',
        type: 'LEGAL',
        citation: 'HIPAA 45 CFR § 164.502',
        definition:
          'Do not claim a software tool is "HIPAA certified" (no official federal certification exists). State that the platform supports HIPAA-compliant workflows upon execution of a Business Associate Agreement (BAA).',
        sampleViolation: 'Our platform is officially HIPAA-certified out of the box for every plan.',
        sampleFix: 'Our enterprise tier supports HIPAA-compliant workflows and includes a signed Business Associate Agreement (BAA).',
      },
      {
        key: 'health-medical-advice-disclaimer',
        title: 'Non-Medical Advice Framing for Wellness Copy',
        severity: 'MEDIUM',
        type: 'STYLE',
        citation: 'Clinical Governance Standard',
        definition:
          'Consumer-facing diagnostic, AI triage, or wellness recommendations must clarify that informational outputs do not replace professional medical advice, diagnosis, or treatment.',
        sampleViolation: 'Use our AI symptom checker instead of visiting a physician.',
        sampleFix: 'Our AI triage assistant provides general health information and does not replace professional medical evaluation.',
      },
      {
        key: 'hipaa-phi-case-study-guard',
        title: 'No Identifiable Patient Data in Marketing Stories',
        severity: 'HIGH',
        type: 'LEGAL',
        citation: 'HIPAA Safe Harbor § 164.514(b)',
        definition:
          'Never include full patient names, specific treatment dates, medical record numbers, or identifiable clinic details in case studies or testimonials unless explicit written HIPAA authorization is verified.',
        sampleViolation: 'Patient John Doe (DOB 04/12/1978) completed oncology care at St. Jude Ward 4.',
        sampleFix: 'A de-identified outpatient case study showed improved appointment adherence over 6 months.',
      },
    ],
  },
  {
    id: 'saas-security-trust',
    name: 'Enterprise SaaS Security & Trust',
    shortName: 'SaaS / SOC 2',
    industry: 'B2B Software & AI',
    tagline: 'Enforces accurate SOC 2, ISO 27001, uptime SLA, and responsible AI statements.',
    description:
      'Eliminates security over-promises, inaccurate compliance certifications, and unverified AI accuracy claims before enterprise procurement or legal teams flag them.',
    frameworks: ['SOC 2 Type II', 'ISO 27001', 'GDPR / EU AI Act'],
    accent: 'blue',
    rules: [
      {
        key: 'saas-no-unhackable-claims',
        title: 'Prohibit Absolute "100% Unhackable" Security Claims',
        severity: 'HIGH',
        type: 'LEGAL',
        citation: 'FTC Data Security Enforcement',
        definition:
          'Never claim systems are "100% secure", "unhackable", "breach-proof", or "zero vulnerabilities". Describe concrete controls such as AES-256 encryption, RBAC, and continuous penetration testing.',
        sampleViolation: 'Our cloud vault is 100% unhackable and guarantees zero data breaches.',
        sampleFix: 'Our cloud vault protects customer data with AES-256 encryption at rest, TLS 1.3 in transit, and annual third-party penetration tests.',
      },
      {
        key: 'saas-uptime-sla-precision',
        title: 'Uptime SLA & Availability Precision',
        severity: 'HIGH',
        type: 'TERMINOLOGY',
        citation: 'Enterprise SLA Governance',
        definition:
          'Avoid "100% uptime" or "never goes down". Quote only the contractually supported SLA tier (e.g., 99.9% uptime SLA for Enterprise plans) verified in your Fact Vault.',
        sampleViolation: 'Experience 100% uptime with zero downtime guaranteed for all users.',
        sampleFix: 'Enterprise plans include a 99.9% monthly uptime SLA backed by multi-region failover.',
      },
      {
        key: 'saas-certified-vs-compliant',
        title: 'Distinguish Audited Certifications vs. Alignment',
        severity: 'HIGH',
        type: 'LEGAL',
        citation: 'AICPA SOC 2 / ISO 27001',
        definition:
          'Do not say "SOC 2 Certified" (SOC 2 is an attestation/report, not a certification) or claim ISO 27001 certification unless an active, unexpired certificate exists in the Fact Vault.',
        sampleViolation: 'We are SOC 2 Certified and fully GDPR-certified worldwide.',
        sampleFix: 'We maintain a SOC 2 Type II attestation report and architect controls aligned with GDPR data-protection principles.',
      },
      {
        key: 'saas-encryption-residency-accuracy',
        title: 'Accurate Encryption & Data Residency Terminology',
        severity: 'MEDIUM',
        type: 'TERMINOLOGY',
        citation: 'ISO 27001 A.8.24',
        definition:
          'Replace vague buzzwords like "military-grade encryption" or "bank-level security" with verifiable technical standards (AES-256 at rest, TLS 1.3 in transit) and accurate regional hosting scopes.',
        sampleViolation: 'Protected by military-grade encryption stored in your local country.',
        sampleFix: 'Protected by AES-256 encryption at rest and TLS 1.3 in transit, with configurable US and EU data-residency regions.',
      },
      {
        key: 'saas-responsible-ai-framing',
        title: 'Responsible AI Accuracy & Human-in-the-Loop Framing',
        severity: 'MEDIUM',
        type: 'TONE',
        citation: 'EU AI Act / NIST AI RMF',
        definition:
          'Never claim AI features are "100% accurate", "hallucination-free", or "replace legal counsel". Position AI as an assistive governance copilot paired with deterministic citations and human approval.',
        sampleViolation: 'Our AI is 100% hallucination-free and eliminates the need for legal review.',
        sampleFix: 'Our AI assists review teams with rule-cited suggestions and human-in-the-loop sign-off workflows.',
      },
    ],
  },
  {
    id: 'sustainability-esg',
    name: 'EU & Global Anti-Greenwashing (ESG)',
    shortName: 'ESG / Green Claims',
    industry: 'Climate & Consumer Goods',
    tagline: 'Prevents vague eco-claims and enforces verifiable carbon and lifecycle metrics.',
    description:
      'Aligns brand sustainability statements with the EU Empowering Consumers / Green Claims Directives and US FTC Green Guides by requiring scoped, verifiable environmental evidence.',
    frameworks: ['EU Green Claims', 'FTC Green Guides', 'ISO 14021'],
    accent: 'amber',
    rules: [
      {
        key: 'esg-no-vague-eco-friendly',
        title: 'Prohibit Unqualified "Eco-Friendly" or "100% Green" Claims',
        severity: 'HIGH',
        type: 'LEGAL',
        citation: 'EU Green Claims / FTC 16 CFR 260.4',
        definition:
          'Avoid broad, unqualified environmental labels such as "eco-friendly", "green", "planet-positive", or "100% sustainable". Specify the exact measurable attribute (e.g., 85% post-consumer recycled aluminum).',
        sampleViolation: 'Our packaging is 100% eco-friendly and completely green.',
        sampleFix: 'Our outer cartons are made from 85% post-consumer recycled fiber and are curbside recyclable in standard municipal programs.',
      },
      {
        key: 'esg-carbon-neutral-transparency',
        title: 'Carbon Neutral & Net-Zero Offset Transparency',
        severity: 'HIGH',
        type: 'TERMINOLOGY',
        citation: 'EU Directive 2024/825',
        definition:
          'Do not claim a product is "carbon neutral" or "climate neutral" based solely on carbon offsets without clearly disclosing emissions reductions versus verified offset reliance and reporting boundaries.',
        sampleViolation: 'Every shipment is 100% carbon neutral with zero climate impact.',
        sampleFix: 'We reduced per-shipment logistics emissions by 18% since 2023 and purchase verified third-party carbon credits for residual Scope 1–2 emissions.',
      },
      {
        key: 'esg-lifecycle-scope-metrics',
        title: 'Lifecycle Scope Required for Emissions Reduction Metrics',
        severity: 'MEDIUM',
        type: 'TERMINOLOGY',
        citation: 'ISO 14040 / GHG Protocol',
        definition:
          'Any percentage reduction claim (e.g., "50% lower carbon footprint") must specify the comparison baseline, measurement year, and lifecycle boundary (cradle-to-gate or full lifecycle).',
        sampleViolation: 'Our new model cuts carbon emissions in half.',
        sampleFix: 'Cradle-to-gate manufacturing emissions are 48% lower compared to our 2022 baseline model per third-party LCA audit.',
      },
      {
        key: 'esg-third-party-certifications',
        title: 'Verified Third-Party Eco-Certification Naming',
        severity: 'MEDIUM',
        type: 'LEGAL',
        citation: 'FTC 16 CFR 260.6',
        definition:
          'Only reference recognized third-party environmental certifications (such as FSC, Energy Star, or B Corp) when active certification proof is stored in the Fact Vault; do not invent proprietary "certified green" seals.',
        sampleViolation: 'Certified Green Seal approved for zero environmental harm.',
        sampleFix: 'Paperboard packaging uses FSC-certified fiber (License #FSC-C000000 verified in Fact Vault).',
      },
    ],
  },
];

export function getRulebookPackById(packId: string): RulebookPack | undefined {
  return INDUSTRY_RULEBOOK_PACKS.find((p) => p.id === packId);
}
