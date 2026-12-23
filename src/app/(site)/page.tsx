import Link from "next/link";

import { Container } from "@/components/Container";
import { ListenLinks } from "@/components/ListenLinks";
import { PlayButton } from "@/components/player/PlayButton";
import { SanityImg } from "@/components/SanityImg";
import { EpisodeMeta, EpisodeRow } from "@/components/site/EpisodeRow";
import { HostsInParens } from "@/components/site/HostsInParens";
import { IdeaBand } from "@/components/site/IdeaBand";
import { heroPhoto } from "@/lib/brand";
import { getEpisodes, toCard } from "@/lib/podcast";
import {
  defaultAboutPage,
  defaultHomePage,
  defaultPodcastPage,
  defaultTestimonials,
} from "@/lib/site-defaults";
import { safeFetch } from "@/sanity/client";
import {
  aboutPageQuery,
  featuredTestimonialsQuery,
  homePageQuery,
  podcastPageQuery,
} from "@/sanity/queries";
import type { AboutPage, HomePage, PodcastPage, Testimonial } from "@/sanity/types";

export default async function HomePageRoute() {
  const [home, about, podcast, testimonials, episodes] = await Promise.all([
    safeFetch<HomePage>(homePageQuery, {}, defaultHomePage),
    safeFetch<AboutPage>(aboutPageQuery, {}, defaultAboutPage),
    safeFetch<PodcastPage>(podcastPageQuery, {}, defaultPodcastPage),
    safeFetch<Testimonial[]>(featuredTestimonialsQuery, {}, defaultTestimonials),
    getEpisodes(),
  ]);
  const cards = episodes.slice(0, 6).map(toCard);
  const [latest, ...recent] = cards;
  const photo = heroPhoto(home.heroImage);

  return (
    <>
      <section className="on-navy overflow-hidden bg-navy text-white">
        <Container className="grid items-end gap-x-6 lg:grid-cols-[1fr_1.12fr]">
          <div className="pt-14 lg:self-center lg:py-16">
            {home.heroEyebrow ? (
              <p className="font-display text-lg font-medium text-sky">{home.heroEyebrow}</p>
            ) : null}
            <h1 className="display-1 mt-4">{home.heroHeading}</h1>
            {home.heroQuote ? (
              <p className="mt-6 max-w-xl font-display text-xl font-medium leading-snug text-sky sm:text-2xl">
                {home.heroQuote}
              </p>
            ) : null}
            {home.heroSubhead ? (
              <p className="mt-5 max-w-xl text-white/85">{home.heroSubhead}</p>
            ) : null}
            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
              {latest ? (
                <PlayButton episode={latest} label="Play the latest episode" />
              ) : (
                <Link href={home.primaryCta?.href ?? "/podcast"} className="btn btn-orange">
                  {home.primaryCta?.label ?? "Listen to the podcast"}
                </Link>
              )}
              <ListenLinks page={podcast} />
            </div>
          </div>
          <HostsInParens
            {...photo}
            alt={home.heroImage?.alt ?? "Rachel Howell and Dr. Sarah Kyle, hosts of dateable()af"}
            className="-mx-3 mt-12 w-[calc(100%+1.5rem)] max-w-none lg:mx-0 lg:mt-10 lg:w-[112%]"
          />
        </Container>
      </section>

      {latest ? (
        <section aria-labelledby="latest" className="bg-sky">
          <Container className="flex items-center gap-5 py-10 sm:gap-8 md:py-12">
            <PlayButton episode={latest} size="lg" />
            <div className="min-w-0">
              <p className="text-sm font-medium sm:text-base">
                Latest episode
                <span aria-hidden className="mx-2">/</span>
                <EpisodeMeta episode={latest} />
              </p>
              <h2 id="latest" className="mt-2 text-2xl font-semibold leading-tight tracking-tight sm:text-4xl">
                <Link href={`/podcast/${latest.slug}`} className="hover:underline">
                  {latest.title}
                </Link>
              </h2>
            </div>
          </Container>
        </section>
      ) : null}

      {home.introHeading || home.painPoints?.length ? (
        <section className="bg-white py-20 md:py-32">
          <Container className="grid gap-x-16 gap-y-12 lg:grid-cols-[1fr_1.4fr]">
            <div className="lg:sticky lg:top-32 lg:self-start">
              <h2 className="display-2">{home.introHeading}</h2>
              {home.introBody ? (
                <p className="mt-6 max-w-md text-lg text-slate">{home.introBody}</p>
              ) : null}
            </div>
            <div>
              <ul>
                {home.painPoints?.map((point) => (
                  <li
                    key={point}
                    className="border-t border-line py-5 font-display text-[clamp(1.5rem,3vw,2.35rem)] font-medium leading-[1.15] tracking-tight first:border-0 first:pt-0"
                  >
                    <span className="paren -ml-[0.45em]">{point}</span>
                  </li>
                ))}
              </ul>
              {home.introClosing ? (
                <p className="mt-6 max-w-2xl border-t border-line pt-8 text-lg text-slate">
                  {home.introClosing}
                </p>
              ) : null}
            </div>
          </Container>
        </section>
      ) : null}

      {home.missionHeading ? (
        <section className="on-navy bg-navy py-20 text-white md:py-28">
          <Container className="grid gap-x-16 gap-y-8 lg:grid-cols-2">
            <div>
              <h2 className="display-2">{home.missionHeading}</h2>
              {home.missionIntro ? (
                <p className="mt-6 max-w-lg text-lg text-white/85">{home.missionIntro}</p>
              ) : null}
            </div>
            <ul>
              {home.missionPoints?.map((point) => (
                <li key={point} className="border-t border-white/20 py-4 text-lg">{point}</li>
              ))}
            </ul>
          </Container>
        </section>
      ) : null}

      {recent.length > 0 ? (
        <section className="bg-cream py-20 md:py-28">
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <h2 className="display-2">Recent episodes</h2>
              <Link href="/podcast" className="text-link py-1">
                See all {episodes.length} episodes
              </Link>
            </div>
            <ul className="mt-10 border-b border-line">
              {recent.map((episode) => (
                <EpisodeRow key={episode.slug} episode={episode} />
              ))}
            </ul>
          </Container>
        </section>
      ) : null}

      {home.offerings && home.offerings.length > 0 ? (
        <section className="bg-white py-20 md:py-28">
          <Container>
            {home.offeringsHeading ? <h2 className="display-2">{home.offeringsHeading}</h2> : null}
            <div className="mt-10 grid gap-10 md:grid-cols-3">
              {home.offerings.map((offer, i) => (
                <div key={`${offer.title}-${i}`} className="border-t-2 border-navy pt-6">
                  <h3 className="display-3">{offer.title}</h3>
                  {offer.body ? <p className="mt-3 text-slate">{offer.body}</p> : null}
                  {offer.ctaLabel && offer.href ? (
                    <Link href={offer.href} className="text-link mt-4 inline-block">{offer.ctaLabel}</Link>
                  ) : null}
                </div>
              ))}
            </div>
          </Container>
        </section>
      ) : null}

      {about.founders && about.founders.length > 0 ? (
        <section className="bg-mist py-20 md:py-28">
          <Container className="grid gap-x-16 gap-y-12 lg:grid-cols-[1fr_1.4fr] lg:items-center">
            <div>
              <h2 className="display-2">{about.heading ?? "Meet your hosts"}</h2>
              {about.intro ? <p className="mt-6 max-w-md text-lg text-slate">{about.intro}</p> : null}
              <Link href="/origin-story" className="btn btn-outline mt-8">Read our origin story</Link>
            </div>
            <ul className="grid grid-cols-2 gap-4 sm:gap-6">
              {about.founders.map((host) => (
                <li key={host.name}>
                  <SanityImg
                    image={host.portrait}
                    alt={host.portrait?.alt ?? host.name}
                    width={800}
                    height={1000}
                    sizes="(min-width: 1024px) 26vw, 50vw"
                    className="aspect-[4/5] w-full rounded-2xl object-cover"
                  />
                  <p className="display-3 mt-4">{host.name}</p>
                  {host.title ? (
                    <p className="mt-1 text-sm text-slate sm:text-base">{hostRole(host.title)}</p>
                  ) : null}
                </li>
              ))}
            </ul>
          </Container>
        </section>
      ) : null}

      {testimonials.length > 0 ? (
        <section className="bg-white py-20 md:py-28">
          <Container>
            <h2 className="display-2">What listeners say</h2>
            <ul className="mt-12 grid gap-x-10 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((t) => (
                <li key={t._id}>
                  <figure className="flex h-full flex-col">
                    <blockquote className="font-display text-[1.35rem] leading-snug">
                      “{t.quote?.trim()}”
                    </blockquote>
                    <figcaption className="mt-5 text-base text-slate">
                      <span className="font-semibold text-navy">{t.attribution}</span>
                      {t.context ? `, ${t.context.toLowerCase()}` : null}
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      ) : null}

      {home.newsletterHeading ? (
        <section className="bg-peach py-16 md:py-20">
          <Container className="flex flex-wrap items-end justify-between gap-8">
            <div className="max-w-2xl">
              <h2 className="display-2">{home.newsletterHeading}</h2>
              {home.newsletterBody ? <p className="mt-4 text-lg">{home.newsletterBody}</p> : null}
            </div>
            <Link href="/contact?list=1" className="btn btn-orange">Join the email list</Link>
          </Container>
        </section>
      ) : null}

      {home.communityHeading ? (
        <IdeaBand heading={home.communityHeading} body={home.communityBody} cta={home.communityCta} />
      ) : null}
    </>
  );
}

/** Studio stores "THERAPIST • FOUNDER"; print it as "Therapist, founder". */
function hostRole(title: string) {
  const text = title.split(/\s*[•·|]\s*/).join(", ").toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
}
