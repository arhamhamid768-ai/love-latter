let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (Ctx) {
      audioCtx = new Ctx();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  delay = 0,
  volume = 0.08,
  type: OscillatorType = 'sine'
) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playEnvelopeOpenSound(muted: boolean) {
  if (muted) return;
  // Gentle harp two-note chime (C5 -> G5)
  playTone(523.25, 0.45, 0, 0.06, 'sine');
  playTone(783.99, 0.6, 0.1, 0.05, 'sine');
}

export function playDodgeSound(muted: boolean) {
  if (muted) return;
  // Soft playful plucked note
  playTone(392.0, 0.14, 0, 0.045, 'triangle');
  playTone(466.16, 0.12, 0.05, 0.035, 'triangle');
}

export function playCelebrationChord(muted: boolean) {
  if (muted) return;
  // Warm romantic major-9th ascending arpeggio (C5 - E5 - G5 - B5 - D6)
  const notes = [523.25, 659.25, 783.99, 987.77, 1174.66];
  notes.forEach((freq, idx) => {
    playTone(freq, 0.9, idx * 0.09, 0.055, 'sine');
  });
}
