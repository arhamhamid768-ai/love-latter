import { useState } from 'react';
import { signInWithPopup, User } from 'firebase/auth';
import { Check, Copy, Download, Heart, RotateCcw, Send } from 'lucide-react';
import { motion } from 'motion/react';
import { auth, googleProvider } from '../firebase';
import { recordOfficialYesResponse } from '../services/proposalService';
import { PROPOSAL_IMAGES, ProposalConfig } from '../types/proposal';
import { downloadKeepsakeCard } from '../utils/keepsakeCard';
import { ResilientImage } from './ResilientImage';

interface CelebrationStageProps {
  config: ProposalConfig;
  isSharedLink: boolean;
  proposalId: string | null;
  proposalOwnerId: string | null;
  authUser: User | null;
  noAttempts: number;
  onReplay: () => void;
  onOpenCustomize: () => void;
}

export function CelebrationStage({
  config,
  isSharedLink,
  proposalId,
  proposalOwnerId,
  authUser,
  noAttempts,
  onReplay,
  onOpenCustomize,
}: CelebrationStageProps) {
  const [copiedReply, setCopiedReply] = useState(false);
  const [replyNote, setReplyNote] = useState('');
  const [savingResponse, setSavingResponse] = useState(false);
  const [savedResponse, setSavedResponse] = useState(false);
  const [responseError, setResponseError] = useState('');

  const formattedDate = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const handleCopySweetReply = async () => {
    const replyText =
      config.preset === 'roman_urdu'
        ? `${config.senderName}, maine Haan keh diya! ❤️ (${config.recipientName})`
        : `${config.senderName}, I said YES! ❤️ — ${config.recipientName}`;
    try {
      await navigator.clipboard.writeText(replyText);
      setCopiedReply(true);
      setTimeout(() => setCopiedReply(false), 2400);
    } catch {
      setCopiedReply(false);
    }
  };

  const handleSaveOfficialYes = async () => {
    if (!proposalId || !proposalOwnerId) return;
    setResponseError('');
    setSavingResponse(true);
    try {
      let currentUser = authUser || auth.currentUser;
      if (!currentUser) {
        const cred = await signInWithPopup(auth, googleProvider);
        currentUser = cred.user;
      }
      await recordOfficialYesResponse({
        proposalId,
        proposalOwnerId,
        responderName:
          currentUser.displayName || config.recipientName || 'My Love',
        noAttempts,
        note: replyNote,
      });
      setSavedResponse(true);
    } catch (err) {
      setResponseError(
        err instanceof Error
          ? err.message
          : 'Could not save confirmation right now.'
      );
    } finally {
      setSavingResponse(false);
    }
  };

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-8 py-8 sm:py-14">
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="bg-white rounded-3xl border border-[rgba(138,43,72,0.14)] shadow-sm overflow-hidden"
      >
        {/* Cinematic Celebration Banner with Measured Scrim */}
        <div className="relative h-64 sm:h-80 w-full overflow-hidden">
          <ResilientImage
            src={PROPOSAL_IMAGES.celebration}
            alt="Evening garden pathway with warm fairy lights and crimson rose petals"
            fallbackTitle={config.yesResponseTitle}
            fallbackSubtitle={`${config.recipientName} & ${config.senderName}`}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1E0E14]/90 via-[#1E0E14]/45 to-transparent flex flex-col justify-end p-6 sm:p-10">
            <div className="flex items-center gap-2 text-xs font-medium text-white/85 mb-2">
              <span>Official Keepsake</span>
              <span aria-hidden="true">·</span>
              <span>{formattedDate}</span>
            </div>
            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-semibold text-white leading-tight">
              {config.yesResponseTitle}
            </h1>
          </div>
        </div>

        {/* Certificate Details Body */}
        <div className="p-6 sm:p-10 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-8 space-y-4">
              <div className="flex items-center gap-2 text-sm font-medium text-[#B8254E]">
                <Heart className="w-4 h-4 fill-current shrink-0" />
                <span>
                  {config.recipientName} &amp; {config.senderName}
                </span>
              </div>

              <p className="font-editorial text-2xl sm:text-3xl italic text-[#23141A] leading-snug">
                “{config.yesResponseNote}”
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3 text-xs text-[#68525A]">
                <span>Question: {config.questionHeadline}</span>
                <span aria-hidden="true">·</span>
                <span>Answer: {config.yesLabel}</span>
                {noAttempts > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      Playful No dodges: {noAttempts}
                    </span>
                  </>
                )}
              </div>
            </div>

            <div className="md:col-span-4 flex justify-start md:justify-end">
              <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-2xl overflow-hidden border border-[rgba(138,43,72,0.14)] shadow-xs shrink-0">
                <ResilientImage
                  src={PROPOSAL_IMAGES.ring}
                  alt="Promise ring keepsake"
                  fallbackTitle="Forever"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Optional Database Confirmation Receipt for Saved Proposals */}
          {proposalId && proposalOwnerId && (
            <div className="rounded-2xl bg-[#FBF8F7] border border-[rgba(138,43,72,0.12)] p-5 sm:p-6 space-y-3">
              {savedResponse ? (
                <div className="flex items-center gap-3 text-sm font-medium text-[#23141A]">
                  <span className="w-7 h-7 rounded-full bg-[#B8254E] text-white flex items-center justify-center shrink-0">
                    <Check className="w-4 h-4" />
                  </span>
                  <span>
                    Your official Yes is saved in {config.senderName}’s keepsake
                    database.
                  </span>
                </div>
              ) : (
                <>
                  <div>
                    <h2 className="text-sm font-semibold text-[#23141A]">
                      Send Official Keepsake Receipt to {config.senderName}
                    </h2>
                    <p className="text-xs text-[#68525A] mt-0.5">
                      Leave an optional note and save your Yes directly to the
                      database.
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      value={replyNote}
                      maxLength={300}
                      onChange={(e) => setReplyNote(e.target.value)}
                      placeholder="Write a sweet note back (optional)..."
                      className="flex-1 min-h-[44px] px-3.5 py-2 text-sm bg-white border border-[rgba(138,43,72,0.18)] rounded-xl text-[#23141A] focus:outline-none focus:border-[#B8254E]"
                    />
                    <button
                      type="button"
                      disabled={savingResponse}
                      onClick={handleSaveOfficialYes}
                      className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#23141A] hover:bg-[#3A222B] disabled:opacity-60 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Send className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {savingResponse
                          ? 'Saving...'
                          : authUser
                            ? 'Save Official Yes'
                            : 'Sign In & Save Yes'}
                      </span>
                    </button>
                  </div>
                  {responseError && (
                    <p className="text-xs text-[#B8254E]">{responseError}</p>
                  )}
                </>
              )}
            </div>
          )}

          <div className="h-px bg-[rgba(138,43,72,0.12)]" />

          {/* Working Keepsake Actions */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => downloadKeepsakeCard(config)}
                className="min-h-[48px] px-6 py-3 rounded-xl bg-[#B8254E] hover:bg-[#981B3E] text-white text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>Save Keepsake Card</span>
              </button>

              {isSharedLink ? (
                <button
                  type="button"
                  onClick={handleCopySweetReply}
                  className="min-h-[48px] px-5 py-3 rounded-xl border border-[rgba(138,43,72,0.2)] text-[#23141A] hover:bg-[#F7EFF2] text-sm font-medium flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  {copiedReply ? (
                    <>
                      <Check className="w-4 h-4 text-[#B8254E] shrink-0" />
                      <span>Reply Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-[#B8254E] shrink-0" />
                      <span>Copy Reply for {config.senderName}</span>
                    </>
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenCustomize}
                  className="min-h-[48px] px-5 py-3 rounded-xl border border-[rgba(138,43,72,0.2)] text-[#23141A] hover:bg-[#F7EFF2] text-sm font-medium transition-colors whitespace-nowrap"
                >
                  Personalize &amp; Share Link
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={onReplay}
              className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium text-[#68525A] hover:text-[#23141A] hover:bg-[#F7EFF2] flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4 shrink-0" />
              <span>Replay Moment</span>
            </button>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
