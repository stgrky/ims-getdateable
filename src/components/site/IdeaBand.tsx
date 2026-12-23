import Link from "next/link";

import { Container } from "@/components/Container";
import { VOICEMAIL_URL } from "@/lib/podcast";

export function IdeaBand({
  heading,
  body,
  cta,
}: {
  heading: string;
  body?: string;
  cta?: { label?: string; href?: string };
}) {
  return (
    <section className="on-navy bg-ember text-white">
      <Container className="grid gap-x-16 gap-y-8 py-20 md:py-28 lg:grid-cols-[1.25fr_1fr] lg:items-end">
        <h2 className="display-1">{heading}</h2>
        <div>
          {body ? <p className="max-w-xl text-lg">{body}</p> : null}
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={cta?.href ?? "/contact"} className="btn btn-white">
              {cta?.label ?? "Share an idea"}
            </Link>
            <a href={VOICEMAIL_URL} target="_blank" rel="noopener noreferrer" className="btn border-[1.5px] border-white hover:bg-white hover:text-navy">
              Leave a voicemail
            </a>
          </div>
        </div>
      </Container>
    </section>
  );
}
