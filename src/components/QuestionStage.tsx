import { useCallback, useRef, useState } from 'react';
import { ArrowLeft, Heart } from 'lucide-react';
import { motion } from 'motion/react';
import { PROPOSAL_IMAGES, ProposalConfig } from '../types/proposal';
import { ResilientImage } from './ResilientImage';

interface QuestionStageProps {
  config: ProposalConfig;
  onBack: () => void;
  onYes: (noAttempts: number) => void;
  onNoAttempt: () => void;
}

export function QuestionStage({
  config,
  onBack,
  onYes,
  onNoAttempt,
}: QuestionStageProps) {
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const noBtnRef = useRef<HTMLButtonElement | null>(null);

  const [noCount, setNoCount] = useState(0);
  const [hasDodged, setHasDodged] = useState(false);
  const [noPos, setNoPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const dodgeNoButton = useCallback(() => {
    const arena = arenaRef.current;
    const btn = noBtnRef.current;
    onNoAttempt();

    setNoCount((prev) => prev + 1);

    if (!arena || !btn) return;

    // Respect reduced motion preference by skipping jump coordinates
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const arenaRect = arena.getBoundingClientRect();
    const btnWidth = btn.offsetWidth || 140;
    const btnHeight = btn.offsetHeight || 48;

    const pad = 12;
    const maxX = Math.max(pad, arenaRect.width - btnWidth - pad);
    const maxY = Math.max(pad, arenaRect.height - btnHeight - pad);

    // Pick a fresh coordinate away from the central Yes button zone when possible
    let nextX = pad + Math.random() * (maxX - pad);
    let nextY = pad + Math.random() * (maxY - pad);

    // Bias away from center top-middle if arena is tall enough
    const centerX = arenaRect.width / 2;
    if (Math.abs(nextX + btnWidth / 2 - centerX) < 90 && arenaRect.height > 180) {
      nextY = nextY < arenaRect.height / 2 ? maxY - 8 : pad + 8;
    }

    setHasDodged(true);
    setNoPos({ x: Math.round(nextX), y: Math.round(nextY) });
  }, [onNoAttempt]);

  const surrenderMode = noCount >= config.noLabels.length;
  const currentNoText = surrenderMode
    ? config.preset === 'roman_urdu'
      ? 'Chalo theek hai, Haan!'
      : 'Okay fine, Yes!'
    : config.noLabels[noCount] || config.noLabels[0];

  const yesScale = Math.min(1 + noCount * 0.055, 1.28);

  const hintMessage =
    noCount === 0
      ? ''
      : noCount < 3
        ? config.preset === 'roman_urdu'
          ? 'Soch samajh kar jawab do, dil yahin hai.'
          : 'Take a look at that ring before deciding.'
        : config.preset === 'roman_urdu'
          ? 'Lagta hai Nahi wala button bhi chahta hai ke tum Haan kaho.'
          : 'Even the No button is rooting for a Yes.';

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-8 py-8 sm:py-14">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="bg-white rounded-3xl border border-[rgba(138,43,72,0.14)] shadow-sm overflow-hidden"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left Ring Showcase */}
          <div className="lg:col-span-5 bg-[#F7EFF2] p-6 sm:p-8 flex items-center justify-center">
            <div className="w-full max-w-xs aspect-square rounded-2xl overflow-hidden border border-[rgba(138,43,72,0.12)] bg-white shadow-xs">
              <ResilientImage
                src={PROPOSAL_IMAGES.ring}
                alt="Rose gold solitaire ring inside a burgundy velvet box"
                fallbackTitle="Forever Starts Here"
                fallbackSubtitle="Waiting for your answer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Right Question + Playful Interactive Arena */}
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between">
            <div className="text-center lg:text-left">
              <div className="flex items-center justify-center lg:justify-start gap-2 text-xs font-medium text-[#68525A] mb-3">
                <span>Chapter 03</span>
                <span aria-hidden="true">·</span>
                <span>For {config.recipientName}</span>
              </div>

              <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#23141A] leading-[1.1] text-balance">
                {config.questionHeadline}
              </h1>

              <p className="mt-3 text-base text-[#68525A] leading-relaxed max-w-lg mx-auto lg:mx-0">
                {config.questionSubtext}
              </p>
            </div>

            {/* Bounded Interactive Arena for Yes & Playful Runaway No */}
            <div
              ref={arenaRef}
              className="relative mt-8 min-h-[210px] sm:min-h-[220px] rounded-2xl bg-[#FBF8F7] border border-[rgba(138,43,72,0.1)] p-6 flex flex-col items-center justify-center overflow-hidden"
            >
              <div className="flex flex-wrap items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => onYes(noCount)}
                  style={{ transform: `scale(${yesScale})` }}
                  className="relative z-10 min-h-[52px] px-8 py-3.5 rounded-xl bg-[#B8254E] hover:bg-[#981B3E] text-white text-base font-semibold flex items-center gap-2.5 shadow-md transition-transform duration-200 ease-out active:scale-95 whitespace-nowrap"
                >
                  <Heart className="w-4 h-4 fill-current shrink-0" />
                  <span>{config.yesLabel}</span>
                </button>

                {!hasDodged && (
                  <button
                    ref={noBtnRef}
                    type="button"
                    onMouseEnter={dodgeNoButton}
                    onTouchStart={(e) => {
                      e.preventDefault();
                      dodgeNoButton();
                    }}
                    onClick={surrenderMode ? () => onYes(noCount) : dodgeNoButton}
                    className="min-h-[48px] px-6 py-3 rounded-xl border border-[rgba(138,43,72,0.22)] bg-white text-[#68525A] hover:text-[#23141A] text-sm font-medium transition-colors whitespace-nowrap"
                  >
                    {currentNoText}
                  </button>
                )}
              </div>

              {/* Floating Runaway Button inside Bounded Arena */}
              {hasDodged && (
                <button
                  ref={noBtnRef}
                  type="button"
                  onMouseEnter={surrenderMode ? undefined : dodgeNoButton}
                  onTouchStart={(e) => {
                    if (!surrenderMode) {
                      e.preventDefault();
                      dodgeNoButton();
                    }
                  }}
                  onClick={surrenderMode ? () => onYes(noCount) : dodgeNoButton}
                  style={{
                    transform: `translate3d(${noPos.x}px, ${noPos.y}px, 0)`,
                  }}
                  className={`absolute top-0 left-0 z-20 min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-transform duration-200 ease-out ${
                    surrenderMode
                      ? 'bg-[#B8254E] text-white shadow-md'
                      : 'border border-[rgba(138,43,72,0.25)] bg-white text-[#68525A] shadow-xs'
                  }`}
                >
                  {currentNoText}
                </button>
              )}

              {hintMessage && (
                <p className="mt-8 text-xs text-[#68525A] text-center">
                  {hintMessage}
                </p>
              )}
            </div>

            <div className="mt-6 flex items-center justify-between text-xs text-[#68525A]">
              <button
                type="button"
                onClick={onBack}
                className="min-h-[40px] px-3 py-2 -ml-3 rounded-lg hover:bg-[#F7EFF2] text-[#68525A] hover:text-[#23141A] flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                <span>Re-read letter</span>
              </button>
              <span>From {config.senderName}</span>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
