import Link from "next/link";

import { PlayButton } from "@/components/player/PlayButton";
import { formatDate, formatMinutes } from "@/lib/format";
import type { EpisodeCard } from "@/lib/podcast";

export function EpisodeMeta({ episode }: { episode: EpisodeCard }) {
  return (
    <>
      Season {episode.season}, episode {episode.number}
      <span aria-hidden className="mx-2">/</span>
      <time dateTime={episode.publishedAt}>{formatDate(episode.publishedAt)}</time>
      {episode.seconds ? (
        <>
          <span aria-hidden className="mx-2">/</span>
          {formatMinutes(episode.seconds)}
        </>
      ) : null}
    </>
  );
}

export function EpisodeRow({ episode }: { episode: EpisodeCard }) {
  return (
    <li className="flex items-start gap-4 border-t border-line py-6 sm:gap-7 sm:py-7">
      <PlayButton episode={episode} className="mt-0.5" />
      <div className="min-w-0 flex-1 lg:grid lg:grid-cols-[1.15fr_1fr] lg:gap-12">
        <div>
          <h3 className="display-3">
            <Link href={`/podcast/${episode.slug}`} className="transition-colors hover:text-ember">
              {episode.title}
            </Link>
          </h3>
          <p className="mt-2 text-sm text-slate">
            <EpisodeMeta episode={episode} />
          </p>
        </div>
        {episode.summary ? (
          <div className="mt-3 lg:mt-0">
            <p className="line-clamp-2 text-base text-slate">{episode.summary}</p>
          </div>
        ) : null}
      </div>
    </li>
  );
}
