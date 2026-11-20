'use client';

import { useState } from 'react';
import {
  PenTool,
  SearchCode,
  HelpCircle,
  Sparkles,
  CheckCheck,
  ShieldCheck,
  Send,
  Eye,
  Cpu,
  GitBranch,
  ArrowRight,
  ChevronRight,
  RotateCw,
  Clock,
  Layers,
  UserCheck,
  Bot,
} from 'lucide-react';
import { LOOP_STEPS } from '../data/loopSteps';
import { LoopStep } from '../utils/governance';

const STEP_ICONS: Record<string, React.ElementType> = {
  PenTool,
  SearchCode,
  HelpCircle,
  Sparkles,
  CheckCheck,
  ShieldCheck,
  Send,
  Eye,
  Cpu,
  GitBranch,
};

export function TheLoopSection() {
  const [activeStepId, setActiveStepId] = useState<string>('explain');
  const [filterMode, setFilterMode] = useState<'all' | 'ai' | 'human'>('all');

  const activeStep: LoopStep =
    LOOP_STEPS.find((s) => s.id === activeStepId) || LOOP_STEPS[2];

  const handleNextStep = () => {
    const currentIndex = LOOP_STEPS.findIndex((s) => s.id === activeStepId);
    const nextIndex = (currentIndex + 1) % LOOP_STEPS.length;
    setActiveStepId(LOOP_STEPS[nextIndex].id);
  };

  const handlePrevStep = () => {
    const currentIndex = LOOP_STEPS.findIndex((s) => s.id === activeStepId);
    const prevIndex = (currentIndex - 1 + LOOP_STEPS.length) % LOOP_STEPS.length;
    setActiveStepId(LOOP_STEPS[prevIndex].id);
  };

  return (
    <section id="loop" className="scroll-mt-24 pt-2 pb-6 md:pt-4 md:pb-8 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="text-xs uppercase tracking-widest font-semibold text-[#174C3B] dark:text-emerald-300 mb-2">
              Closed-Loop Governance Architecture
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#242820] dark:text-[#F7F2E8] font-serif">
              The 10-Step Markwise Loop
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#545B4E] dark:text-zinc-300 max-w-2xl">
              Create → Check → Explain → Fix → Verify → Approve → Publish → Monitor → Learn → Improve.
            </p>
          </div>

          {/* Actor Legend & Filter Bar */}
          <div className="flex flex-wrap items-center gap-4 bg-[#FCFAF5] dark:bg-brand-forest-dark/80 p-2 rounded-xl border border-[#E8DFD0] dark:border-[#235A4A] shrink-0">
            <div className="flex items-center gap-4 px-2 text-xs font-medium">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#174C3B] dark:bg-emerald-400 ring-2 ring-[#174C3B]/20" />
                <span className="text-[#242820] dark:text-[#F7F2E8]">AI Steps (6)</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#F47745] ring-2 ring-[#F47745]/20" />
                <span className="text-[#242820] dark:text-[#F7F2E8]">Human Steps (4)</span>
              </span>
            </div>

            <div className="h-4 w-px bg-[#E8DFD0] dark:bg-[#235A4A] hidden sm:block" />

            {/* Filter buttons */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setFilterMode('all')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  filterMode === 'all'
                    ? 'bg-[#174C3B] dark:bg-emerald-500 text-white dark:text-gray-950 shadow-xs'
                    : 'text-[#545B4E] dark:text-zinc-300 hover:text-[#174C3B] dark:hover:text-white hover:bg-[#F7F2E8] dark:hover:bg-white/10'
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('ai')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  filterMode === 'ai'
                    ? 'bg-[#174C3B] dark:bg-emerald-500 text-white dark:text-gray-950 shadow-xs'
                    : 'text-[#545B4E] dark:text-zinc-300 hover:text-[#174C3B] dark:hover:text-white hover:bg-[#F7F2E8] dark:hover:bg-white/10'
                }`}
              >
                AI Only
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('human')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  filterMode === 'human'
                    ? 'bg-[#F47745] text-white shadow-xs'
                    : 'text-[#545B4E] dark:text-zinc-300 hover:text-[#F47745] hover:bg-[#F7F2E8] dark:hover:bg-white/10'
                }`}
              >
                Human Only
              </button>
            </div>
          </div>
        </div>

        {/* The Loop Visual: Horizontal Connected Flexbox */}
        <div className="bg-[#FAF6EF] dark:bg-brand-forest/60 border border-[#E8DFD0] dark:border-[#235A4A] rounded-3xl p-6 sm:p-8 shadow-xs relative overflow-hidden">
          {/* Subtle loop indicator banner */}
          <div className="flex items-center justify-between text-xs text-[#7A8274] dark:text-zinc-300 pb-4 mb-4 border-b border-[#E8DFD0]/80 dark:border-[#235A4A]">
            <span className="font-semibold text-[#174C3B] dark:text-emerald-300 flex items-center gap-1.5">
              <RotateCw className="w-3.5 h-3.5" />
              Continuous Closed-Loop Governance Pipeline
            </span>
            <span className="hidden sm:inline">Click any step to inspect payload, actors &amp; citations</span>
          </div>

          {/* Horizontal Connected Track */}
          <div className="relative overflow-x-auto pb-4 pt-2 -mx-2 px-2">
            {/* Horizontal Connecting Guideline */}
            <div
              className="absolute top-9 left-8 right-8 h-0.5 bg-[#E8DFD0] dark:bg-[#235A4A] hidden lg:block -z-0"
              aria-hidden="true"
            />

            <div className="flex items-center justify-between min-w-[920px] gap-2 lg:gap-0 relative z-10">
              {LOOP_STEPS.map((step, index) => {
                const IconComponent = STEP_ICONS[step.iconName] || HelpCircle;
                const isSelected = activeStepId === step.id;
                const isAI = step.actor === 'AI';
                const isDimmed =
                  (filterMode === 'ai' && !isAI) ||
                  (filterMode === 'human' && isAI);

                const circleBg = isAI ? 'bg-[#174C3B] dark:bg-emerald-500' : 'bg-[#F47745]';
                const circleBorder = isAI
                  ? 'border-[#174C3B] dark:border-emerald-400'
                  : 'border-[#F47745]';
                const ringHighlight = isAI
                  ? 'ring-4 ring-[#174C3B]/20 dark:ring-emerald-400/25'
                  : 'ring-4 ring-[#F47745]/20';

                return (
                  <div
                    key={step.id}
                    className={`flex items-center shrink-0 ${
                      isDimmed ? 'opacity-30' : 'opacity-100'
                    } transition-opacity duration-200`}
                  >
                    {/* Node Step Item */}
                    <button
                      type="button"
                      onClick={() => setActiveStepId(step.id)}
                      className={`flex flex-col items-center group cursor-pointer focus:outline-none transition-all duration-200 ${
                        isSelected ? 'scale-105' : 'hover:scale-105'
                      }`}
                      aria-pressed={isSelected}
                      aria-label={`Step ${step.number}: ${step.name} (${step.actor})`}
                    >
                      <div
                        className={`w-14 h-14 rounded-full flex items-center justify-center transition-all duration-200 border-2 ${
                          isSelected
                            ? `${circleBg} text-white dark:text-gray-950 shadow-md ${ringHighlight}`
                            : `bg-[#FCFAF5] dark:bg-[#103429] ${circleBorder} text-[#242820] dark:text-[#F7F2E8] group-hover:shadow-xs`
                        }`}
                      >
                        <IconComponent
                          className={`w-5 h-5 transition-transform duration-150 ${
                            isSelected
                              ? 'text-white dark:text-gray-950 scale-110'
                              : isAI
                              ? 'text-[#174C3B] dark:text-emerald-300'
                              : 'text-[#F47745]'
                          }`}
                        />
                      </div>

                      <div className="mt-2.5 text-center">
                        <span className="block text-[11px] font-mono font-medium text-[#7A8274] dark:text-zinc-400">
                          {String(step.number).padStart(2, '0')}
                        </span>
                        <span
                          className={`block text-xs font-bold tracking-tight whitespace-nowrap ${
                            isSelected
                              ? 'text-[#242820] dark:text-white underline decoration-[#174C3B] dark:decoration-emerald-400 decoration-2 underline-offset-4'
                              : 'text-[#242820] dark:text-[#F7F2E8] group-hover:text-[#174C3B] dark:group-hover:text-emerald-300'
                          }`}
                        >
                          {step.name}
                        </span>
                        <span
                          className={`mt-0.5 inline-block text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                            isAI
                              ? 'bg-[#174C3B]/10 dark:bg-emerald-500/15 text-[#174C3B] dark:text-emerald-300'
                              : 'bg-[#F47745]/10 text-[#F47745]'
                          }`}
                        >
                          {step.actor}
                        </span>
                      </div>
                    </button>

                    {index < LOOP_STEPS.length - 1 && (
                      <div
                        className="mx-1 lg:mx-2 hidden lg:flex items-center text-[#D5CDBD] dark:text-[#235A4A] mb-8"
                        aria-hidden="true"
                      >
                        <ChevronRight className="w-4 h-4 stroke-[2.5]" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Active Step Deep-Dive Inspector Panel */}
          <div className="mt-8 pt-6 border-t border-[#E8DFD0] dark:border-[#235A4A] bg-white dark:bg-[#103429] rounded-2xl p-5 sm:p-7 shadow-2xs transition-all duration-200">
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
              {/* Left Column: Step Description & Role */}
              <div className="flex-1 space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                      activeStep.actor === 'AI'
                        ? 'bg-[#174C3B]/10 dark:bg-emerald-500/15 text-[#174C3B] dark:text-emerald-300 border border-[#174C3B]/20 dark:border-emerald-400/30'
                        : 'bg-[#F47745]/10 text-[#F47745] border border-[#F47745]/20'
                    }`}
                  >
                    {activeStep.actor === 'AI' ? (
                      <Bot className="w-3.5 h-3.5" />
                    ) : (
                      <UserCheck className="w-3.5 h-3.5" />
                    )}
                    Step {activeStep.number} of 10 · {activeStep.actor} Execution
                  </span>

                  <span className="text-xs font-mono text-[#7A8274] dark:text-zinc-300 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#174C3B] dark:text-emerald-300" />
                    {activeStep.latency}
                  </span>
                </div>

                <h3 className="text-2xl font-bold text-[#242820] dark:text-white font-serif">
                  {activeStep.name}:{' '}
                  <span className="font-normal text-[#545B4E] dark:text-zinc-300">
                    {activeStep.tagline}
                  </span>
                </h3>

                <p className="text-sm sm:text-base text-[#545B4E] dark:text-zinc-300 leading-relaxed max-w-3xl">
                  {activeStep.description}
                </p>

                <div className="pt-2 flex items-center gap-2 text-xs text-[#242820] dark:text-[#F7F2E8]">
                  <span className="font-semibold text-[#174C3B] dark:text-emerald-300">
                    Primary Owner:
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#FAF6EF] dark:bg-white/10 border border-[#E8DFD0] dark:border-[#235A4A] font-medium">
                    {activeStep.role}
                  </span>
                </div>
              </div>

              {/* Right Column: Input / Output Manifest */}
              <div className="w-full lg:w-96 bg-[#FAF6EF] dark:bg-brand-forest/70 p-4 rounded-xl border border-[#E8DFD0] dark:border-[#235A4A] space-y-3 shrink-0">
                <div className="flex items-center justify-between text-xs font-bold text-[#242820] dark:text-white border-b border-[#E8DFD0] dark:border-[#235A4A] pb-2">
                  <span className="flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-[#174C3B] dark:text-emerald-300" />
                    Governance Artifacts
                  </span>
                  <span className="text-[11px] font-mono text-[#7A8274] dark:text-zinc-400">
                    ID: {activeStep.id.toUpperCase()}
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  <div>
                    <span className="block font-semibold text-[#7A8274] dark:text-zinc-400 uppercase text-[10px] tracking-wider">
                      Input Payload
                    </span>
                    <p className="text-[#242820] dark:text-zinc-200 font-mono text-[11px] mt-0.5 bg-white dark:bg-[#0c2921] p-2 rounded border border-[#E8DFD0]/60 dark:border-[#235A4A]">
                      {activeStep.input}
                    </p>
                  </div>
                  <div>
                    <span className="block font-semibold text-[#7A8274] dark:text-zinc-400 uppercase text-[10px] tracking-wider">
                      Output Artifact
                    </span>
                    <p className="text-[#174C3B] dark:text-emerald-300 font-mono text-[11px] mt-0.5 bg-[#edf4f1]/80 dark:bg-emerald-500/10 p-2 rounded border border-[#174C3B]/20 dark:border-emerald-400/25 font-medium">
                      {activeStep.output}
                    </p>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between border-t border-[#E8DFD0]/80 dark:border-[#235A4A]">
                  <button
                    type="button"
                    onClick={handlePrevStep}
                    className="text-xs text-[#545B4E] dark:text-zinc-300 hover:text-[#174C3B] dark:hover:text-white font-medium px-2 py-1 cursor-pointer"
                  >
                    ← Previous
                  </button>
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#174C3B] dark:text-emerald-300 hover:text-[#0e3025] dark:hover:text-white bg-white dark:bg-[#0c2921] px-3 py-1.5 rounded-lg border border-[#174C3B]/25 dark:border-emerald-400/30 hover:border-[#174C3B] transition-colors cursor-pointer"
                  >
                    <span>Next Step</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
