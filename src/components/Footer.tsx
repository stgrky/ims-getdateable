import Link from "next/link";

import { APPLE_URL, SPOTIFY_URL, VOICEMAIL_URL } from "@/lib/podcast";
import type { SiteSettings } from "@/sanity/types";

import { Container } from "./Container";
import { Wordmark } from "./Wordmark";

const link = "inline-block py-1.5 text-white/85 transition-colors hover:text-sky";
const heading = "mb-2 font-display text-lg font-semibold text-sky";

export function Footer({ settings, logo }: { settings: SiteSettings; logo: string | null }) {
  const name = settings.practiceName ?? "dateable()af";
  const outside = { target: "_blank", rel: "noopener noreferrer" };

  return (
    <footer className="on-navy bg-navy text-white">
      <Container className="grid gap-12 py-16 md:grid-cols-[1.6fr_1fr_1fr_1.3fr] md:py-20">
        <div>
          <Wordmark src={logo} name={name} className="h-10" />
          {settings.tagline ? (
            <p className="mt-6 max-w-xs text-white/85">{settings.tagline}</p>
          ) : null}
        </div>
        <nav aria-label="Footer">
          <p className={heading}>Explore</p>
          <ul>
            <li><Link href="/podcast" className={link}>All episodes</Link></li>
            <li><Link href="/origin-story" className={link}>Origin Story</Link></li>
            <li><Link href="/contact" className={link}>Contact</Link></li>
          </ul>
        </nav>
        <div>
          <p className={heading}>Listen and follow</p>
          <ul>
            <li><a href={SPOTIFY_URL} {...outside} className={link}>Spotify</a></li>
            <li><a href={APPLE_URL} {...outside} className={link}>Apple Podcasts</a></li>
            {settings.socialLinks?.map((s) =>
              s.url && s.label ? (
                <li key={s.url}><a href={s.url} {...outside} className={link}>{s.label}</a></li>
              ) : null
            )}
          </ul>
        </div>
        <div>
          <p className={heading}>Get in touch</p>
          <ul>
            {settings.email ? (
              <li><a href={`mailto:${settings.email}`} className={link}>{settings.email}</a></li>
            ) : null}
            {settings.phone ? (
              <li>
                <a href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`} className={link}>{settings.phone}</a>
              </li>
            ) : null}
            <li><a href={VOICEMAIL_URL} {...outside} className={link}>Leave a voicemail</a></li>
          </ul>
          {settings.addressLine ? (
            <p className="mt-2 max-w-60 text-white/85">{settings.addressLine}</p>
          ) : null}
        </div>
      </Container>
      <Container>
        <p className="border-t border-white/15 py-6 text-sm text-white/75">
          © {new Date().getFullYear()} {name}. All rights reserved.
        </p>
      </Container>
    </footer>
  );
}
