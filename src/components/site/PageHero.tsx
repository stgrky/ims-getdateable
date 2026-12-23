import type { ReactNode } from "react";

import { Container } from "@/components/Container";

export function PageHero({
  heading,
  intro,
  children,
}: {
  heading: string;
  intro?: string;
  children?: ReactNode;
}) {
  return (
    <section className="on-navy bg-navy text-white">
      <Container className="grid items-end gap-x-16 gap-y-6 py-16 md:py-24 lg:grid-cols-[1.25fr_1fr]">
        <h1 className="display-1">{heading}</h1>
        {intro ? <p className="max-w-xl text-lg text-white/85">{intro}</p> : null}
        {children}
      </Container>
    </section>
  );
}
