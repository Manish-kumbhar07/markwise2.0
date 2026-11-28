'use client';

import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  BookOpen,
  Database,
  Sparkles,
  FileCheck2,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import type { OnboardingIndustry } from '@/lib/onboarding-service';
import { submitOnboardingViaApi } from './onboarding-submit';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

const INDUSTRIES: OnboardingIndustry[] = ['Healthcare', 'Finance', 'SaaS', 'Consumer'];

const TEMPLATE_PREVIEW: Record<OnboardingIndustry, string[]> = {
  Healthcare: [
    'No unverified clinical cure claims (HIGH)',
    'HIPAA & patient privacy accuracy (HIGH)',
    'Accessible patient-first language (LOW)',
  ],
  Finance: [
    'No guaranteed return or zero-risk claims (HIGH)',
    'Substantiate APR & fee comparisons (HIGH)',
    'Balanced risk disclosure tone (MEDIUM)',
  ],
  SaaS: [
    'No unverified performance superlatives (HIGH)',
    'Accurate security & compliance claims (HIGH)',
    'Confident, outcome-focused B2B voice (LOW)',
  ],
  Consumer: [
    'Substantiate sustainability & eco claims (HIGH)',
    'Verify promotional & pricing superlatives (MEDIUM)',
    'Clear, transparent customer tone (LOW)',
  ],
};

