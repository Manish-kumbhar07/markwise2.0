import { useState } from 'react';
import { X, ShieldCheck, CheckCircle2, ArrowRight } from 'lucide-react';

interface GetStartedModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function GetStartedModal({ isOpen, onClose }: GetStartedModalProps) {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    volume: '50,000 - 250,000 words/mo',
    industry: 'Financial Services & Fintech',
  });
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.email || !formData.email.includes('@')) {
      setError('Please provide a valid enterprise work email.');
      return;
    }
    if (!formData.name.trim() || !formData.company.trim()) {
      setError('Please complete all required fields.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  const handleReset = () => {
    setSubmitted(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="get-started-title"
    >
      <div className="bg-[#FFFFFF] dark:bg-[#0E1F18] border border-[#CFE4D8] dark:border-[#1E382D] rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative animate-in fade-in zoom-in-95 my-8">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-lg text-[#52665D] dark:text-[#94ABA0] hover:text-[#1F2D27] dark:hover:text-[#ECF4EF] hover:bg-[#E6F1EB] dark:hover:bg-[#142920] transition-colors"
          aria-label="Close dialog"
        >
          <X className="w-5 h-5" />
        </button>

        {!submitted ? (
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-8 h-8 rounded-lg bg-[#2E7D5B] dark:bg-[#58C48F] text-white dark:text-[#07130E] flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </span>
              <span className="text-xs uppercase tracking-wider font-bold text-[#2E7D5B] dark:text-[#58C48F]">
                Enterprise Access
              </span>
            </div>

            <h3
              id="get-started-title"
              className="text-2xl font-bold text-[#1F2D27] dark:text-[#ECF4EF] font-serif"
            >
              Start Your Markwise Pilot
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-[#52665D] dark:text-[#94ABA0]">
              Evaluate Markwise against your actual marketing drafts with full explainability and rule versioning.
            </p>

            {error && (
              <div className="mt-4 p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/50 text-red-700 dark:text-red-300 text-xs rounded-lg">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#1F2D27] dark:text-[#ECF4EF] mb-1">
                  Full Name <span className="text-[#52665D] dark:text-[#94ABA0]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Elena Rostova"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#CFE4D8] dark:border-[#1E382D] bg-[#F5F9F4] dark:bg-[#07130E] text-sm text-[#1F2D27] dark:text-[#ECF4EF] placeholder-[#52665D]/60 dark:placeholder-[#94ABA0]/60 focus:outline-none focus:ring-2 focus:ring-[#2E7D5B]/25 focus:border-[#2E7D5B] dark:focus:border-[#58C48F]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1F2D27] dark:text-[#ECF4EF] mb-1">
                  Enterprise Work Email <span className="text-[#52665D] dark:text-[#94ABA0]">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="name@company.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#CFE4D8] dark:border-[#1E382D] bg-[#F5F9F4] dark:bg-[#07130E] text-sm text-[#1F2D27] dark:text-[#ECF4EF] placeholder-[#52665D]/60 dark:placeholder-[#94ABA0]/60 focus:outline-none focus:ring-2 focus:ring-[#2E7D5B]/25 focus:border-[#2E7D5B] dark:focus:border-[#58C48F]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1F2D27] dark:text-[#ECF4EF] mb-1">
                  Company / Organization <span className="text-[#52665D] dark:text-[#94ABA0]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  placeholder="e.g. Acme Corp"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#CFE4D8] dark:border-[#1E382D] bg-[#F5F9F4] dark:bg-[#07130E] text-sm text-[#1F2D27] dark:text-[#ECF4EF] placeholder-[#52665D]/60 dark:placeholder-[#94ABA0]/60 focus:outline-none focus:ring-2 focus:ring-[#2E7D5B]/25 focus:border-[#2E7D5B] dark:focus:border-[#58C48F]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#1F2D27] dark:text-[#ECF4EF] mb-1">
                    Industry Sector
                  </label>
                  <select
                    value={formData.industry}
                    onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#CFE4D8] dark:border-[#1E382D] bg-[#F5F9F4] dark:bg-[#07130E] text-xs text-[#1F2D27] dark:text-[#ECF4EF] focus:outline-none focus:border-[#2E7D5B] dark:focus:border-[#58C48F]"
                  >
                    <option>Financial Services & Fintech</option>
                    <option>Healthcare & Life Sciences</option>
                    <option>Enterprise B2B Cloud / SaaS</option>
                    <option>Consumer Brand / Retail</option>
                    <option>Government / Defense</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1F2D27] dark:text-[#ECF4EF] mb-1">
                    Monthly Word Volume
                  </label>
                  <select
                    value={formData.volume}
                    onChange={(e) => setFormData({ ...formData, volume: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#CFE4D8] dark:border-[#1E382D] bg-[#F5F9F4] dark:bg-[#07130E] text-xs text-[#1F2D27] dark:text-[#ECF4EF] focus:outline-none focus:border-[#2E7D5B] dark:focus:border-[#58C48F]"
                  >
                    <option>Under 50,000 words/mo</option>
                    <option>50,000 - 250,000 words/mo</option>
                    <option>250,000 - 1M words/mo</option>
                    <option>1M+ words/mo (Custom)</option>
                  </select>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 px-4 rounded-xl text-sm font-semibold text-white dark:text-[#07130E] bg-[#2E7D5B] hover:bg-[#256B4C] dark:bg-[#58C48F] dark:hover:bg-[#48B07E] transition-colors shadow-xs flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Request Priority Pilot Access</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <p className="text-[11px] text-center text-[#52665D] dark:text-[#94ABA0]">
                Enterprise Zero Data Retention agreement included with all pilots.
              </p>
            </form>
          </div>
        ) : (
          <div className="text-center py-4 space-y-4">
            <div className="w-14 h-14 rounded-full bg-[#E6F1EB] dark:bg-[#142920] text-[#2E7D5B] dark:text-[#58C48F] mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 stroke-[2.2]" />
            </div>

            <h3 className="text-2xl font-bold text-[#1F2D27] dark:text-[#ECF4EF] font-serif">
              Pilot Request Received
            </h3>

            <p className="text-sm text-[#52665D] dark:text-[#94ABA0] leading-relaxed max-w-sm mx-auto">
              Thank you, <strong>{formData.name}</strong>. A dedicated Markwise Brand Governance Architect has been assigned to <strong>{formData.company}</strong>. We will contact you at <strong>{formData.email}</strong> within 2 business hours.
            </p>

            <div className="p-3 bg-[#F5F9F4] dark:bg-[#07130E] rounded-xl border border-[#CFE4D8] dark:border-[#1E382D] text-xs text-left space-y-1">
              <span className="font-semibold text-[#2E7D5B] dark:text-[#58C48F] block">Next Steps:</span>
              <p className="text-[#52665D] dark:text-[#94ABA0]">
                1. Dedicated sandbox environment provisioned with enterprise security controls.
              </p>
              <p className="text-[#52665D] dark:text-[#94ABA0]">
                2. Automated import of your first 20 living brand compliance rules.
              </p>
            </div>

            <div className="pt-3">
              <button
                type="button"
                onClick={handleReset}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-[#2E7D5B] dark:text-[#58C48F] border border-[#CFE4D8] dark:border-[#1E382D] hover:bg-[#E6F1EB] dark:hover:bg-[#142920] transition-colors cursor-pointer"
              >
                Back to Landing Page
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
