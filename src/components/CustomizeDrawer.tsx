import { useEffect, useState } from 'react';
import { signInWithPopup, signOut, User } from 'firebase/auth';
import {
  Check,
  Cloud,
  Copy,
  Eye,
  Heart,
  LogIn,
  LogOut,
  Plus,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { auth, googleProvider } from '../firebase';
import {
  createSavedProposal,
  deleteSavedProposal,
  ProposalResponseRecord,
  SavedProposalRecord,
  subscribeMyProposals,
  subscribeProposalResponses,
  updateSavedProposal,
} from '../services/proposalService';
import {
  DEFAULT_YOUTUBE_ID,
  extractYouTubeId,
  PROPOSAL_PRESETS,
  ProposalConfig,
  ProposalPresetId,
} from '../types/proposal';
import {
  buildDatabaseShareUrl,
  buildShareableUrl,
} from '../utils/shareLink';

interface CustomizeDrawerProps {
  open: boolean;
  config: ProposalConfig;
  authUser: User | null;
  authReady: boolean;
  activeProposalId: string | null;
  onSelectSavedProposal: (record: SavedProposalRecord) => void;
  onClearSavedProposal: () => void;
  onChange: (next: ProposalConfig) => void;
  onClose: () => void;
  onPreviewAsRecipient: () => void;
}

export function CustomizeDrawer({
  open,
  config,
  authUser,
  authReady,
  activeProposalId,
  onSelectSavedProposal,
  onClearSavedProposal,
  onChange,
  onClose,
  onPreviewAsRecipient,
}: CustomizeDrawerProps) {
  const [copied, setCopied] = useState(false);
  const [savingDb, setSavingDb] = useState(false);
  const [dbFeedback, setDbFeedback] = useState('');
  const [dbError, setDbError] = useState('');
  const [savedList, setSavedList] = useState<SavedProposalRecord[]>([]);
  const [responses, setResponses] = useState<ProposalResponseRecord[]>([]);
  const [songInput, setSongInput] = useState(
    config.youtubeId ? `https://www.youtube.com/watch?v=${config.youtubeId}` : ''
  );

  useEffect(() => {
    setSongInput(
      config.youtubeId
        ? `https://www.youtube.com/watch?v=${config.youtubeId}`
        : ''
    );
  }, [config.youtubeId, activeProposalId, open]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || !authReady || !authUser) {
      setSavedList([]);
      return;
    }
    const unsub = subscribeMyProposals(
      authUser.uid,
      (items) => setSavedList(items),
      (err) => setDbError(err.message)
    );
    return () => unsub();
  }, [open, authReady, authUser]);

  useEffect(() => {
    if (!open || !authReady || !authUser || !activeProposalId) {
      setResponses([]);
      return;
    }
    const unsub = subscribeProposalResponses(
      activeProposalId,
      authUser.uid,
      (items) => setResponses(items),
      () => setResponses([])
    );
    return () => unsub();
  }, [open, authReady, authUser, activeProposalId]);

  if (!open) return null;

  const shareUrl = activeProposalId
    ? buildDatabaseShareUrl(activeProposalId)
    : buildShareableUrl(config);

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
    `Hey ${config.recipientName}, I made something special for you. Open this when you have a quiet minute: ${shareUrl}`
  )}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const handleSignIn = async () => {
    setDbError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setDbError(
        err instanceof Error ? err.message : 'Google sign-in was cancelled.'
      );
    }
  };

  const handleSignOut = async () => {
    setDbError('');
    try {
      await signOut(auth);
      onClearSavedProposal();
    } catch (err) {
      setDbError(err instanceof Error ? err.message : 'Could not sign out.');
    }
  };

  const handleSaveToDatabase = async () => {
    if (!authUser) {
      await handleSignIn();
      return;
    }
    setDbError('');
    setDbFeedback('');
    setSavingDb(true);
    try {
      if (activeProposalId) {
        await updateSavedProposal(activeProposalId, config);
        setDbFeedback('Saved changes to Firestore.');
      } else {
        const newId = await createSavedProposal(config);
        onSelectSavedProposal({
          id: newId,
          ownerId: authUser.uid,
          status: 'active',
          config,
          createdAtMs: Date.now(),
          updatedAtMs: Date.now(),
        });
        setDbFeedback('Saved to database! Short link is ready below.');
      }
      setTimeout(() => setDbFeedback(''), 3200);
    } catch (err) {
      setDbError(
        err instanceof Error ? err.message : 'Failed to save proposal.'
      );
    } finally {
      setSavingDb(false);
    }
  };

  const handleDeleteSaved = async (id: string) => {
    setDbError('');
    try {
      await deleteSavedProposal(id);
      if (activeProposalId === id) {
        onClearSavedProposal();
      }
    } catch (err) {
      setDbError(
        err instanceof Error ? err.message : 'Failed to delete proposal.'
      );
    }
  };

  const applyPreset = (presetId: ProposalPresetId) => {
    const presetConfig = PROPOSAL_PRESETS[presetId].config;
    onChange({
      ...presetConfig,
      recipientName:
        config.recipientName !==
        PROPOSAL_PRESETS[config.preset].config.recipientName
          ? config.recipientName
          : presetConfig.recipientName,
      senderName:
        config.senderName !== PROPOSAL_PRESETS[config.preset].config.senderName
          ? config.senderName
          : presetConfig.senderName,
      youtubeId: config.youtubeId || DEFAULT_YOUTUBE_ID,
    });
  };

  const updateReason = (index: 0 | 1 | 2, value: string) => {
    const nextReasons: [string, string, string] = [...config.reasons] as [
      string,
      string,
      string,
    ];
    nextReasons[index] = value;
    onChange({ ...config, reasons: nextReasons });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/35 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Personalize your proposal"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <aside className="relative z-10 w-full max-w-xl bg-white h-full overflow-y-auto border-l border-[rgba(138,43,72,0.12)] shadow-2xl flex flex-col">
        <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-[rgba(138,43,72,0.12)] px-6 py-5 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-editorial text-2xl font-semibold text-[#23141A]">
              Personalize Your Proposal
            </h2>
            <p className="text-xs text-[#68525A] mt-0.5">
              Save to Firestore for a short link &amp; live Yes notifications
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close customization panel"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-[#68525A] hover:text-[#23141A] hover:bg-[#F7EFF2] transition-colors focus-visible:outline-2 focus-visible:outline-[#B8254E]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 flex-1">
          {/* Cloud Database & Saved Proposals Section */}
          <div className="rounded-2xl bg-[#FBF8F7] border border-[rgba(138,43,72,0.14)] p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#23141A]">
                <Cloud className="w-4 h-4 text-[#B8254E] shrink-0" />
                <span>Database Sync</span>
              </div>

              {authUser ? (
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="text-xs font-medium text-[#68525A] hover:text-[#23141A] flex items-center gap-1.5 whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5 shrink-0" />
                  <span>Sign Out</span>
                </button>
              ) : null}
            </div>

            {!authUser ? (
              <div className="space-y-3">
                <p className="text-xs text-[#68525A] leading-relaxed">
                  Sign in with Google to store proposals in Firestore, get clean
                  short links, and track when she says Yes.
                </p>
                <button
                  type="button"
                  onClick={handleSignIn}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#23141A] hover:bg-[#3A222B] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  <LogIn className="w-4 h-4 shrink-0" />
                  <span>Sign In with Google</span>
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="text-xs text-[#68525A]">
                  Signed in as{' '}
                  <span className="font-medium text-[#23141A]">
                    {authUser.displayName || authUser.email}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={savingDb}
                    onClick={handleSaveToDatabase}
                    className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#23141A] hover:bg-[#3A222B] disabled:opacity-60 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                  >
                    <Cloud className="w-4 h-4 shrink-0" />
                    <span>
                      {savingDb
                        ? 'Saving...'
                        : activeProposalId
                          ? 'Update Saved Proposal'
                          : 'Save Proposal to Database'}
                    </span>
                  </button>

                  {activeProposalId && (
                    <button
                      type="button"
                      onClick={onClearSavedProposal}
                      className="min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[rgba(138,43,72,0.2)] bg-white text-[#23141A] hover:bg-[#F7EFF2] text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5 shrink-0" />
                      <span>New</span>
                    </button>
                  )}
                </div>

                {dbFeedback && (
                  <p className="text-xs font-medium text-[#B8254E]">
                    {dbFeedback}
                  </p>
                )}

                {responses.length > 0 && (
                  <div className="pt-3 border-t border-[rgba(138,43,72,0.12)] space-y-2">
                    <p className="text-xs font-semibold text-[#B8254E] flex items-center gap-1.5">
                      <Heart className="w-3.5 h-3.5 fill-current shrink-0" />
                      <span>She Said Yes!</span>
                    </p>
                    {responses.map((resp) => (
                      <div
                        key={resp.id}
                        className="text-xs text-[#23141A] bg-white border border-[rgba(138,43,72,0.12)] rounded-xl p-3 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2 text-[#68525A]">
                          <span className="font-medium text-[#23141A]">
                            {resp.responderName}
                          </span>
                          <span className="tabular-nums">
                            {resp.noAttempts} No dodges
                          </span>
                        </div>
                        {resp.note && (
                          <p className="italic text-[#23141A]">“{resp.note}”</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {savedList.length > 0 && (
                  <div className="pt-3 border-t border-[rgba(138,43,72,0.12)] space-y-2">
                    <p className="text-xs font-semibold text-[#68525A]">
                      Your Saved Proposals ({savedList.length})
                    </p>
                    <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                      {savedList.map((item) => {
                        const isSelected = activeProposalId === item.id;
                        return (
                          <div
                            key={item.id}
                            className={`flex items-center justify-between gap-3 p-3 rounded-xl border text-xs ${
                              isSelected
                                ? 'bg-white border-[#B8254E]'
                                : 'bg-white border-[rgba(138,43,72,0.12)]'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => onSelectSavedProposal(item)}
                              className="min-w-0 flex-1 text-left"
                            >
                              <p className="font-semibold text-[#23141A] truncate">
                                For {item.config.recipientName}
                              </p>
                              <p className="text-[#68525A] truncate mt-0.5">
                                {item.config.questionHeadline} ·{' '}
                                {new Date(item.updatedAtMs).toLocaleDateString()}
                              </p>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeleteSaved(item.id)}
                              aria-label={`Delete proposal for ${item.config.recipientName}`}
                              className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#68525A] hover:text-[#B8254E] hover:bg-[#F7EFF2] transition-colors shrink-0"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {dbError && <p className="text-xs text-[#B8254E]">{dbError}</p>}
          </div>

          {/* Style Preset Selector */}
          <div>
            <label className="block text-xs font-semibold text-[#68525A] mb-2">
              Choose Language &amp; Tone Preset
            </label>
            <div className="grid grid-cols-2 gap-2 p-1 bg-[#F7EFF2] rounded-xl">
              {(Object.keys(PROPOSAL_PRESETS) as ProposalPresetId[]).map(
                (id) => {
                  const active = config.preset === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => applyPreset(id)}
                      className={`min-h-[42px] px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap truncate ${
                        active
                          ? 'bg-white text-[#23141A] shadow-xs'
                          : 'text-[#68525A] hover:text-[#23141A]'
                      }`}
                    >
                      {PROPOSAL_PRESETS[id].label}
                    </button>
                  );
                }
              )}
            </div>
          </div>

          {/* Names Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="recipient-name"
                className="block text-xs font-semibold text-[#68525A] mb-1.5"
              >
                Her Name
              </label>
              <input
                id="recipient-name"
                type="text"
                maxLength={80}
                value={config.recipientName}
                onChange={(e) =>
                  onChange({ ...config, recipientName: e.target.value })
                }
                placeholder="e.g. Zoya"
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#FBF8F7] border border-[rgba(138,43,72,0.18)] rounded-lg text-[#23141A] focus:outline-none focus:border-[#B8254E]"
              />
            </div>

            <div>
              <label
                htmlFor="sender-name"
                className="block text-xs font-semibold text-[#68525A] mb-1.5"
              >
                Your Name
              </label>
              <input
                id="sender-name"
                type="text"
                maxLength={80}
                value={config.senderName}
                onChange={(e) =>
                  onChange({ ...config, senderName: e.target.value })
                }
                placeholder="e.g. Arham"
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#FBF8F7] border border-[rgba(138,43,72,0.18)] rounded-lg text-[#23141A] focus:outline-none focus:border-[#B8254E]"
              />
            </div>
          </div>

          {/* Big Question */}
          <div className="space-y-3 pt-2 border-t border-[rgba(138,43,72,0.1)]">
            <div>
              <label
                htmlFor="question-headline"
                className="block text-xs font-semibold text-[#68525A] mb-1.5"
              >
                The Big Question
              </label>
              <input
                id="question-headline"
                type="text"
                maxLength={160}
                value={config.questionHeadline}
                onChange={(e) =>
                  onChange({ ...config, questionHeadline: e.target.value })
                }
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#FBF8F7] border border-[rgba(138,43,72,0.18)] rounded-lg text-[#23141A] focus:outline-none focus:border-[#B8254E]"
              />
            </div>

            <div>
              <label
                htmlFor="question-subtext"
                className="block text-xs font-semibold text-[#68525A] mb-1.5"
              >
                Subtitle Under Question
              </label>
              <input
                id="question-subtext"
                type="text"
                maxLength={240}
                value={config.questionSubtext}
                onChange={(e) =>
                  onChange({ ...config, questionSubtext: e.target.value })
                }
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#FBF8F7] border border-[rgba(138,43,72,0.18)] rounded-lg text-[#23141A] focus:outline-none focus:border-[#B8254E]"
              />
            </div>
          </div>

          {/* Love Letter */}
          <div className="space-y-3 pt-2 border-t border-[rgba(138,43,72,0.1)]">
            <div>
              <label
                htmlFor="letter-title"
                className="block text-xs font-semibold text-[#68525A] mb-1.5"
              >
                Letter Heading
              </label>
              <input
                id="letter-title"
                type="text"
                maxLength={160}
                value={config.letterTitle}
                onChange={(e) =>
                  onChange({ ...config, letterTitle: e.target.value })
                }
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#FBF8F7] border border-[rgba(138,43,72,0.18)] rounded-lg text-[#23141A] focus:outline-none focus:border-[#B8254E]"
              />
            </div>

            <div>
              <label
                htmlFor="love-note"
                className="block text-xs font-semibold text-[#68525A] mb-1.5"
              >
                Your Personal Note
              </label>
              <textarea
                id="love-note"
                rows={3}
                maxLength={1500}
                value={config.loveNote}
                onChange={(e) =>
                  onChange({ ...config, loveNote: e.target.value })
                }
                className="w-full px-3.5 py-2.5 text-sm bg-[#FBF8F7] border border-[rgba(138,43,72,0.18)] rounded-lg text-[#23141A] focus:outline-none focus:border-[#B8254E] leading-relaxed"
              />
            </div>
          </div>

          {/* 3 Reasons */}
          <div className="space-y-2.5 pt-2 border-t border-[rgba(138,43,72,0.1)]">
            <span className="block text-xs font-semibold text-[#68525A]">
              Three Reasons Why You Love Her
            </span>
            {([0, 1, 2] as const).map((idx) => (
              <input
                key={idx}
                type="text"
                maxLength={300}
                aria-label={`Reason ${idx + 1}`}
                value={config.reasons[idx]}
                onChange={(e) => updateReason(idx, e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#FBF8F7] border border-[rgba(138,43,72,0.18)] rounded-lg text-[#23141A] focus:outline-none focus:border-[#B8254E]"
              />
            ))}
          </div>

          {/* Celebration Message */}
          <div className="space-y-3 pt-2 border-t border-[rgba(138,43,72,0.1)]">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="yes-label"
                  className="block text-xs font-semibold text-[#68525A] mb-1.5"
                >
                  Yes Button Text
                </label>
                <input
                  id="yes-label"
                  type="text"
                  maxLength={60}
                  value={config.yesLabel}
                  onChange={(e) =>
                    onChange({ ...config, yesLabel: e.target.value })
                  }
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#FBF8F7] border border-[rgba(138,43,72,0.18)] rounded-lg text-[#23141A] focus:outline-none focus:border-[#B8254E]"
                />
              </div>
              <div>
                <label
                  htmlFor="yes-title"
                  className="block text-xs font-semibold text-[#68525A] mb-1.5"
                >
                  Celebration Title
                </label>
                <input
                  id="yes-title"
                  type="text"
                  maxLength={120}
                  value={config.yesResponseTitle}
                  onChange={(e) =>
                    onChange({ ...config, yesResponseTitle: e.target.value })
                  }
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#FBF8F7] border border-[rgba(138,43,72,0.18)] rounded-lg text-[#23141A] focus:outline-none focus:border-[#B8254E]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="yes-note"
                className="block text-xs font-semibold text-[#68525A] mb-1.5"
              >
                Promise After She Says Yes
              </label>
              <textarea
                id="yes-note"
                rows={2}
                maxLength={600}
                value={config.yesResponseNote}
                onChange={(e) =>
                  onChange({ ...config, yesResponseNote: e.target.value })
                }
                className="w-full px-3.5 py-2.5 text-sm bg-[#FBF8F7] border border-[rgba(138,43,72,0.18)] rounded-lg text-[#23141A] focus:outline-none focus:border-[#B8254E] leading-relaxed"
              />
            </div>
          </div>

          {/* Background Song */}
          <div className="space-y-2 pt-2 border-t border-[rgba(138,43,72,0.1)]">
            <label
              htmlFor="youtube-song"
              className="block text-xs font-semibold text-[#68525A]"
            >
              Background Song (YouTube Link or Video ID)
            </label>
            <input
              id="youtube-song"
              type="text"
              value={songInput}
              onChange={(e) => {
                const raw = e.target.value;
                setSongInput(raw);
                if (!raw.trim()) {
                  onChange({ ...config, youtubeId: '' });
                  return;
                }
                const extracted = extractYouTubeId(raw);
                if (extracted) {
                  onChange({ ...config, youtubeId: extracted });
                }
              }}
              placeholder="Paste any YouTube song link"
              className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#FBF8F7] border border-[rgba(138,43,72,0.18)] rounded-lg text-[#23141A] focus:outline-none focus:border-[#B8254E]"
            />
            <p className="text-xs text-[#68525A]">
              {config.youtubeId
                ? `Active song ID: ${config.youtubeId} (starts automatically when she opens the letter)`
                : 'Leave empty to disable background music'}
            </p>
          </div>
        </div>

        {/* Sticky Footer Actions */}
        <div className="sticky bottom-0 bg-white border-t border-[rgba(138,43,72,0.12)] p-6 space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={handleCopy}
              className="flex-1 min-h-[46px] px-5 py-2.5 rounded-xl bg-[#B8254E] hover:bg-[#981B3E] text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 shrink-0" />
                  <span>
                    {activeProposalId ? 'Short Link Copied!' : 'Link Copied!'}
                  </span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 shrink-0" />
                  <span>
                    {activeProposalId
                      ? 'Copy Database Short Link'
                      : 'Copy Shareable Link'}
                  </span>
                </>
              )}
            </button>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[46px] px-5 py-2.5 rounded-xl border border-[rgba(138,43,72,0.22)] text-[#23141A] hover:bg-[#F7EFF2] text-sm font-medium flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <Send className="w-4 h-4 shrink-0 text-[#B8254E]" />
              <span>Send on WhatsApp</span>
            </a>
          </div>

          <button
            type="button"
            onClick={onPreviewAsRecipient}
            className="w-full min-h-[42px] px-4 py-2 rounded-xl text-xs font-medium text-[#68525A] hover:text-[#23141A] hover:bg-[#F7EFF2] flex items-center justify-center gap-2 transition-colors"
          >
            <Eye className="w-4 h-4 shrink-0" />
            <span>Preview from the beginning as {config.recipientName}</span>
          </button>
        </div>
      </aside>
    </div>
  );
}