export default function OnboardingPage() {
  const companyInputRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState(1);
  const [companyName, setCompanyName] = useState('');
  const [industry, setIndustry] = useState<OnboardingIndustry>('SaaS');
  const [ruleMode, setRuleMode] = useState<'template' | 'scratch'>('template');
  const [factClaim, setFactClaim] = useState('');
  const [factSource, setFactSource] = useState('');
  const [pendingAction, setPendingAction] = useState<
    'dashboard' | 'review' | 'skip' | null
  >(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [step1Error, setStep1Error] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const progressPercent = (step / 4) * 100;

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim()) {
      setStep1Error(
        'Enter your company or workspace name to continue, or click Skip to Dashboard.'
      );
      companyInputRef.current?.focus();
      return;
    }
    setStep1Error(null);
    setErrorMessage(null);
    setStep(2);
  };

  const handleComplete = async (
    target: '/dashboard' | '/dashboard/review',
    options?: { skip?: boolean }
  ) => {
    if (isSubmitting) return;
    const isSkip = Boolean(options?.skip);
    setErrorMessage(null);
    setStep1Error(null);
    setPendingAction(isSkip ? 'skip' : target === '/dashboard/review' ? 'review' : 'dashboard');
    setIsSubmitting(true);

    try {
      const result = await submitOnboardingViaApi({
        companyName: companyName.trim() || 'My Workspace',
        industry,
        ruleMode: isSkip ? 'scratch' : ruleMode,
        factClaim: isSkip ? '' : factClaim,
        factSource: isSkip ? '' : factSource,
        destination: isSkip ? '/dashboard' : target,
        skip: isSkip,
      });

      if (!result.success) {
        if (result.redirectTo) {
          window.location.assign(result.redirectTo);
          return;
        }
        setErrorMessage(
          result.error || 'Unable to finish workspace setup. Please try again.'
        );
        setIsSubmitting(false);
        setPendingAction(null);
        return;
      }

      window.location.assign(result.destination);
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error && err.message
          ? err.message
          : 'Unable to finish workspace setup. Please try again.'
      );
      setIsSubmitting(false);
      setPendingAction(null);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--text)] flex flex-col justify-center py-12 px-4 sm:px-6">
      <div className="max-w-2xl w-full mx-auto space-y-8">
        {/* Header & Progress Bar */}
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-[#2E7D5B] dark:bg-[#143326] border border-[#256B4C] dark:border-[#24523E] text-white dark:text-[#ECF4EF] flex items-center justify-center">
                <Shield aria-hidden="true" className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold font-serif">Markwise Setup</span>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-[var(--text-muted)]">
                Step {step} of 4
              </span>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => void handleComplete('/dashboard', { skip: true })}
                className="text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text)] underline underline-offset-4 cursor-pointer disabled:opacity-50"
              >
                {pendingAction === 'skip' ? 'Opening Dashboard…' : 'Skip setup'}
              </button>
            </div>
          </div>

          <div
            className="w-full h-2 bg-[var(--border)] rounded-full overflow-hidden"
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Onboarding progress"
          >
            <motion.div
              className="h-full bg-[#2E7D5B] dark:bg-[#58C48F]"
              initial={false}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.25 }}
            />
          </div>
        </div>

        {/* Wizard Card */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg shadow-sm p-6 sm:p-8 space-y-5">
          {errorMessage && (
            <div
              role="alert"
              aria-live="assertive"
              className="rounded-lg border border-red-500/40 bg-red-500/10 p-3.5 text-sm text-red-700 dark:text-red-300 flex items-center gap-2.5 text-left"
            >
              <AlertCircle aria-hidden="true" className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.form
                key="step-1"
                onSubmit={handleStep1Submit}
                noValidate
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="space-y-1.5">
                  <h1 className="text-2xl font-bold font-serif text-[var(--text)]">
                    Tell us about your brand
                  </h1>
                  <p className="text-sm text-[var(--text-muted)]">
                    We&apos;ll tailor your workspace and compliance templates to your industry.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="company-name"
                      className="block text-sm font-medium text-[var(--text)]"
                    >
                      Company Name
                    </label>
                    <Input
                      ref={companyInputRef}
                      id="company-name"
                      value={companyName}
                      onChange={(e) => {
                        setCompanyName(e.target.value);
                        if (step1Error && e.target.value.trim()) {
                          setStep1Error(null);
                        }
                      }}
                      placeholder="e.g., Acme Health Systems"
                      aria-invalid={Boolean(step1Error)}
                      autoFocus
                    />
                    {step1Error && (
                      <p className="text-xs text-red-600 dark:text-red-400 font-medium">
                        {step1Error}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="industry-select"
                      className="block text-sm font-medium text-[var(--text)]"
                    >
                      Industry
                    </label>
                    <select
                      id="industry-select"
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value as OnboardingIndustry)}
                      className="w-full h-10 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 text-sm text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[#2E7D5B] dark:focus:ring-[#58C48F]"
                    >
                      {INDUSTRIES.map((ind) => (
                        <option key={ind} value={ind}>
                          {ind}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isSubmitting}
                    onClick={() => void handleComplete('/dashboard', { skip: true })}
                  >
                    {pendingAction === 'skip' ? (
                      <>
                        <Loader2 aria-hidden="true" className="w-4 h-4 animate-spin" />
                        <span>Opening Dashboard…</span>
                      </>
                    ) : (
                      <span>Skip to Dashboard</span>
                    )}
                  </Button>

                  <Button type="submit" variant="primary" disabled={isSubmitting}>
                    <span>Continue</span>
                    <ArrowRight aria-hidden="true" className="w-4 h-4" />
                  </Button>
                </div>
              </motion.form>
            )}

            {step === 2 && (
              <motion.div
                key="step-2"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="space-y-1.5">
                  <h1 className="text-2xl font-bold font-serif text-[var(--text)]">
                    Import your brand rules
                  </h1>
                  <p className="text-sm text-[var(--text-muted)]">
                    Start instantly with 3 pre-built {industry} compliance rules or start from scratch.
                  </p>
                </div>

                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => setRuleMode('template')}
                    className={`w-full text-left p-4 rounded-lg border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E7D5B] focus-visible:ring-offset-2 ${
                      ruleMode === 'template'
                        ? 'border-[#2E7D5B] dark:border-[#58C48F] bg-[#2E7D5B]/5 dark:bg-[#58C48F]/10'
                        : 'border-[var(--border)] bg-[var(--background)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-sm font-bold text-[var(--text)] inline-flex items-center gap-2">
                        <BookOpen aria-hidden="true" className="w-4 h-4 text-[#2E7D5B] dark:text-[#58C48F]" />
                        <span>Use {industry} Template</span>
                      </span>
                      <Badge variant="success">Recommended</Badge>
                    </div>
                    <ul className="space-y-1.5 text-sm text-[var(--text-muted)] pl-6 list-disc">
                      {TEMPLATE_PREVIEW[industry].map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRuleMode('scratch')}
                    className={`w-full text-left p-4 rounded-lg border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E7D5B] focus-visible:ring-offset-2 ${
                      ruleMode === 'scratch'
                        ? 'border-[#2E7D5B] dark:border-[#58C48F] bg-[#2E7D5B]/5 dark:bg-[#58C48F]/10'
                        : 'border-[var(--border)] bg-[var(--background)]'
                    }`}
                  >
                    <span className="text-sm font-bold text-[var(--text)] block">
                      Create from scratch
                    </span>
                    <span className="text-sm text-[var(--text-muted)]">
                      Start with an empty rulebook and add custom rules later.
                    </span>
                  </button>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <Button type="button" variant="outline" onClick={() => setStep(1)}>
                    <ArrowLeft aria-hidden="true" className="w-4 h-4" />
                    <span>Back</span>
                  </Button>
                  <Button type="button" variant="primary" onClick={() => setStep(3)}>
                    <span>Continue</span>
                    <ArrowRight aria-hidden="true" className="w-4 h-4" />
                  </Button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.form
                key="step-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  setStep(4);
                }}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="space-y-1.5">
                  <h1 className="text-2xl font-bold font-serif text-[var(--text)]">
                    Add your first fact
                  </h1>
                  <p className="text-sm text-[var(--text-muted)]">
                    Link an approved marketing claim to its supporting evidence in your Fact Vault (optional).
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="fact-claim"
                      className="block text-sm font-medium text-[var(--text)]"
                    >
                      Verified Claim
                    </label>
                    <Input
                      id="fact-claim"
                      value={factClaim}
                      onChange={(e) => setFactClaim(e.target.value)}
                      placeholder="e.g., SOC 2 Type II audited across all production systems"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="fact-source"
                      className="block text-sm font-medium text-[var(--text)]"
                    >
                      Evidence Source
                    </label>
                    <Input
                      id="fact-source"
                      value={factSource}
                      onChange={(e) => setFactSource(e.target.value)}
                      placeholder="e.g., Annual Trust Audit Report (2026)"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <Button type="button" variant="outline" onClick={() => setStep(2)}>
                    <ArrowLeft aria-hidden="true" className="w-4 h-4" />
                    <span>Back</span>
                  </Button>
                  <Button type="submit" variant="primary">
                    <span>Continue</span>
                    <ArrowRight aria-hidden="true" className="w-4 h-4" />
                  </Button>
                </div>
              </motion.form>
            )}

            {step === 4 && (
              <motion.div
                key="step-4"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-6 text-center"
              >
                <div className="w-14 h-14 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                  <Sparkles aria-hidden="true" className="w-7 h-7" />
                </div>

                <div className="space-y-1.5 max-w-md mx-auto">
                  <h1 className="text-2xl font-bold font-serif text-[var(--text)]">
                    Review your first content
                  </h1>
                  <p className="text-sm text-[var(--text-muted)]">
                    Your workspace <strong>{companyName || 'My Workspace'}</strong> is ready. Jump straight into a sample review or open your dashboard.
                  </p>
                </div>

                <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-4 text-left space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-[var(--text)]">
                    <CheckCircle aria-hidden="true" className="w-4 h-4 text-emerald-500" />
                    <span>
                      Industry: <strong>{industry}</strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[var(--text)]">
                    <BookOpen aria-hidden="true" className="w-4 h-4 text-[#2E7D5B] dark:text-[#58C48F]" />
                    <span>
                      Rules:{' '}
                      <strong>
                        {ruleMode === 'template'
                          ? `3 ${industry} template rules`
                          : 'Start from scratch'}
                      </strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[var(--text)]">
                    <Database aria-hidden="true" className="w-4 h-4 text-[#256B4C] dark:text-[#A7ECC5]" />
                    <span>
                      Fact Vault:{' '}
                      <strong>
                        {factClaim ? '1 verified claim added' : 'Ready to add facts'}
                      </strong>
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isSubmitting}
                    onClick={() => setStep(3)}
                  >
                    <ArrowLeft aria-hidden="true" className="w-4 h-4" />
                    <span>Back</span>
                  </Button>

                  <div className="flex flex-wrap items-center gap-3">
                    <Button
                      type="button"
                      variant="secondary"
                      disabled={isSubmitting}
                      onClick={() => void handleComplete('/dashboard')}
                    >
                      {isSubmitting && pendingAction === 'dashboard' ? (
                        <Loader2 aria-hidden="true" className="w-4 h-4 animate-spin" />
                      ) : null}
                      <span>Go to Dashboard</span>
                    </Button>

                    <Button
                      type="button"
                      variant="primary"
                      disabled={isSubmitting}
                      onClick={() => void handleComplete('/dashboard/review')}
                    >
                      {isSubmitting && pendingAction === 'review' ? (
                        <Loader2 aria-hidden="true" className="w-4 h-4 animate-spin" />
                      ) : (
                        <FileCheck2 aria-hidden="true" className="w-4 h-4" />
                      )}
                      <span>Review Sample Draft</span>
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
