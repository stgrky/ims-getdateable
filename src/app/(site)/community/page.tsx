import type { Metadata } from "next";
import Link from "next/link";

import { Container } from "@/components/Container";
import { PageHero } from "@/components/site/PageHero";
import { defaultCommunityPage } from "@/lib/site-defaults";
import { safeFetch } from "@/sanity/client";
import { communityPageQuery } from "@/sanity/queries";
import type { CommunityPage } from "@/sanity/types";

export const metadata: Metadata = {
  title: "The Community",
  alternates: { canonical: "/community" },
};

export default async function CommunityPageRoute() {
  const page = await safeFetch<CommunityPage>(communityPageQuery, {}, defaultCommunityPage);
  // The Studio field is a button label, but it can hold a whole paragraph.
  const label = page.ctaLabel ?? "";
  const long = label.length > 40;

  return (
    <>
      <PageHero heading={page.heading ?? "The Community"} intro={page.body}>
        <Link href="/contact?list=1" className="btn btn-orange mt-3 justify-self-start">
          Join the email list
        </Link>
      </PageHero>
      {page.points && page.points.length > 0 ? (
        <section className="bg-white py-20 md:py-28">
          <Container className="grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_1.4fr]">
            <h2 className="display-2">{page.pointsHeading}</h2>
            <ul>
              {page.points.map((point) => (
                <li key={point} className="border-t border-line py-5 font-display text-2xl font-medium leading-snug first:border-0 first:pt-0">
                  {point}
                </li>
              ))}
            </ul>
          </Container>
        </section>
      ) : null}
      <section className="bg-sky py-20 md:py-28">
        <Container className="grid gap-x-16 gap-y-8 lg:grid-cols-[1fr_1.4fr]">
          <h2 className="display-2">Help us build it.</h2>
          <div>
            {long ? <p className="max-w-2xl text-lg">{label}</p> : null}
            <Link href={page.ctaHref ?? "/contact"} className={`btn btn-orange ${long ? "mt-8" : ""}`}>
              {label && !long ? label : "Share an idea"}
            </Link>
          </div>
        </Container>
      </section>
    </>
  );
}
