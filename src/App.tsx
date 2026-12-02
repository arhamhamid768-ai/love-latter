import { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { CelebrationStage } from './components/CelebrationStage';
import { CustomizeDrawer } from './components/CustomizeDrawer';
import { EnvelopeStage } from './components/EnvelopeStage';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LetterStage } from './components/LetterStage';
import { PetalCanvas } from './components/PetalCanvas';
import { ProposalHeader, ProposalStage } from './components/ProposalHeader';
import { QuestionStage } from './components/QuestionStage';
import { YouTubeMusicPlayer } from './components/YouTubeMusicPlayer';
import { auth } from './firebase';
import {
  getSavedProposalById,
  SavedProposalRecord,
} from './services/proposalService';
import { ProposalConfig } from './types/proposal';
import {
  getInitialProposalState,
  getProposalIdFromUrl,
} from './utils/shareLink';
import {
  playCelebrationChord,
  playDodgeSound,
  playEnvelopeOpenSound,
} from './utils/sound';

function ProposalExperience() {
  const [initialState] = useState(() => getInitialProposalState());
  const [urlProposalId] = useState<string | null>(() => getProposalIdFromUrl());

  const [config, setConfig] = useState<ProposalConfig>(initialState.config);
  const [isSharedLink, setIsSharedLink] = useState<boolean>(
    initialState.isSharedLink || Boolean(urlProposalId)
  );
  const [activeProposalId, setActiveProposalId] = useState<string | null>(
    urlProposalId
  );
  const [activeProposalOwnerId, setActiveProposalOwnerId] = useState<
    string | null
  >(null);

  const [loadingRemote, setLoadingRemote] = useState<boolean>(
    Boolean(urlProposalId)
  );
  const [remoteNotFound, setRemoteNotFound] = useState<boolean>(false);

  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);

  const [stage, setStage] = useState<ProposalStage>('envelope');
  const [customizeOpen, setCustomizeOpen] = useState<boolean>(false);
  const [muted, setMuted] = useState<boolean>(false);
  const [musicStarted, setMusicStarted] = useState<boolean>(false);
  const [noAttempts, setNoAttempts] = useState<number>(0);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!urlProposalId) return;
    let cancelled = false;
    setLoadingRemote(true);

    getSavedProposalById(urlProposalId)
      .then((record) => {
        if (cancelled) return;
        if (!record) {
          setRemoteNotFound(true);
        } else {
          setConfig(record.config);
          setActiveProposalId(record.id);
          setActiveProposalOwnerId(record.ownerId);
          setRemoteNotFound(false);
        }
      })
      .catch(() => {
        if (!cancelled) setRemoteNotFound(true);
      })
      .finally(() => {
        if (!cancelled) setLoadingRemote(false);
      });

    return () => {
      cancelled = true;
    };
  }, [urlProposalId]);

  const handleOpenLetter = () => {
    playEnvelopeOpenSound(muted);
    setMusicStarted(true);
    setStage('letter');
  };

  const handleYes = (attempts: number) => {
    playCelebrationChord(muted);
    setNoAttempts(attempts);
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
    setNoAttempts(0);
    setStage('envelope');
  };

  const handleEnterStudioMode = () => {
    setIsSharedLink(false);
    setRemoteNotFound(false);
    setCustomizeOpen(true);
  };

  const handleSelectSavedProposal = (record: SavedProposalRecord) => {
    setConfig(record.config);
    setActiveProposalId(record.id);
    setActiveProposalOwnerId(record.ownerId);
    setRemoteNotFound(false);
  };

  const handleClearSavedProposal = () => {
    setActiveProposalId(null);
    setActiveProposalOwnerId(null);
  };

  if (loadingRemote) {
    return (
      <div className="min-h-screen bg-[#FBF8F7] text-[#23141A] flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <p className="font-editorial text-3xl font-semibold text-[#23141A]">
            Opening your sealed letter
          </p>
          <p className="text-xs text-[#68525A]">
            Fetching your personalized keepsake...
          </p>
        </div>
      </div>
    );
  }

  if (remoteNotFound) {
    return (
      <div className="min-h-screen bg-[#FBF8F7] text-[#23141A] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl border border-[rgba(138,43,72,0.14)] p-8 text-center space-y-4 shadow-sm">
          <h1 className="font-editorial text-3xl font-semibold text-[#23141A]">
            Letter Not Found
          </h1>
          <p className="text-sm text-[#68525A] leading-relaxed">
            This proposal link may have expired or been removed. You can create a
            brand new keepsake letter below.
          </p>
          <button
            type="button"
            onClick={handleEnterStudioMode}
            className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#B8254E] hover:bg-[#981B3E] text-white text-sm font-semibold transition-colors"
          >
            Create a Proposal
          </button>
        </div>
      </div>
    );
  }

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
            proposalId={activeProposalId}
            proposalOwnerId={activeProposalOwnerId}
            authUser={authUser}
            noAttempts={noAttempts}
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
              Customize names &amp; save to database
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
        authUser={authUser}
        authReady={authReady}
        activeProposalId={activeProposalId}
        onSelectSavedProposal={handleSelectSavedProposal}
        onClearSavedProposal={handleClearSavedProposal}
        onChange={setConfig}
        onClose={() => setCustomizeOpen(false)}
        onPreviewAsRecipient={handlePreviewAsRecipient}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ProposalExperience />
    </ErrorBoundary>
  );
}
