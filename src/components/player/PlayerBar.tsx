"use client";

import Link from "next/link";
import type { CSSProperties } from "react";

import { formatClock } from "@/lib/format";

import { PlayIcon } from "./PlayButton";
import { useClock, usePlayer } from "./PlayerProvider";

function Skip({ by, onSkip }: { by: number; onSkip: () => void }) {
  const back = by < 0;
  return (
    <button
      type="button"
      onClick={onSkip}
      aria-label={`${back ? "Back" : "Forward"} ${Math.abs(by)} seconds`}
      className="hidden h-11 w-11 items-center justify-center rounded-full text-sm font-semibold text-sky transition-colors hover:bg-white/10 sm:flex"
    >
      {back ? "−" : "+"}
      {Math.abs(by)}
    </button>
  );
}

/** Appears once something is playing and stays put from page to page. */
export function PlayerBar() {
  const { episode, status, toggle, seek, close } = usePlayer();
  const { time, duration } = useClock();
  if (!episode) return null;

  const active = status === "playing" || status === "loading";
  const played = duration ? (time / duration) * 100 : 0;

  return (
    <>
      <div aria-hidden className="h-28 bg-navy-deep sm:h-24" />
      <section
        aria-label="Podcast player"
        className="on-navy fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-navy-deep pb-[env(safe-area-inset-bottom)] text-white"
      >
        <div className="mx-auto flex max-w-[78rem] items-center gap-3 px-4 py-3 sm:gap-4 sm:px-8">
          <button
            type="button"
            onClick={() => toggle(episode)}
            aria-label={active ? "Pause" : "Play"}
            className="flex h-12 w-12 flex-none items-center justify-center rounded-full bg-ember text-white transition-colors hover:bg-[#a82c00]"
          >
            <PlayIcon playing={active} className="h-5 w-5" />
          </button>
          <Skip by={-15} onSkip={() => seek(time - 15)} />
          <Skip by={30} onSkip={() => seek(time + 30)} />
          <div className="min-w-0 flex-1">
            <Link
              href={`/podcast/${episode.slug}`}
              className="block truncate text-sm font-semibold hover:text-sky sm:text-base"
            >
              {episode.title}
            </Link>
            {status === "error" ? (
              <p role="alert" className="text-sm text-sky">
                This episode didn&apos;t load. Press play to try again.
              </p>
            ) : (
              <div className="flex items-center gap-3 text-xs tabular-nums text-sky">
                <span>{formatClock(time)}</span>
                <input
                  type="range"
                  className="scrubber"
                  min={0}
                  max={Math.max(1, Math.floor(duration))}
                  value={Math.floor(time)}
                  onChange={(e) => seek(Number(e.target.value))}
                  aria-label="Position in episode"
                  aria-valuetext={`${formatClock(time)} of ${formatClock(duration)}`}
                  style={{ "--played": `${played}%` } as CSSProperties}
                />
                <span>{formatClock(duration)}</span>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close player"
            className="flex h-11 w-11 flex-none items-center justify-center rounded-full text-sky transition-colors hover:bg-white/10"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
      </section>
    </>
  );
}
