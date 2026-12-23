import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";

import { Container } from "@/components/Container";
import { ListenLinks } from "@/components/ListenLinks";
import { PlayButton } from "@/components/player/PlayButton";
import { EpisodeMeta } from "@/components/site/EpisodeRow";
import { getEpisodes, toCard, type Episode, type NoteBlock } from "@/lib/podcast";

interface PageProps {
  params: Promise<{ slug: string }>;
}

const load = cache(async (slug: string) => {
  const episodes = await getEpisodes();
  const index = episodes.findIndex((e) => e.slug === slug);
  if (index >= 0) {
    return { episode: episodes[index], newer: episodes[index - 1], older: episodes[index + 1] };
  }
  // A retitled episode keeps its s4e9 prefix, so old links still resolve.
  const id = slug.match(/^s\d+e\d+(?=-|$)/)?.[0];
  const renamed = id && episodes.find((e) => e.slug.startsWith(`${id}-`));
  return renamed ? { movedTo: renamed.slug } : null;
});

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const found = await load(slug);
  if (!found?.episode) return { title: "Episode" };
  const { episode } = found;
  const description = episode.summary
    ? episode.summary.slice(0, 200)
    : `Season ${episode.season}, episode ${episode.number} of the Dateable AF podcast.`;
  return {
    title: episode.title,
    description,
    alternates: { canonical: `/podcast/${episode.slug}` },
  };
}

/** Group consecutive list items so they render as real lists. */
function groupNotes(notes: NoteBlock[]) {
  const groups: { kind: NoteBlock["kind"]; lines: string[] }[] = [];
  for (const { kind, text } of notes) {
    const last = groups[groups.length - 1];
    if (kind === "item" && last?.kind === "item") last.lines.push(text);
    else groups.push({ kind, lines: [text] });
  }
  return groups;
}

function jsonLd(episode: Episode) {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "PodcastEpisode",
    name: episode.title,
    url: `https://dateableaf.com/podcast/${episode.slug}`,
    datePublished: episode.publishedAt,
    episodeNumber: episode.number,
    description: episode.summary || undefined,
    associatedMedia: { "@type": "MediaObject", contentUrl: episode.audioUrl },
    partOfSeries: {
      "@type": "PodcastSeries",
      name: "Dateable AF",
      url: "https://dateableaf.com/podcast",
    },
  }).replace(/</g, "\\u003c");
}

export default async function EpisodeRoute({ params }: PageProps) {
  const { slug } = await params;
  const found = await load(slug);
  if (!found) notFound();
  if (found.movedTo) redirect(`/podcast/${found.movedTo}`);
  const { episode, newer, older } = found;
  if (!episode) notFound();

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(episode) }} />
      <section className="on-navy bg-navy text-white">
        <Container className="py-14 md:py-20">
          <Link href="/podcast" className="text-link">All episodes</Link>
          <p className="mt-10 text-sky"><EpisodeMeta episode={episode} /></p>
          <h1 className="mt-4 max-w-5xl text-[clamp(2.2rem,4.8vw,4rem)] font-semibold leading-[1.04] tracking-tight">
            {episode.title}
          </h1>
          <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
            <PlayButton episode={toCard(episode)} label="Play episode" />
            <ListenLinks />
          </div>
        </Container>
      </section>
      <Container className="py-16 md:py-24">
        <article className="max-w-[44rem] text-lg">
          {episode.notes.length > 0 ? (
            groupNotes(episode.notes).map((group, i) =>
              group.kind === "heading" ? (
                <h2 key={i} className="display-3 mb-3 mt-10 first:mt-0">{group.lines[0]}</h2>
              ) : group.kind === "item" ? (
                <ul key={i} className="mb-6 list-disc space-y-2 pl-6 marker:text-orange">
                  {group.lines.map((line) => <li key={line}>{line}</li>)}
                </ul>
              ) : (
                <p key={i} className="mb-5">{group.lines[0]}</p>
              )
            )
          ) : (
            <p>
              Notes for this episode aren&apos;t up yet. Press play and hear it from Sarah and Rachel.
            </p>
          )}
        </article>
        <nav aria-label="More episodes" className="mt-16 grid gap-8 border-t border-line pt-10 sm:grid-cols-2">
          {[["Newer episode", newer], ["Older episode", older]].map(([label, ep]) =>
            ep && typeof ep === "object" ? (
              <Link key={ep.slug} href={`/podcast/${ep.slug}`} className="group">
                <span className="text-base text-slate">{label as string}</span>
                <span className="display-3 mt-1 block font-display transition-colors group-hover:text-ember">
                  {ep.title}
                </span>
              </Link>
            ) : null
          )}
        </nav>
      </Container>
    </>
  );
}
