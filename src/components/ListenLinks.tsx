import { APPLE_URL, SPOTIFY_URL } from "@/lib/podcast";
import type { PodcastPage } from "@/sanity/types";

/** Spotify and Apple always; anything else the hosts add in the Studio. */
export function ListenLinks({
  page,
  className = "",
}: {
  page?: PodcastPage;
  className?: string;
}) {
  const links = [
    { label: "Spotify", url: page?.showUrl ?? SPOTIFY_URL },
    { label: "Apple Podcasts", url: APPLE_URL },
    ...(page?.platformLinks ?? []),
  ].filter(
    (l, i, all) => l.url && l.label && all.findIndex((o) => o.label === l.label) === i
  );
  return (
    <p className={`flex flex-wrap items-center gap-x-6 gap-y-3 ${className}`}>
      {links.map((l) => (
        <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="text-link py-1">
          {l.label}
        </a>
      ))}
    </p>
  );
}
