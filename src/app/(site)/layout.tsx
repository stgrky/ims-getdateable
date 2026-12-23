import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { PlayerBar } from "@/components/player/PlayerBar";
import { PlayerProvider } from "@/components/player/PlayerProvider";
import { logoSrc } from "@/lib/brand";
import { defaultAnnouncement, defaultSiteSettings } from "@/lib/site-defaults";
import { safeFetch } from "@/sanity/client";
import { announcementQuery, siteSettingsQuery } from "@/sanity/queries";
import type { Announcement, SiteSettings } from "@/sanity/types";

// Render every request fresh against Sanity so Studio edits show immediately.
export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, announcement] = await Promise.all([
    safeFetch<SiteSettings>(siteSettingsQuery, {}, defaultSiteSettings),
    safeFetch<Announcement>(announcementQuery, {}, defaultAnnouncement),
  ]);
  const name = settings.practiceName ?? "dateable()af";

  return (
    <PlayerProvider>
      <a
        href="#main"
        className="btn btn-orange fixed left-4 top-4 z-[60] -translate-y-24 focus:translate-y-0"
      >
        Skip to content
      </a>
      <AnnouncementBar announcement={announcement} />
      <Header name={name} logo={logoSrc(settings.logo, "light")} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer settings={settings} logo={logoSrc(settings.logo, "navy")} />
      <PlayerBar />
    </PlayerProvider>
  );
}
