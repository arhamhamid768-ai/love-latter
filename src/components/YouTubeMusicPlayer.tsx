import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Music, Pause, Play } from 'lucide-react';

interface YTPlayer {
  playVideo: () => void;
  pauseVideo: () => void;
  mute: () => void;
  unMute: () => void;
  loadVideoById: (videoId: string) => void;
  cueVideoById: (videoId: string) => void;
  destroy: () => void;
  getPlayerState: () => number;
}

interface YTNamespace {
  Player: new (
    element: HTMLElement | string,
    options: {
      videoId: string;
      width?: string | number;
      height?: string | number;
      playerVars?: Record<string, number | string>;
      events?: {
        onReady?: (event: { target: YTPlayer }) => void;
        onStateChange?: (event: { data: number; target: YTPlayer }) => void;
      };
    }
  ) => YTPlayer;
  PlayerState: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface YouTubeMusicPlayerProps {
  videoId: string;
  shouldPlay: boolean;
  muted: boolean;
  onPlayingChange?: (playing: boolean) => void;
}

let apiPromise: Promise<YTNamespace> | null = null;

function loadYouTubeApi(): Promise<YTNamespace> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('No window'));
  }
  if (window.YT && window.YT.Player) {
    return Promise.resolve(window.YT);
  }
  if (apiPromise) return apiPromise;

  apiPromise = new Promise<YTNamespace>((resolve) => {
    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (prevReady) prevReady();
      if (window.YT) resolve(window.YT);
    };

    const existingScript = document.querySelector(
      'script[src="https://www.youtube.com/iframe_api"]'
    );
    if (!existingScript) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      document.head.appendChild(tag);
    }
  });

  return apiPromise;
}

export function YouTubeMusicPlayer({
  videoId,
  shouldPlay,
  muted,
  onPlayingChange,
}: YouTubeMusicPlayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const loadedVideoIdRef = useRef<string>(videoId);
  const shouldPlayRef = useRef<boolean>(shouldPlay);
  const mutedRef = useRef<boolean>(muted);

  const [isReady, setIsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [expanded, setExpanded] = useState(false);

  shouldPlayRef.current = shouldPlay;
  mutedRef.current = muted;

  useEffect(() => {
    if (!videoId) return;
    let cancelled = false;

    loadYouTubeApi().then((YT) => {
      if (cancelled || !containerRef.current) return;

      // Clear previous mount node if re-initializing
      containerRef.current.innerHTML = '';
      const mountEl = document.createElement('div');
      containerRef.current.appendChild(mountEl);

      const player = new YT.Player(mountEl, {
        videoId,
        width: '260',
        height: '146',
        playerVars: {
          autoplay: 0,
          controls: 1,
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
          loop: 1,
          playlist: videoId,
        },
        events: {
          onReady: (event) => {
            if (cancelled) return;
            playerRef.current = event.target;
            loadedVideoIdRef.current = videoId;
            setIsReady(true);

            if (mutedRef.current) {
              event.target.mute();
            } else {
              event.target.unMute();
            }

            if (shouldPlayRef.current) {
              event.target.playVideo();
            }
          },
          onStateChange: (event) => {
            if (cancelled) return;
            const playing = event.data === YT.PlayerState.PLAYING;
            setIsPlaying(playing);
            onPlayingChange?.(playing);

            if (event.data === YT.PlayerState.ENDED) {
              event.target.playVideo();
            }
          },
        },
      });

      playerRef.current = player;
    });

    return () => {
      cancelled = true;
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // ignore cleanup errors
        }
        playerRef.current = null;
      }
      setIsReady(false);
    };
  }, [videoId]);

  // Sync play/pause intent
  useEffect(() => {
    const player = playerRef.current;
    if (!player || !isReady) return;
    try {
      if (shouldPlay) {
        player.playVideo();
      } else {
        player.pauseVideo();
      }
    } catch {
      // ignore player state race
    }
  }, [shouldPlay, isReady]);

  // Sync mute state
  useEffect(() => {
    const player = playerRef.current;
    if (!player || !isReady) return;
    try {
      if (muted) {
        player.mute();
      } else {
        player.unMute();
      }
    } catch {
      // ignore player state race
    }
  }, [muted, isReady]);

  if (!videoId) return null;

  const handleTogglePlay = () => {
    const player = playerRef.current;
    if (!player || !isReady) {
      setExpanded(true);
      return;
    }
    try {
      if (isPlaying) {
        player.pauseVideo();
      } else {
        if (!muted) player.unMute();
        player.playVideo();
      }
    } catch {
      setExpanded(true);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-30 flex flex-col items-end gap-2">
      {/* Keep iframe mounted with real dimensions; visually tuck away when collapsed so mobile browsers keep playing audio */}
      <div
        className={
          expanded
            ? 'rounded-2xl overflow-hidden border border-[rgba(138,43,72,0.16)] bg-white shadow-xl p-1.5 transition-opacity duration-200'
            : 'fixed bottom-0 right-0 w-[260px] h-[146px] opacity-[0.001] pointer-events-none overflow-hidden'
        }
        aria-hidden={!expanded}
      >
        <div ref={containerRef} />
      </div>

      {/* Compact Floating Music Bar */}
      <div className="flex items-center bg-white/95 backdrop-blur-md border border-[rgba(138,43,72,0.18)] rounded-xl shadow-md overflow-hidden">
        <button
          type="button"
          onClick={handleTogglePlay}
          className="min-h-[44px] px-3.5 py-2 flex items-center gap-2 text-xs font-medium text-[#23141A] hover:bg-[#F7EFF2] transition-colors whitespace-nowrap"
          aria-label={isPlaying ? 'Pause song' : 'Play song'}
        >
          <span className="w-6 h-6 rounded-full bg-[#B8254E] text-white flex items-center justify-center shrink-0">
            {isPlaying ? (
              <Pause className="w-3 h-3 fill-current" />
            ) : (
              <Play className="w-3 h-3 fill-current ml-0.5" />
            )}
          </span>
          <Music className="w-3.5 h-3.5 text-[#B8254E] shrink-0" />
          <span>{isPlaying ? 'Pause Song' : 'Play Song'}</span>
        </button>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-label={expanded ? 'Hide music player' : 'Show music player'}
          className="min-h-[44px] min-w-[40px] px-2.5 border-l border-[rgba(138,43,72,0.12)] text-[#68525A] hover:text-[#23141A] hover:bg-[#F7EFF2] flex items-center justify-center transition-colors"
        >
          {expanded ? (
            <ChevronDown className="w-4 h-4" />
          ) : (
            <ChevronUp className="w-4 h-4" />
          )}
        </button>
      </div>
    </div>
  );
}
