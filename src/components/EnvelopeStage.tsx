import { ArrowRight, Heart, Volume2, VolumeX } from 'lucide-react';
import { motion } from 'motion/react';
import { PROPOSAL_IMAGES, ProposalConfig } from '../types/proposal';
import { ResilientImage } from './ResilientImage';

interface EnvelopeStageProps {
  config: ProposalConfig;
  isSharedLink: boolean;
  muted: boolean;
  onToggleMute: () => void;
  onOpenLetter: () => void;
  onOpenCustomize: () => void;
}

export function EnvelopeStage({
  config,
  isSharedLink,
  muted,
  onToggleMute,
  onOpenLetter,
  onOpenCustomize,
}: EnvelopeStageProps) {
  const formattedDate = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-8 py-10 sm:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        {/* Left Editorial Invitation Column */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6 flex flex-col justify-center py-4 lg:py-8"
        >
          <div className="flex items-center gap-2 text-xs font-medium text-[#68525A] mb-5">
            <span>Personal Keepsake</span>
            <span aria-hidden="true">·</span>
            <span>{formattedDate}</span>
            <span aria-hidden="true">·</span>
            <span>Sealed for {config.recipientName}</span>
          </div>

          <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-[#23141A] leading-[1.08] text-balance">
            Dear <span className="italic text-[#B8254E]">{config.recipientName}</span>,
            <br />
            this letter has been waiting for you.
          </h1>

          <p className="mt-6 text-base sm:text-lg text-[#68525A] leading-relaxed max-w-xl">
            Take a quiet moment, break the crimson wax seal, and read something{' '}
            <span className="text-[#23141A] font-medium">{config.senderName}</span>{' '}
            put together from the heart.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onOpenLetter}
              className="min-h-[50px] px-7 py-3.5 rounded-xl bg-[#B8254E] hover:bg-[#981B3E] text-white text-sm font-semibold flex items-center gap-2.5 shadow-sm transition-all active:scale-[0.98] whitespace-nowrap shrink-0"
            >
              <Heart className="w-4 h-4 fill-current shrink-0" />
              <span>Break Seal &amp; Open Letter</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>

            {!isSharedLink ? (
              <button
                type="button"
                onClick={onOpenCustomize}
                className="min-h-[50px] px-5 py-3.5 rounded-xl border border-[rgba(138,43,72,0.2)] text-[#23141A] hover:bg-[#F7EFF2] text-sm font-medium transition-colors whitespace-nowrap shrink-0"
              >
                Edit Names &amp; Message
              </button>
            ) : null}
          </div>

          {/* Subtle Hairline Footer Details */}
          <div className="mt-10 pt-6 border-t border-[rgba(138,43,72,0.12)] flex items-center justify-between gap-4 text-xs text-[#68525A]">
            <div className="flex items-center gap-2">
              <span>From {config.senderName}</span>
              <span aria-hidden="true">·</span>
              <span>4 short chapters</span>
            </div>

            {!isSharedLink && (
              <button
                type="button"
                onClick={onToggleMute}
                className="min-h-[36px] px-2.5 py-1 rounded-md hover:bg-[#F7EFF2] flex items-center gap-1.5 text-[#68525A] hover:text-[#23141A] transition-colors whitespace-nowrap"
              >
                {muted ? (
                  <>
                    <VolumeX className="w-3.5 h-3.5 shrink-0" />
                    <span>Chimes Muted</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5 text-[#B8254E] shrink-0" />
                    <span>Chimes Active</span>
                  </>
                )}
              </button>
            )}
          </div>
        </motion.div>

        {/* Right Photography Anchor */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6 flex"
        >
          <button
            type="button"
            onClick={onOpenLetter}
            aria-label="Open sealed love letter"
            className="group relative w-full rounded-2xl overflow-hidden border border-[rgba(138,43,72,0.12)] bg-white text-left focus-visible:outline-2 focus-visible:outline-[#B8254E]"
          >
            <ResilientImage
              src={PROPOSAL_IMAGES.envelope}
              alt="Handmade ivory love letter sealed with a crimson heart wax stamp"
              fallbackTitle={`For ${config.recipientName}`}
              fallbackSubtitle="Tap to open your sealed letter"
              className="w-full h-72 sm:h-96 lg:h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#23141A]/70 via-[#23141A]/15 to-transparent flex items-end p-6 sm:p-8">
              <div className="text-white">
                <p className="text-xs font-medium text-white/85">
                  Tap envelope to open
                </p>
                <p className="font-editorial text-2xl sm:text-3xl italic font-medium mt-0.5">
                  To {config.recipientName}, with love
                </p>
              </div>
            </div>
          </button>
        </motion.div>
      </div>
    </section>
  );
}
