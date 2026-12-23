import type { Metadata } from "next";
import Link from "next/link";

import { Container } from "@/components/Container";
import { ListenLinks } from "@/components/ListenLinks";
import { PlayButton } from "@/components/player/PlayButton";
import { EpisodeArchive } from "@/components/site/EpisodeArchive";
import { EpisodeMeta } from "@/components/site/EpisodeRow";
import { getEpisodes, SPOTIFY_URL, toCard } from "@/lib/podcast";
import { defaultPodcastPage } from "@/lib/site-defaults";
import { safeFetch } from "@/sanity/client";
import { podcastPageQuery } from "@/sanity/queries";
import type { PodcastPage } from "@/sanity/types";

export const metadata: Metadata = {
  title: "Podcast",
  description:
    "Every episode of the Dateable AF podcast. Listen here, on Spotify or on Apple Podcasts.",
  alternates: { canonical: "/podcast" },
};

export default async function PodcastPageRoute() {
  const [page, episodes] = await Promise.all([
    safeFetch<PodcastPage>(podcastPageQuery, {}, defaultPodcastPage),
    getEpisodes(),
  ]);
  const cards = episodes.map(toCard);
  const latest = cards[0];

  return (
    <>
      <section className="on-navy bg-navy text-white">
        <Container className="grid items-center gap-x-16 gap-y-12 py-16 md:py-24 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <h1 className="display-1">{page.heading ?? "The podcast"}</h1>
            {page.intro ? <p className="mt-7 max-w-xl text-lg text-white/85">{page.intro}</p> : null}
            <ListenLinks page={page} className="mt-7" />
          </div>
          {latest ? (
            <div className="rounded-3xl bg-sky p-7 text-navy sm:p-10">
              <p className="text-base font-medium"><EpisodeMeta episode={latest} /></p>
              <h2 className="display-2 mt-4">{latest.title}</h2>
              {latest.summary ? <p className="mt-5 line-clamp-3">{latest.summary}</p> : null}
              <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
                <PlayButton episode={latest} label="Play episode" />
                <Link href={`/podcast/${latest.slug}`} className="text-link py-1">Episode page</Link>
              </div>
            </div>
          ) : null}
        </Container>
      </section>
      <section className="bg-cream py-16 md:py-24">
        <Container>
          {cards.length > 0 ? (
            <>
              <h2 className="display-2 mb-10">Every episode</h2>
              <EpisodeArchive episodes={cards} />
            </>
          ) : (
            <>
              <p className="mb-6 text-lg">
                The episode list isn&apos;t loading right now. You can listen on Spotify.
              </p>
              <iframe
                title="Dateable AF on Spotify"
                src={(page.showUrl ?? SPOTIFY_URL).replace("spotify.com/show", "spotify.com/embed/show")}
                className="h-[352px] w-full rounded-2xl border-0"
                allow="autoplay; encrypted-media; fullscreen"
              />
            </>
          )}
        </Container>
      </section>
    </>
  );
}
