'use client';

import React, { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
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
import { completeOnboarding, type OnboardingIndustry } from '@/app/actions/onboarding';
import { executeOnboardingStep4 } from './onboarding-submit';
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
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [step, setStep] = useState(1);
  const [companyName, setCompanyName] = useState('');
  const [industry, setIndustry] = useState<OnboardingIndustry>('SaaS');
  const [ruleMode, setRuleMode] = useState<'template' | 'scratch'>('template');
  const [factClaim, setFactClaim] = useState('');
  const [factSource, setFactSource] = useState('');
  const [pendingTarget, setPendingTarget] = useState<'/dashboard' | '/dashboard/review'>('/dashboard');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const progressPercent = (step / 4) * 100;

  const handleComplete = (target: '/dashboard' | '/dashboard/review') => {
    if (isPending || isSubmitting) return;
    setErrorMessage(null);
    setPendingTarget(target);
    setIsSubmitting(true);

    const formData = new FormData();
    formData.set('companyName', companyName);
    formData.set('industry', industry);
    formData.set('ruleMode', ruleMode);
    formData.set('factClaim', factClaim);
    formData.set('factSource', factSource);
    formData.set('destination', target);

    startTransition(async () => {
      await executeOnboardingStep4({
        formData,
        runAction: completeOnboarding,
        onSuccess: (destination) => {
          router.refresh();
          router.push(destination);
        },
        onError: (message) => {
          setErrorMessage(message);
        },
        onFinally: () => {
          setIsSubmitting(false);
        },
      });
    });
  };

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--text)] flex flex-col justify-center py-12 px-4 sm:px-6">
      <div className="max-w-2xl w-full mx-auto space-y-8">
        {/* Header & Progress Bar */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-[#11212D] border border-[#253745] text-[#CCD0CE] flex items-center justify-center">
                <Shield aria-hidden="true" className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold font-serif">Markwise Setup</span>
            </div>
            <span className="text-sm font-medium text-[var(--text-muted)]">
              Step {step} of 4
            </span>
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
              className="h-full bg-[#F47745]"
              initial={false}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.25 }}
            />
          </div>
        </div>

        {/* Wizard Card */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg shadow-sm p-6 sm:p-8">

          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step-1"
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
                      id="company-name"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="e.g., Acme Health Systems"
                      required
                    />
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
                      className="w-full h-10 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 text-sm text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[#F47745]"
                    >
                      {INDUSTRIES.map((ind) => (
                        <option key={ind} value={ind}>
                          {ind}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <Button
                    type="button"
                    variant="primary"
                    disabled={!companyName.trim()}
                    onClick={() => setStep(2)}
                  >
                    <span>Continue</span>
                    <ArrowRight aria-hidden="true" className="w-4 h-4" />
                  </Button>
                </div>
              </motion.div>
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
                    className={`w-full text-left p-4 rounded-lg border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F47745] focus-visible:ring-offset-2 ${
                      ruleMode === 'template'
                        ? 'border-[#F47745] bg-[#F47745]/5'
                        : 'border-[var(--border)] bg-[var(--background)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-sm font-bold text-[var(--text)] inline-flex items-center gap-2">
                        <BookOpen aria-hidden="true" className="w-4 h-4 text-[#F47745]" />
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
                    className={`w-full text-left p-4 rounded-lg border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F47745] focus-visible:ring-offset-2 ${
                      ruleMode === 'scratch'
                        ? 'border-[#F47745] bg-[#F47745]/5'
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
              <motion.div
                key="step-3"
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
                    Link an approved marketing claim to its supporting evidence in your Fact Vault.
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
                  <Button type="button" variant="primary" onClick={() => setStep(4)}>
                    <span>Continue</span>
                    <ArrowRight aria-hidden="true" className="w-4 h-4" />
                  </Button>
                </div>
              </motion.div>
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
                    <span>Industry: <strong>{industry}</strong></span>
                  </div>
                  <div className="flex items-center gap-2 text-[var(--text)]">
                    <BookOpen aria-hidden="true" className="w-4 h-4 text-[#F47745]" />
                    <span>
                      Rules: <strong>{ruleMode === 'template' ? `3 ${industry} template rules` : 'Start from scratch'}</strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[var(--text)]">
                    <Database aria-hidden="true" className="w-4 h-4 text-[#5B7C67]" />
                    <span>
                      Fact Vault: <strong>{factClaim ? '1 verified claim added' : 'Ready to add facts'}</strong>
                    </span>
                  </div>
                </div>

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

                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                  <Button type="button" variant="outline" onClick={() => setStep(3)}>
                    <ArrowLeft aria-hidden="true" className="w-4 h-4" />
                    <span>Back</span>
                  </Button>

                  <div className="flex flex-wrap items-center gap-3">
                    <Button
                      type="button"
                      variant="secondary"
                      disabled={isPending || isSubmitting}
                      onClick={() => handleComplete('/dashboard')}
                    >
                      {(isPending || isSubmitting) && pendingTarget === '/dashboard' ? (
                        <Loader2 aria-hidden="true" className="w-4 h-4 animate-spin" />
                      ) : null}
                      <span>Go to Dashboard</span>
                    </Button>

                    <Button
                      type="button"
                      variant="primary"
                      disabled={isPending || isSubmitting}
                      onClick={() => handleComplete('/dashboard/review')}
                    >
                      {(isPending || isSubmitting) && pendingTarget === '/dashboard/review' ? (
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
