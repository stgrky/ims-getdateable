"use client";

import type { EpisodeCard } from "@/lib/podcast";

import { usePlayer } from "./PlayerProvider";

const SIZES = {
  md: "h-12 w-12",
  lg: "h-[4.5rem] w-[4.5rem] sm:h-20 sm:w-20",
};

export function PlayIcon({ playing, className }: { playing: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      {playing ? (
        <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
      ) : (
        <path d="M8 4.8v14.4a.8.8 0 0 0 1.2.7l11.4-7.2a.8.8 0 0 0 0-1.4L9.2 4.1a.8.8 0 0 0-1.2.7z" />
      )}
    </svg>
  );
}

/** Round play/pause. Pass `label` to get a full text button instead. */
export function PlayButton({
  episode,
  size = "md",
  label,
  className = "",
}: {
  episode: EpisodeCard;
  size?: keyof typeof SIZES;
  label?: string;
  className?: string;
}) {
  const { episode: current, status, toggle } = usePlayer();
  const mine = current?.slug === episode.slug;
  const active = mine && (status === "playing" || status === "loading");
  const name = `${active ? "Pause" : "Play"} ${episode.title}`;

  if (label) {
    return (
      <button type="button" onClick={() => toggle(episode)} className={`btn btn-orange ${className}`}>
        <PlayIcon playing={active} className="h-5 w-5" />
        {active ? "Pause" : label}
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={() => toggle(episode)}
      aria-label={name}
      className={`flex flex-none items-center justify-center rounded-full transition-colors ${
        active
          ? "bg-navy text-white hover:bg-navy-deep"
          : "bg-ember text-white hover:bg-[#a82c00]"
      } ${SIZES[size]} ${className}`}
    >
      <PlayIcon playing={active} className={size === "lg" ? "h-8 w-8" : "h-5 w-5"} />
    </button>
  );
}
