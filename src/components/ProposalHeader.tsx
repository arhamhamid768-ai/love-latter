import { Volume2, VolumeX } from 'lucide-react';

export type ProposalStage = 'envelope' | 'letter' | 'question' | 'celebration';

interface ProposalHeaderProps {
  stage: ProposalStage;
  isSharedLink: boolean;
  muted: boolean;
  onToggleMute: () => void;
  onSelectStage: (stage: ProposalStage) => void;
  onOpenCustomize: () => void;
}

const STAGES: { id: ProposalStage; label: string }[] = [
  { id: 'envelope', label: '01. Envelope' },
  { id: 'letter', label: '02. Love Note' },
  { id: 'question', label: '03. Question' },
  { id: 'celebration', label: '04. Keepsake' },
];

export function ProposalHeader({
  stage,
  isSharedLink,
  muted,
  onToggleMute,
  onSelectStage,
  onOpenCustomize,
}: ProposalHeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#FBF8F7]/90 backdrop-blur-md border-b border-[rgba(138,43,72,0.1)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectStage('envelope')}
          className="font-editorial text-2xl font-semibold tracking-tight text-[#23141A] whitespace-nowrap shrink-0 hover:text-[#B8254E] transition-colors text-left"
        >
          Forever Yours
        </button>

        {/* Zone 2: Clean single-line text links */}
        {!isSharedLink ? (
          <nav
            aria-label="Proposal stages"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#68525A]"
          >
            {STAGES.map((item) => {
              const active = stage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectStage(item.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? 'text-[#B8254E] border-[#B8254E]'
                      : 'border-transparent hover:text-[#23141A]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        ) : (
          <div className="hidden md:flex items-center gap-2 text-xs text-[#68525A] whitespace-nowrap shrink-0">
            <span>A private note</span>
            <span aria-hidden="true">·</span>
            <span>Made just for you</span>
          </div>
        )}

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          {!isSharedLink ? (
            <button
              type="button"
              onClick={onOpenCustomize}
              className="min-h-[40px] px-4 py-2 rounded-lg bg-[#B8254E] hover:bg-[#981B3E] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              Personalize &amp; Share
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Unmute gentle chimes' : 'Mute gentle chimes'}
              className="min-h-[40px] px-4 py-2 rounded-lg border border-[rgba(138,43,72,0.18)] text-[#23141A] hover:bg-[#F7EFF2] text-xs font-medium flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
            >
              {muted ? (
                <>
                  <VolumeX className="w-4 h-4 text-[#68525A] shrink-0" />
                  <span>Sound Off</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4 text-[#B8254E] shrink-0" />
                  <span>Sound On</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
