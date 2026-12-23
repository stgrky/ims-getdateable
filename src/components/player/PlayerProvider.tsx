"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import type { EpisodeCard } from "@/lib/podcast";

type Status = "idle" | "loading" | "playing" | "paused" | "error";

interface PlayerState {
  episode: EpisodeCard | null;
  status: Status;
  /** Play this episode, or pause/resume it if it is already loaded. */
  toggle: (episode: EpisodeCard) => void;
  seek: (seconds: number) => void;
  close: () => void;
}

const PlayerContext = createContext<PlayerState | null>(null);
// Separate so a list of 50 play buttons does not re-render on every tick.
const ClockContext = createContext({ time: 0, duration: 0 });

/** One audio element for the whole site: it keeps playing between pages. */
export function PlayerProvider({ children }: { children: ReactNode }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [episode, setEpisode] = useState<EpisodeCard | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [clock, setClock] = useState({ time: 0, duration: 0 });

  const start = useCallback((el: HTMLAudioElement) => {
    el.play().catch((error: unknown) => {
      // AbortError only means another episode was picked before this one began.
      if (error instanceof DOMException && error.name === "AbortError") return;
      setStatus("error");
    });
  }, []);

  const toggle = useCallback(
    (next: EpisodeCard) => {
      const el = audio.current;
      if (!el) return;
      if (episode?.slug === next.slug && status !== "error") {
        if (el.paused) start(el);
        else el.pause();
        return;
      }
      setEpisode(next);
      setStatus("loading");
      setClock({ time: 0, duration: next.seconds });
      el.src = next.audioUrl;
      start(el);
    },
    [episode, status, start]
  );

  const seek = useCallback((seconds: number) => {
    const el = audio.current;
    if (!el || !Number.isFinite(seconds)) return;
    const end = Number.isFinite(el.duration) ? el.duration : seconds;
    el.currentTime = Math.min(Math.max(0, seconds), end);
    setClock((c) => ({ ...c, time: el.currentTime }));
  }, []);

  const close = useCallback(() => {
    const el = audio.current;
    if (el) {
      el.pause();
      el.removeAttribute("src");
      el.load();
    }
    setEpisode(null);
    setStatus("idle");
  }, []);

  const state = useMemo(
    () => ({ episode, status, toggle, seek, close }),
    [episode, status, toggle, seek, close]
  );

  return (
    <PlayerContext.Provider value={state}>
      <ClockContext.Provider value={clock}>
        {children}
        <audio
          ref={audio}
          preload="none"
          onPlaying={() => setStatus("playing")}
          onWaiting={() => setStatus("loading")}
          onPause={() => setStatus((s) => (s === "idle" || s === "error" ? s : "paused"))}
          onError={(e) => {
            if (e.currentTarget.getAttribute("src")) setStatus("error");
          }}
          onTimeUpdate={(e) => {
            const { currentTime, duration } = e.currentTarget;
            setClock((c) => ({
              time: currentTime,
              duration: Number.isFinite(duration) ? duration : c.duration,
            }));
          }}
        />
      </ClockContext.Provider>
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const player = useContext(PlayerContext);
  if (!player) throw new Error("usePlayer needs a PlayerProvider above it");
  return player;
}

export const useClock = () => useContext(ClockContext);
