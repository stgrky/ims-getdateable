import { unstable_cache } from "next/cache";

/**
 * Episodes come straight from the show's public RSS feed, so publishing an
 * episode is all it takes for it to appear on the site.
 *
 * The feed also carries bonus clips and other Shody Media shows. Only numbered
 * Dateable AF episodes are listed here.
 */
const FEED_URL = "https://media.rss.com/dateable-af/feed.xml";

export const VOICEMAIL_URL = "https://rss.com/podcasts/dateable-af/voicemail";
export const APPLE_URL =
  "https://podcasts.apple.com/us/podcast/dateable-af/id1811573504";
export const SPOTIFY_URL = "https://open.spotify.com/show/4nFlpmwPgRVUvkdgReMCTF";

export type NoteBlock = { kind: "heading" | "text" | "item"; text: string };

export interface Episode {
  slug: string;
  title: string;
  season: number;
  number: number;
  publishedAt: string;
  seconds: number;
  audioUrl: string;
  summary: string;
  notes: NoteBlock[];
}

/** What the player and lists need. Keeps show notes out of the client bundle. */
export type EpisodeCard = Omit<Episode, "notes">;

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

function decode(text: string) {
  return text.replace(/&(#x?[\da-f]+|\w+);/gi, (whole, code: string) => {
    if (code[0] !== "#") return ENTITIES[code.toLowerCase()] ?? whole;
    const n =
      code[1].toLowerCase() === "x"
        ? Number.parseInt(code.slice(2), 16)
        : Number.parseInt(code.slice(1), 10);
    return Number.isFinite(n) && n <= 0x10ffff ? String.fromCodePoint(n) : whole;
  });
}

