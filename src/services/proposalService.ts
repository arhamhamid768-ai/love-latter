import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import {
  PROPOSAL_PRESETS,
  ProposalConfig,
  ProposalPresetId,
} from '../types/proposal';

export interface SavedProposalRecord {
  id: string;
  ownerId: string;
  status: 'active' | 'accepted';
  config: ProposalConfig;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface ProposalResponseRecord {
  id: string;
  proposalId: string;
  proposalOwnerId: string;
  responderUid: string;
  responderName: string;
  answer: 'yes';
  noAttempts: number;
  note: string;
  createdAtMs: number;
}

const VALID_ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;
const VALID_YT_REGEX = /^[a-zA-Z0-9_-]{0,20}$/;

function clampString(val: string, fallback: string, maxLen: number): string {
  const trimmed = val.trim();
  if (!trimmed) return fallback.slice(0, maxLen);
  return trimmed.slice(0, maxLen);
}

function sanitizeProposalConfig(config: ProposalConfig): {
  preset: ProposalPresetId;
  recipientName: string;
  senderName: string;
  letterTitle: string;
  loveNote: string;
  reasons: [string, string, string];
  questionHeadline: string;
  questionSubtext: string;
  yesLabel: string;
  yesResponseTitle: string;
  yesResponseNote: string;
  youtubeId: string;
} {
  const preset: ProposalPresetId =
    config.preset in PROPOSAL_PRESETS ? config.preset : 'classic';
  const fallback = PROPOSAL_PRESETS[preset].config;
  const cleanYt = config.youtubeId.trim().slice(0, 20);

  return {
    preset,
    recipientName: clampString(config.recipientName, fallback.recipientName, 80),
    senderName: clampString(config.senderName, fallback.senderName, 80),
    letterTitle: clampString(config.letterTitle, fallback.letterTitle, 160),
    loveNote: clampString(config.loveNote, fallback.loveNote, 1500),
    reasons: [
      clampString(config.reasons[0], fallback.reasons[0], 300),
      clampString(config.reasons[1], fallback.reasons[1], 300),
      clampString(config.reasons[2], fallback.reasons[2], 300),
    ],
    questionHeadline: clampString(
      config.questionHeadline,
      fallback.questionHeadline,
      160
    ),
    questionSubtext: clampString(
      config.questionSubtext,
      fallback.questionSubtext,
      240
    ),
    yesLabel: clampString(config.yesLabel, fallback.yesLabel, 60),
    yesResponseTitle: clampString(
      config.yesResponseTitle,
      fallback.yesResponseTitle,
      120
    ),
    yesResponseNote: clampString(
      config.yesResponseNote,
      fallback.yesResponseNote,
      600
    ),
    youtubeId: VALID_YT_REGEX.test(cleanYt) ? cleanYt : '',
  };
}

function docToSavedProposal(
  id: string,
  data: Record<string, unknown>
): SavedProposalRecord {
  const rawPreset = data.preset as ProposalPresetId;
  const preset: ProposalPresetId =
    rawPreset in PROPOSAL_PRESETS ? rawPreset : 'classic';
  const base = PROPOSAL_PRESETS[preset].config;
  const rawReasons = Array.isArray(data.reasons) ? data.reasons : [];

  const createdAt = data.createdAt as Timestamp | undefined;
  const updatedAt = data.updatedAt as Timestamp | undefined;

  return {
    id,
    ownerId: typeof data.ownerId === 'string' ? data.ownerId : '',
    status: data.status === 'accepted' ? 'accepted' : 'active',
    createdAtMs: createdAt?.toMillis ? createdAt.toMillis() : Date.now(),
    updatedAtMs: updatedAt?.toMillis ? updatedAt.toMillis() : Date.now(),
    config: {
      ...base,
      preset,
      recipientName:
        typeof data.recipientName === 'string'
          ? data.recipientName
          : base.recipientName,
      senderName:
        typeof data.senderName === 'string' ? data.senderName : base.senderName,
      letterTitle:
        typeof data.letterTitle === 'string'
          ? data.letterTitle
          : base.letterTitle,
      loveNote:
        typeof data.loveNote === 'string' ? data.loveNote : base.loveNote,
      reasons: [
        typeof rawReasons[0] === 'string' ? rawReasons[0] : base.reasons[0],
        typeof rawReasons[1] === 'string' ? rawReasons[1] : base.reasons[1],
        typeof rawReasons[2] === 'string' ? rawReasons[2] : base.reasons[2],
      ],
      questionHeadline:
        typeof data.questionHeadline === 'string'
          ? data.questionHeadline
          : base.questionHeadline,
      questionSubtext:
        typeof data.questionSubtext === 'string'
          ? data.questionSubtext
          : base.questionSubtext,
      yesLabel:
        typeof data.yesLabel === 'string' ? data.yesLabel : base.yesLabel,
      yesResponseTitle:
        typeof data.yesResponseTitle === 'string'
          ? data.yesResponseTitle
          : base.yesResponseTitle,
      yesResponseNote:
        typeof data.yesResponseNote === 'string'
          ? data.yesResponseNote
          : base.yesResponseNote,
      youtubeId:
        typeof data.youtubeId === 'string' ? data.youtubeId : base.youtubeId,
    },
  };
}

export async function createSavedProposal(
  config: ProposalConfig
): Promise<string> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in with Google to save your proposal.');
  }

  const newRef = doc(collection(db, 'proposals'));
  const sanitized = sanitizeProposalConfig(config);
  const path = `proposals/${newRef.id}`;

  try {
    await setDoc(newRef, {
      ...sanitized,
      ownerId: user.uid,
      status: 'active',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return newRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateSavedProposal(
  proposalId: string,
  config: ProposalConfig
): Promise<void> {
  if (!VALID_ID_REGEX.test(proposalId)) {
    throw new Error('Invalid proposal ID.');
  }
  const sanitized = sanitizeProposalConfig(config);
  const path = `proposals/${proposalId}`;

  try {
    await updateDoc(doc(db, 'proposals', proposalId), {
      ...sanitized,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function markProposalAcceptedByOwner(
  proposalId: string
): Promise<void> {
  if (!VALID_ID_REGEX.test(proposalId)) return;
  const path = `proposals/${proposalId}`;
  try {
    await updateDoc(doc(db, 'proposals', proposalId), {
      status: 'accepted',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteSavedProposal(proposalId: string): Promise<void> {
  if (!VALID_ID_REGEX.test(proposalId)) return;
  const path = `proposals/${proposalId}`;
  try {
    await deleteDoc(doc(db, 'proposals', proposalId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function getSavedProposalById(
  proposalId: string
): Promise<SavedProposalRecord | null> {
  if (!VALID_ID_REGEX.test(proposalId)) return null;
  const path = `proposals/${proposalId}`;

  try {
    const snap = await getDoc(doc(db, 'proposals', proposalId));
    if (!snap.exists()) return null;
    return docToSavedProposal(snap.id, snap.data() as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export function subscribeMyProposals(
  ownerId: string,
  onData: (items: SavedProposalRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'proposals';
  const q = query(collection(db, path), where('ownerId', '==', ownerId));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) =>
          docToSavedProposal(d.id, d.data() as Record<string, unknown>)
        )
        .sort((a, b) => b.updatedAtMs - a.updatedAtMs);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function recordOfficialYesResponse(params: {
  proposalId: string;
  proposalOwnerId: string;
  responderName: string;
  noAttempts: number;
  note: string;
}): Promise<string> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Sign in required to save response.');
  }
  if (
    !VALID_ID_REGEX.test(params.proposalId) ||
    !VALID_ID_REGEX.test(params.proposalOwnerId)
  ) {
    throw new Error('Invalid proposal reference.');
  }

  const responsesCol = collection(db, 'proposals', params.proposalId, 'responses');
  const newRef = doc(responsesCol);
  const path = `proposals/${params.proposalId}/responses/${newRef.id}`;

  const safeAttempts = Math.max(0, Math.min(500, Math.round(params.noAttempts)));
  const safeName = clampString(params.responderName, 'My Love', 80);
  const safeNote = params.note.trim().slice(0, 300);

  try {
    await setDoc(newRef, {
      proposalId: params.proposalId,
      proposalOwnerId: params.proposalOwnerId,
      responderUid: user.uid,
      responderName: safeName,
      answer: 'yes',
      noAttempts: safeAttempts,
      note: safeNote,
      createdAt: serverTimestamp(),
    });
    return newRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeProposalResponses(
  proposalId: string,
  proposalOwnerId: string,
  onData: (items: ProposalResponseRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = `proposals/${proposalId}/responses`;
  const q = query(
    collection(db, 'proposals', proposalId, 'responses'),
    where('proposalOwnerId', '==', proposalOwnerId)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => {
          const data = d.data() as Record<string, unknown>;
          const createdAt = data.createdAt as Timestamp | undefined;
          return {
            id: d.id,
            proposalId:
              typeof data.proposalId === 'string' ? data.proposalId : proposalId,
            proposalOwnerId:
              typeof data.proposalOwnerId === 'string'
                ? data.proposalOwnerId
                : proposalOwnerId,
            responderUid:
              typeof data.responderUid === 'string' ? data.responderUid : '',
            responderName:
              typeof data.responderName === 'string' ? data.responderName : '',
            answer: 'yes' as const,
            noAttempts:
              typeof data.noAttempts === 'number' ? data.noAttempts : 0,
            note: typeof data.note === 'string' ? data.note : '',
            createdAtMs: createdAt?.toMillis ? createdAt.toMillis() : Date.now(),
          };
        })
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}
