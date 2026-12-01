import { useState } from 'react';
import { CelebrationStage } from './components/CelebrationStage';
import { CustomizeDrawer } from './components/CustomizeDrawer';
import { EnvelopeStage } from './components/EnvelopeStage';
import { LetterStage } from './components/LetterStage';
import { PetalCanvas } from './components/PetalCanvas';
import { ProposalHeader, ProposalStage } from './components/ProposalHeader';
import { QuestionStage } from './components/QuestionStage';
import { YouTubeMusicPlayer } from './components/YouTubeMusicPlayer';
import { ProposalConfig } from './types/proposal';
import { getInitialProposalState } from './utils/shareLink';
import {
  playCelebrationChord,
  playDodgeSound,
  playEnvelopeOpenSound,
} from './utils/sound';

export default function App() {
  const [initialState] = useState(() => getInitialProposalState());
  const [config, setConfig] = useState<ProposalConfig>(initialState.config);
  const [isSharedLink, setIsSharedLink] = useState<boolean>(
    initialState.isSharedLink
  );
  const [stage, setStage] = useState<ProposalStage>('envelope');
  const [customizeOpen, setCustomizeOpen] = useState<boolean>(false);
  const [muted, setMuted] = useState<boolean>(false);
  const [musicStarted, setMusicStarted] = useState<boolean>(false);

  const handleOpenLetter = () => {
    playEnvelopeOpenSound(muted);
    setMusicStarted(true);
    setStage('letter');
  };

  const handleYes = () => {
    playCelebrationChord(muted);
    setMusicStarted(true);
    setStage('celebration');
  };

  const handleNoAttempt = () => {
    playDodgeSound(muted);
  };

  const handlePreviewAsRecipient = () => {
    setCustomizeOpen(false);
    setIsSharedLink(true);
    setMusicStarted(false);
    setStage('envelope');
  };

  const handleEnterStudioMode = () => {
    setIsSharedLink(false);
    setCustomizeOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF8F7] text-[#23141A]">
      <PetalCanvas active={stage === 'celebration'} />

      <ProposalHeader
        stage={stage}
        isSharedLink={isSharedLink}
        muted={muted}
        onToggleMute={() => setMuted((prev) => !prev)}
        onSelectStage={(next) => {
          if (next !== 'envelope') {
            setMusicStarted(true);
          }
          if (next === 'celebration') {
            playCelebrationChord(muted);
          }
          setStage(next);
        }}
        onOpenCustomize={() => setCustomizeOpen(true)}
      />

      <main className="flex-1">
        {stage === 'envelope' && (
          <EnvelopeStage
            config={config}
            isSharedLink={isSharedLink}
            muted={muted}
            onToggleMute={() => setMuted((prev) => !prev)}
            onOpenLetter={handleOpenLetter}
            onOpenCustomize={() => setCustomizeOpen(true)}
          />
        )}

        {stage === 'letter' && (
          <LetterStage
            config={config}
            onBack={() => setStage('envelope')}
            onContinue={() => setStage('question')}
          />
        )}

        {stage === 'question' && (
          <QuestionStage
            config={config}
            onBack={() => setStage('letter')}
            onYes={handleYes}
            onNoAttempt={handleNoAttempt}
          />
        )}

        {stage === 'celebration' && (
          <CelebrationStage
            config={config}
            isSharedLink={isSharedLink}
            onReplay={() => setStage('envelope')}
            onOpenCustomize={() => setCustomizeOpen(true)}
          />
        )}
      </main>

      <footer className="border-t border-[rgba(138,43,72,0.1)] py-6 px-4 sm:px-8 pb-20 sm:pb-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#68525A]">
          <p>
            Forever Yours · Crafted for {config.recipientName} by{' '}
            {config.senderName}
          </p>
          {isSharedLink ? (
            <button
              type="button"
              onClick={handleEnterStudioMode}
              className="hover:text-[#B8254E] underline underline-offset-4 transition-colors"
            >
              Create your own proposal link
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCustomizeOpen(true)}
              className="hover:text-[#B8254E] underline underline-offset-4 transition-colors"
            >
              Customize names &amp; generate shareable link
            </button>
          )}
        </div>
      </footer>

      <YouTubeMusicPlayer
        videoId={config.youtubeId}
        shouldPlay={musicStarted}
        muted={muted}
      />

      <CustomizeDrawer
        open={customizeOpen}
        config={config}
        onChange={setConfig}
        onClose={() => setCustomizeOpen(false)}
        onPreviewAsRecipient={handlePreviewAsRecipient}
      />
    </div>
  );
}
