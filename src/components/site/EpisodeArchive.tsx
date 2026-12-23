"use client";

import { useMemo, useState } from "react";

import type { EpisodeCard } from "@/lib/podcast";

import { EpisodeRow } from "./EpisodeRow";

export function EpisodeArchive({ episodes }: { episodes: EpisodeCard[] }) {
  const [query, setQuery] = useState("");
  const [season, setSeason] = useState<number | null>(null);
  const seasons = useMemo(
    () => [...new Set(episodes.map((e) => e.season))].sort((a, b) => b - a),
    [episodes]
  );

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = episodes.filter((e) => {
    if (season !== null && e.season !== season) return false;
    const text = `${e.title} ${e.summary}`.toLowerCase();
    return words.every((w) => text.includes(w));
  });

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-5">
        <div role="group" aria-label="Filter by season" className="flex flex-wrap gap-2">
          {[null, ...seasons].map((s) => (
            <button
              key={s ?? "all"}
              type="button"
              aria-pressed={season === s}
              onClick={() => setSeason(s)}
              className="min-h-11 rounded-full border-[1.5px] border-navy px-5 text-base font-semibold transition-colors hover:bg-mist aria-pressed:bg-navy aria-pressed:text-white"
            >
              {s === null ? "All" : `Season ${s}`}
            </button>
          ))}
        </div>
        <input
          id="episode-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search episodes"
          aria-label="Search episodes"
          className="field sm:max-w-xs"
        />
      </div>
      <p role="status" className="mt-8 text-base text-slate">
        {shown.length === 1 ? "1 episode" : `${shown.length} episodes`}
      </p>
      {shown.length > 0 ? (
        <ul className="mt-4 border-b border-line">
          {shown.map((episode) => (
            <EpisodeRow key={episode.slug} episode={episode} />
          ))}
        </ul>
      ) : (
        <div className="mt-4 border-t border-line py-10">
          <p className="text-lg">No episodes match that yet.</p>
          <button
            type="button"
            className="text-link mt-3"
            onClick={() => {
              setQuery("");
              setSeason(null);
            }}
          >
            Show every episode
          </button>
        </div>
      )}
    </>
  );
}
