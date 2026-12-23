import type { Metadata } from "next";

import { Container } from "@/components/Container";
import { SanityImg } from "@/components/SanityImg";
import { IdeaBand } from "@/components/site/IdeaBand";
import { PageHero } from "@/components/site/PageHero";
import { defaultAboutPage, defaultHomePage } from "@/lib/site-defaults";
import { safeFetch } from "@/sanity/client";
import { aboutPageQuery, homePageQuery } from "@/sanity/queries";
import type { AboutPage, HomePage } from "@/sanity/types";

export const metadata: Metadata = {
  title: "Origin Story",
  description:
    "Meet the hosts of Dateable AF: therapist Dr. Sarah Kyle and researcher Rachel Howell, M.Ed.",
  alternates: { canonical: "/origin-story" },
};

export default async function OriginStoryRoute() {
  const [page, home] = await Promise.all([
    safeFetch<AboutPage>(aboutPageQuery, {}, defaultAboutPage),
    safeFetch<HomePage>(homePageQuery, {}, defaultHomePage),
  ]);

  return (
    <>
      <PageHero heading={page.heading ?? "Our origin story"} intro={page.intro} />
      {page.founders?.map((host, i) => (
        <section key={host.name ?? i} className={i % 2 ? "bg-mist" : "bg-white"}>
          <Container className="grid gap-x-16 gap-y-10 py-16 md:grid-cols-[0.8fr_1.2fr] md:py-28">
            <div className="md:sticky md:top-28 md:self-start">
              <SanityImg
                image={host.portrait}
                alt={host.portrait?.alt ?? host.name}
                width={1000}
                height={1250}
                priority={i === 0}
                sizes="(min-width: 768px) 38vw, 100vw"
                className="aspect-[4/5] w-full rounded-2xl object-cover"
              />
            </div>
            <div className="md:self-center">
              <h2 className="display-2">{host.headline ?? host.name}</h2>
              <div className="mt-8 max-w-[42rem] space-y-5 text-lg">
                {(host.bio ?? "").split(/\n\s*\n/).filter(Boolean).map((text) => (
                  <p key={text}>{text}</p>
                ))}
              </div>
            </div>
          </Container>
        </section>
      ))}
      {home.communityHeading ? (
        <IdeaBand heading={home.communityHeading} body={home.communityBody} cta={home.communityCta} />
      ) : null}
    </>
  );
}
