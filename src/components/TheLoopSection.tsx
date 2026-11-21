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
            <div className="text-xs uppercase tracking-widest font-semibold text-[#253745] dark:text-[#9BA8AB] mb-2">
              Closed-Loop Governance Architecture
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#06141B] dark:text-[#CCD0CE] font-serif">
              The 10-Step Markwise Loop
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#4A5C6A] dark:text-[#9BA8AB] max-w-2xl">
              Create → Check → Explain → Fix → Verify → Approve → Publish → Monitor → Learn → Improve.
            </p>
          </div>

          {/* Actor Legend & Filter Bar */}
          <div className="flex flex-wrap items-center gap-4 bg-white dark:bg-[#11212D] p-2 rounded-xl border border-[#CCD0CE] dark:border-[#253745] shrink-0">
            <div className="flex items-center gap-4 px-2 text-xs font-medium">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#11212D] dark:bg-[#4A5C6A] ring-2 ring-[#11212D]/20 dark:ring-[#4A5C6A]/40" />
                <span className="text-[#06141B] dark:text-[#CCD0CE]">AI Steps (6)</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#4A5C6A] dark:bg-[#CCD0CE] ring-2 ring-[#4A5C6A]/20 dark:ring-[#CCD0CE]/25" />
                <span className="text-[#06141B] dark:text-[#CCD0CE]">Human Steps (4)</span>
              </span>
            </div>

            <div className="h-4 w-px bg-[#CCD0CE] dark:bg-[#253745] hidden sm:block" />

            {/* Filter buttons */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setFilterMode('all')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  filterMode === 'all'
                    ? 'bg-[#11212D] dark:bg-[#CCD0CE] text-white dark:text-[#06141B] shadow-xs'
                    : 'text-[#4A5C6A] dark:text-[#9BA8AB] hover:text-[#06141B] dark:hover:text-[#CCD0CE] hover:bg-[#E5E9E9] dark:hover:bg-[#253745]/50'
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('ai')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  filterMode === 'ai'
                    ? 'bg-[#11212D] dark:bg-[#253745] text-white dark:text-[#CCD0CE] shadow-xs'
                    : 'text-[#4A5C6A] dark:text-[#9BA8AB] hover:text-[#06141B] dark:hover:text-[#CCD0CE] hover:bg-[#E5E9E9] dark:hover:bg-[#253745]/50'
                }`}
              >
                AI Only
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('human')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  filterMode === 'human'
                    ? 'bg-[#4A5C6A] dark:bg-[#CCD0CE] text-white dark:text-[#06141B] shadow-xs'
                    : 'text-[#4A5C6A] dark:text-[#9BA8AB] hover:text-[#06141B] dark:hover:text-[#CCD0CE] hover:bg-[#E5E9E9] dark:hover:bg-[#253745]/50'
                }`}
              >
                Human Only
              </button>
            </div>
          </div>
        </div>

        {/* The Loop Visual: Horizontal Connected Flexbox */}
        <div className="bg-[#E5E9E9]/70 dark:bg-[#11212D] border border-[#CCD0CE] dark:border-[#253745] rounded-3xl p-6 sm:p-8 shadow-xs relative overflow-hidden">
          {/* Subtle loop indicator banner */}
          <div className="flex items-center justify-between text-xs text-[#4A5C6A] dark:text-[#9BA8AB] pb-4 mb-4 border-b border-[#CCD0CE] dark:border-[#253745]">
            <span className="font-semibold text-[#11212D] dark:text-[#CCD0CE] flex items-center gap-1.5">
              <RotateCw className="w-3.5 h-3.5" />
              Continuous Closed-Loop Governance Pipeline
            </span>
            <span className="hidden sm:inline">Click any step to inspect payload, actors &amp; citations</span>
          </div>

          {/* Horizontal Connected Track */}
          <div className="relative overflow-x-auto pb-4 pt-2 -mx-2 px-2">
            {/* Horizontal Connecting Guideline */}
            <div
              className="absolute top-9 left-8 right-8 h-0.5 bg-[#CCD0CE] dark:bg-[#253745] hidden lg:block -z-0"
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

                const circleBg = isAI
                  ? 'bg-[#11212D] dark:bg-[#253745] text-white dark:text-[#CCD0CE]'
                  : 'bg-[#4A5C6A] dark:bg-[#CCD0CE] text-white dark:text-[#06141B]';
                const circleBorder = isAI
                  ? 'border-[#11212D] dark:border-[#4A5C6A]'
                  : 'border-[#4A5C6A] dark:border-[#9BA8AB]';
                const ringHighlight = isAI
                  ? 'ring-4 ring-[#11212D]/20 dark:ring-[#4A5C6A]/45'
                  : 'ring-4 ring-[#4A5C6A]/25 dark:ring-[#CCD0CE]/25';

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
                            ? `${circleBg} shadow-md ${ringHighlight}`
                            : `bg-white dark:bg-[#06141B] ${circleBorder} text-[#06141B] dark:text-[#CCD0CE] group-hover:shadow-xs`
                        }`}
                      >
                        <IconComponent
                          className={`w-5 h-5 transition-transform duration-150 ${
                            isSelected
                              ? 'scale-110'
                              : isAI
                              ? 'text-[#11212D] dark:text-[#9BA8AB]'
                              : 'text-[#4A5C6A] dark:text-[#CCD0CE]'
                          }`}
                        />
                      </div>

                      <div className="mt-2.5 text-center">
                        <span className="block text-[11px] font-mono font-medium text-[#4A5C6A] dark:text-[#9BA8AB]">
                          {String(step.number).padStart(2, '0')}
                        </span>
                        <span
                          className={`block text-xs font-bold tracking-tight whitespace-nowrap ${
                            isSelected
                              ? 'text-[#06141B] dark:text-[#CCD0CE] underline decoration-[#253745] dark:decoration-[#CCD0CE] decoration-2 underline-offset-4'
                              : 'text-[#06141B] dark:text-[#CCD0CE] group-hover:text-[#253745] dark:group-hover:text-white'
                          }`}
                        >
                          {step.name}
                        </span>
                        <span
                          className={`mt-0.5 inline-block text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                            isAI
                              ? 'bg-[#11212D]/10 dark:bg-[#253745] text-[#11212D] dark:text-[#9BA8AB]'
                              : 'bg-[#4A5C6A]/15 dark:bg-[#4A5C6A]/40 text-[#253745] dark:text-[#CCD0CE]'
                          }`}
                        >
                          {step.actor}
                        </span>
                      </div>
                    </button>

                    {index < LOOP_STEPS.length - 1 && (
                      <div
                        className="mx-1 lg:mx-2 hidden lg:flex items-center text-[#9BA8AB] dark:text-[#253745] mb-8"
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
          <div className="mt-8 pt-6 border-t border-[#CCD0CE] dark:border-[#253745] bg-white dark:bg-[#06141B] rounded-2xl p-5 sm:p-7 shadow-2xs transition-all duration-200">
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
              {/* Left Column: Step Description & Role */}
              <div className="flex-1 space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                      activeStep.actor === 'AI'
                        ? 'bg-[#11212D]/10 dark:bg-[#11212D] text-[#11212D] dark:text-[#CCD0CE] border border-[#11212D]/20 dark:border-[#253745]'
                        : 'bg-[#4A5C6A]/15 dark:bg-[#253745] text-[#253745] dark:text-[#CCD0CE] border border-[#4A5C6A]/25 dark:border-[#4A5C6A]'
                    }`}
                  >
                    {activeStep.actor === 'AI' ? (
                      <Bot className="w-3.5 h-3.5" />
                    ) : (
                      <UserCheck className="w-3.5 h-3.5" />
                    )}
                    Step {activeStep.number} of 10 · {activeStep.actor} Execution
                  </span>

                  <span className="text-xs font-mono text-[#4A5C6A] dark:text-[#9BA8AB] flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#253745] dark:text-[#9BA8AB]" />
                    {activeStep.latency}
                  </span>
                </div>

                <h3 className="text-2xl font-bold text-[#06141B] dark:text-[#CCD0CE] font-serif">
                  {activeStep.name}:{' '}
                  <span className="font-normal text-[#4A5C6A] dark:text-[#9BA8AB]">
                    {activeStep.tagline}
                  </span>
                </h3>

                <p className="text-sm sm:text-base text-[#4A5C6A] dark:text-[#9BA8AB] leading-relaxed max-w-3xl">
                  {activeStep.description}
                </p>

                <div className="pt-2 flex items-center gap-2 text-xs text-[#06141B] dark:text-[#CCD0CE]">
                  <span className="font-semibold text-[#253745] dark:text-[#9BA8AB]">
                    Primary Owner:
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#E5E9E9] dark:bg-[#11212D] border border-[#CCD0CE] dark:border-[#253745] font-medium">
                    {activeStep.role}
                  </span>
                </div>
              </div>

              {/* Right Column: Input / Output Manifest */}
              <div className="w-full lg:w-96 bg-[#F2F4F4] dark:bg-[#11212D] p-4 rounded-xl border border-[#CCD0CE] dark:border-[#253745] space-y-3 shrink-0">
                <div className="flex items-center justify-between text-xs font-bold text-[#06141B] dark:text-[#CCD0CE] border-b border-[#CCD0CE] dark:border-[#253745] pb-2">
                  <span className="flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-[#253745] dark:text-[#9BA8AB]" />
                    Governance Artifacts
                  </span>
                  <span className="text-[11px] font-mono text-[#4A5C6A] dark:text-[#9BA8AB]">
                    ID: {activeStep.id.toUpperCase()}
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  <div>
                    <span className="block font-semibold text-[#4A5C6A] dark:text-[#9BA8AB] uppercase text-[10px] tracking-wider">
                      Input Payload
                    </span>
                    <p className="text-[#06141B] dark:text-[#CCD0CE] font-mono text-[11px] mt-0.5 bg-white dark:bg-[#06141B] p-2 rounded border border-[#CCD0CE] dark:border-[#253745]">
                      {activeStep.input}
                    </p>
                  </div>
                  <div>
                    <span className="block font-semibold text-[#4A5C6A] dark:text-[#9BA8AB] uppercase text-[10px] tracking-wider">
                      Output Artifact
                    </span>
                    <p className="text-[#11212D] dark:text-[#CCD0CE] font-mono text-[11px] mt-0.5 bg-[#CCD0CE]/40 dark:bg-[#06141B] p-2 rounded border border-[#9BA8AB]/60 dark:border-[#253745] font-medium">
                      {activeStep.output}
                    </p>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between border-t border-[#CCD0CE] dark:border-[#253745]">
                  <button
                    type="button"
                    onClick={handlePrevStep}
                    className="text-xs text-[#4A5C6A] dark:text-[#9BA8AB] hover:text-[#06141B] dark:hover:text-[#CCD0CE] font-medium px-2 py-1 cursor-pointer"
                  >
                    ← Previous
                  </button>
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#11212D] dark:text-[#CCD0CE] hover:text-[#06141B] dark:hover:text-white bg-white dark:bg-[#06141B] px-3 py-1.5 rounded-lg border border-[#9BA8AB] dark:border-[#253745] hover:border-[#11212D] dark:hover:border-[#4A5C6A] transition-colors cursor-pointer"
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