function tag(xml: string, name: string) {
  const match = xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`));
  if (!match) return "";
  const cdata = match[1].match(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/);
  return (cdata ? cdata[1] : decode(match[1])).trim();
}

const EMOJI = /[\p{Extended_Pictographic}\u{1F3FB}-\u{1F3FF}\u200D\uFE0F]/gu;

/** Credits and housekeeping repeated in nearly every episode's notes. */
const BOILERPLATE = [
  /send a voicemail/i,
  /^dat(e)?able(\(\))?\s?af( show notes.*)?:?$/i,
  /^dateable show notes:?$/i,
  /podcast is hosted by dr\. sarah kyle/i,
  /^(producer|theme song|cover photo)s?:/i,
  /is a podcast about all things lesbian dating/i,
  /^hosted by two longtime friends/i,
  /^#/,
  /sponsors and trailblazers/i,
  /^follow & share/i,
  /^please check out our website/i,
  /^dat(e)?able af\s*[—–-]\s*e\d+$/i,
  /show dives into the wild, wonderful/i,
];

const LABEL = /^S\s?(\d+)\s?:?\s?E\s?(\d+)\s*[:.\-–]?\s*/i;

function parseNotes(html: string, title: string, season: number, number: number) {
  const blocks: NoteBlock[] = [];
  const plain = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const plainTitle = plain(title);
  for (const [, el, inner] of html.matchAll(/<(p|li|h[1-6])(?:\s[^>]*)?>([\s\S]*?)<\/\1>/gi)) {
    const text = decode(inner.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, ""))
      .replace(EMOJI, "")
      .replace(/\*{2,}/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (!text || BOILERPLATE.some((rule) => rule.test(text))) continue;

    const label = text.match(LABEL);
    if (label) {
      // The notes name a different episode: they were pasted in by mistake.
      // Showing nothing beats describing the wrong conversation.
      if (Number(label[1]) !== season || Number(label[2]) !== number) return [];
      continue;
    }
    if (text.length > 6 && plainTitle.includes(plain(text))) continue;

    const allBold = /^\s*<strong>[\s\S]*<\/strong>\s*$/i.test(inner);
    const heading = /^h/i.test(el) || (allBold && text.length < 80);
    blocks.push({
      kind: heading ? "heading" : el.toLowerCase() === "li" ? "item" : "text",
      text,
    });
  }
  return blocks;
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/['’‘"“”]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");
}

function cleanTitle(raw: string) {
  const title = raw
    .replace(LABEL, "")
    .replace(/^Episode \d+:\s*/i, "")
    .trim();
  // Unwrap titles that are quoted end to end; leave partial quotes alone.
  const wrapped = title.match(/^[“"]([^“”"]+)[”"]$/);
  return (wrapped ? wrapped[1] : title).trim();
}

/**
 * Notes often get copied from one episode to the next. A paragraph that sits
 * under several episodes describes at most one of them, so none of them show it.
 */
function dropRepeatedNotes(episodes: Episode[]) {
  const uses = new Map<string, number>();
  for (const { notes } of episodes) {
    for (const text of new Set(notes.map((n) => n.text))) {
      uses.set(text, (uses.get(text) ?? 0) + 1);
    }
  }
  for (const episode of episodes) {
    const kept = episode.notes.filter(
      (n) => n.kind === "heading" || (uses.get(n.text) ?? 0) < 2
    );
    // A heading with nothing left beneath it goes too.
    episode.notes = kept.filter(
      (n, i) => n.kind !== "heading" || (kept[i + 1] && kept[i + 1].kind !== "heading")
    );
  }
}

/** Opening lines of the notes, enough to fill a two-line preview. */
function summarise(notes: NoteBlock[]) {
  let summary = "";
  for (const { kind, text } of notes) {
    if (kind !== "text") {
      if (summary) break;
      continue;
    }
    summary = summary ? `${summary} ${text}` : text;
    if (summary.length >= 90) break;
  }
  return summary;
}

export function parseFeed(xml: string): Episode[] {
  const episodes: Episode[] = [];
  for (const [, item] of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const raw = tag(item, "title");
    const label = raw.match(LABEL);
    const season = Number(label?.[1] ?? tag(item, "itunes:season"));
    const number = Number(label?.[2] ?? tag(item, "itunes:episode"));
    const audioUrl = decode(item.match(/<enclosure[^>]*\surl="([^"]+)"/)?.[1] ?? "");
    const date = new Date(tag(item, "pubDate"));
    if (!season || !number || !audioUrl.startsWith("https://") || Number.isNaN(date.getTime())) {
      continue;
    }

    const title = cleanTitle(raw);
    const notes = parseNotes(tag(item, "description"), title, season, number);
    episodes.push({
      slug: `s${season}e${number}-${slugify(title)}`,
      title,
      season,
      number,
      publishedAt: date.toISOString(),
      seconds: Number(tag(item, "itunes:duration")) || 0,
      audioUrl,
      summary: "",
      notes,
    });
  }
  dropRepeatedNotes(episodes);
  for (const episode of episodes) episode.summary = summarise(episode.notes);
  return episodes.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

const loadEpisodes = unstable_cache(
  async () => {
    const res = await fetch(FEED_URL, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`Podcast feed answered ${res.status}`);
    const episodes = parseFeed(await res.text());
    // Throwing keeps the last good list in cache rather than storing nothing.
    if (episodes.length === 0) throw new Error("Podcast feed had no episodes");
    return episodes;
  },
  ["podcast-episodes-v4"],
  { revalidate: 900 }
);

/** Newest first. Empty if the feed is unreachable; pages fall back to Spotify. */
export async function getEpisodes(): Promise<Episode[]> {
  try {
    return await loadEpisodes();
  } catch (error) {
    console.error("[podcast] feed unavailable:", error);
    return [];
  }
}

export function toCard(episode: Episode): EpisodeCard {
  const { slug, title, season, number, publishedAt, seconds, audioUrl, summary } = episode;
  return { slug, title, season, number, publishedAt, seconds, audioUrl, summary };
}
