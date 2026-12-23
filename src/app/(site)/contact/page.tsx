import type { Metadata } from "next";

import { Container } from "@/components/Container";
import { ContactForm } from "@/components/site/ContactForm";
import { PageHero } from "@/components/site/PageHero";
import { VOICEMAIL_URL } from "@/lib/podcast";
import { defaultContactPage } from "@/lib/site-defaults";
import { safeFetch } from "@/sanity/client";
import { contactPageQuery } from "@/sanity/queries";
import type { ContactPage } from "@/sanity/types";

export const metadata: Metadata = {
  title: "Contact",
  description: "Say hello, suggest a topic, or leave a voicemail for the Dateable AF podcast.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPageRoute({
  searchParams,
}: {
  searchParams: Promise<{ list?: string }>;
}) {
  const [contact, { list }] = await Promise.all([
    safeFetch<ContactPage>(contactPageQuery, {}, defaultContactPage),
    searchParams,
  ]);
  const email = contact.email ?? "info@getdateable.com";
  const { RESEND_API_KEY, CONTACT_FROM_EMAIL, CONTACT_NOTIFY_EMAIL } = process.env;
  const canSend = Boolean(RESEND_API_KEY && CONTACT_FROM_EMAIL && CONTACT_NOTIFY_EMAIL);

  return (
    <>
      <PageHero heading={contact.heading ?? "Let's connect"} intro={contact.intro} />
      <Container className="grid gap-x-20 gap-y-16 py-16 md:py-24 lg:grid-cols-[1.4fr_1fr]">
        <ContactForm email={email} canSend={canSend} joinList={list === "1"} />
        <div className="space-y-10">
          <div className="rounded-2xl bg-mist p-8">
            <h2 className="display-3">Say it out loud</h2>
            <p className="mt-3">
              Leave us a voicemail and you might hear yourself on the next episode.
            </p>
            <a href={VOICEMAIL_URL} target="_blank" rel="noopener noreferrer" className="btn btn-outline mt-6">
              Leave a voicemail
            </a>
          </div>
          <dl className="space-y-6 px-8">
            <div>
              <dt className="font-semibold">Email</dt>
              <dd><a href={`mailto:${email}`} className="text-link">{email}</a></dd>
            </div>
            {contact.phone ? (
              <div>
                <dt className="font-semibold">Phone</dt>
                <dd>
                  <a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`} className="text-link">{contact.phone}</a>
                </dd>
              </div>
            ) : null}
            {contact.addressLine ? (
              <div>
                <dt className="font-semibold">Address</dt>
                <dd>{contact.addressLine}</dd>
              </div>
            ) : null}
          </dl>
        </div>
      </Container>
    </>
  );
}
