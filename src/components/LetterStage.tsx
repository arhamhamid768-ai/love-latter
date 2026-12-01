import { ArrowLeft, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { PROPOSAL_IMAGES, ProposalConfig } from '../types/proposal';
import { ResilientImage } from './ResilientImage';

interface LetterStageProps {
  config: ProposalConfig;
  onBack: () => void;
  onContinue: () => void;
}

export function LetterStage({ config, onBack, onContinue }: LetterStageProps) {
  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-8 py-10 sm:py-14">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="space-y-10"
      >
        {/* Top Split: Stationery Letter + Rose Bouquet */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[rgba(138,43,72,0.12)] p-7 sm:p-10 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-[#68525A] mb-4">
                <span>Chapter 02</span>
                <span aria-hidden="true">·</span>
                <span>A Note From {config.senderName}</span>
              </div>

              <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#23141A] leading-[1.12] text-balance">
                {config.letterTitle}
              </h2>

              <div className="my-6 h-px bg-[rgba(138,43,72,0.12)] w-24" />

              <p className="text-base sm:text-lg text-[#23141A]/90 leading-[1.75] max-w-2xl">
                {config.loveNote}
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-[rgba(138,43,72,0.1)] flex items-center justify-between text-sm">
              <span className="font-editorial italic text-xl text-[#B8254E]">
                Always yours, {config.senderName}
              </span>
              <span className="text-xs text-[#68525A]">For {config.recipientName}</span>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-[rgba(138,43,72,0.12)] bg-white">
            <ResilientImage
              src={PROPOSAL_IMAGES.bouquet}
              alt="Fresh blush garden roses and crimson peonies tied with an ivory silk ribbon"
              fallbackTitle="Fresh Roses For You"
              fallbackSubtitle="Every petal a quiet thank you"
              className="w-full h-72 sm:h-80 lg:h-full object-cover"
            />
          </div>
        </div>

        {/* Three Reasons Section — Clean Editorial Grid, No Nested Pills */}
        <div className="bg-white rounded-2xl border border-[rgba(138,43,72,0.12)] p-7 sm:p-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[rgba(138,43,72,0.12)]">
            <div>
              <p className="text-xs font-medium text-[#68525A]">
                Three Little Truths
              </p>
              <h3 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#23141A] mt-1">
                Why you mean everything to me, {config.recipientName}
              </h3>
            </div>
            <span className="text-xs text-[#68525A] tabular-nums">
              03 reasons · infinite more unsaid
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8">
            {config.reasons.map((reason, idx) => (
              <div key={idx} className="space-y-3">
                <span className="font-editorial text-3xl font-semibold text-[#B8254E] tabular-nums block">
                  0{idx + 1}.
                </span>
                <p className="text-sm sm:text-base text-[#23141A] leading-relaxed">
                  {reason}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Navigation Footer */}
        <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="w-full sm:w-auto min-h-[46px] px-5 py-3 rounded-xl border border-[rgba(138,43,72,0.2)] text-[#68525A] hover:text-[#23141A] hover:bg-white text-sm font-medium flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>Back to Envelope</span>
          </button>

          <button
            type="button"
            onClick={onContinue}
            className="w-full sm:w-auto min-h-[50px] px-8 py-3.5 rounded-xl bg-[#B8254E] hover:bg-[#981B3E] text-white text-sm font-semibold flex items-center justify-center gap-2.5 shadow-sm transition-all active:scale-[0.98] whitespace-nowrap"
          >
            <span>There Is One Question Left</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </motion.div>
    </section>
  );
}
