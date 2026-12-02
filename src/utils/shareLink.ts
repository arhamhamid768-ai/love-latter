import { PROPOSAL_PRESETS, ProposalConfig, ProposalPresetId } from '../types/proposal';

interface CompactPayload {
  p?: ProposalPresetId;
  r?: string;
  s?: string;
  lt?: string;
  ln?: string;
  rs?: [string, string, string];
  qh?: string;
  qs?: string;
  yl?: string;
  yt?: string;
  yn?: string;
  vid?: string;
}

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(base64Url: string): string {
  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function encodeProposalConfig(config: ProposalConfig): string {
  const payload: CompactPayload = {
    p: config.preset,
    r: config.recipientName,
    s: config.senderName,
    lt: config.letterTitle,
    ln: config.loveNote,
    rs: config.reasons,
    qh: config.questionHeadline,
    qs: config.questionSubtext,
    yl: config.yesLabel,
    yt: config.yesResponseTitle,
    yn: config.yesResponseNote,
    vid: config.youtubeId,
  };
  return toBase64Url(JSON.stringify(payload));
}

export function decodeProposalConfig(encoded: string): ProposalConfig | null {
  try {
    const json = fromBase64Url(encoded);
    const data = JSON.parse(json) as CompactPayload;
    const presetKey: ProposalPresetId =
      data.p && data.p in PROPOSAL_PRESETS ? data.p : 'classic';
    const base = PROPOSAL_PRESETS[presetKey].config;

    return {
      ...base,
      preset: presetKey,
      recipientName: data.r?.trim() || base.recipientName,
      senderName: data.s?.trim() || base.senderName,
      letterTitle: data.lt?.trim() || base.letterTitle,
      loveNote: data.ln?.trim() || base.loveNote,
      reasons:
        Array.isArray(data.rs) && data.rs.length === 3
          ? [
              data.rs[0]?.trim() || base.reasons[0],
              data.rs[1]?.trim() || base.reasons[1],
              data.rs[2]?.trim() || base.reasons[2],
            ]
          : base.reasons,
      questionHeadline: data.qh?.trim() || base.questionHeadline,
      questionSubtext: data.qs?.trim() || base.questionSubtext,
      yesLabel: data.yl?.trim() || base.yesLabel,
      yesResponseTitle: data.yt?.trim() || base.yesResponseTitle,
      yesResponseNote: data.yn?.trim() || base.yesResponseNote,
      youtubeId: data.vid !== undefined ? data.vid : base.youtubeId,
    };
  } catch {
    return null;
  }
}

export function getInitialProposalState(): {
  config: ProposalConfig;
  isSharedLink: boolean;
} {
  if (typeof window === 'undefined') {
    return { config: PROPOSAL_PRESETS.classic.config, isSharedLink: false };
  }

  const params = new URLSearchParams(window.location.search);
  const queryToken = params.get('p');

  if (queryToken) {
    const decoded = decodeProposalConfig(queryToken);
    if (decoded) {
      return { config: decoded, isSharedLink: true };
    }
  }

  // Fallback support for hash-based links (#p=...)
  if (window.location.hash.startsWith('#p=')) {
    const hashToken = window.location.hash.slice(3);
    const decoded = decodeProposalConfig(hashToken);
    if (decoded) {
      return { config: decoded, isSharedLink: true };
    }
  }

  return { config: PROPOSAL_PRESETS.classic.config, isSharedLink: false };
}

export function getProposalIdFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id')?.trim();
  if (id && /^[a-zA-Z0-9_-]{1,128}$/.test(id)) {
    return id;
  }
  return null;
}

export function buildDatabaseShareUrl(proposalId: string): string {
  const url = new URL(window.location.href);
  url.search = `?id=${encodeURIComponent(proposalId)}`;
  url.hash = '';
  return url.toString();
}

export function buildShareableUrl(config: ProposalConfig): string {
  const token = encodeProposalConfig(config);
  const url = new URL(window.location.href);
  url.search = `?p=${token}`;
  url.hash = '';
  return url.toString();
}
