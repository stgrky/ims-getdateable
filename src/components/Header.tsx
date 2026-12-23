"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { Container } from "./Container";
import { Wordmark } from "./Wordmark";

const NAV_LINKS = [
  { href: "/podcast", label: "Podcast" },
  { href: "/origin-story", label: "Origin Story" },
  { href: "/contact", label: "Contact" },
];

export function Header({ name, logo }: { name: string; logo: string | null }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const current = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`) ? ("page" as const) : undefined;

  return (
    <header
      className="sticky top-0 z-40 border-b border-line bg-cream"
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      <Container className="flex h-[4.75rem] items-center justify-between gap-6">
        <Link href="/" aria-label={`${name} home`} onClick={() => setOpen(false)}>
          <Wordmark src={logo} name={name} className="h-7 sm:h-8" />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-5 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={current(link.href)}
              className="paren px-1 py-2 font-semibold"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          className="-mr-3 flex min-h-11 items-center gap-2 px-3 font-semibold md:hidden"
        >
          {open ? "Close" : "Menu"}
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d={open ? "M6 6l12 12M18 6L6 18" : "M4 8h16M4 16h16"} />
          </svg>
        </button>
      </Container>
      <nav
        id="mobile-menu"
        aria-label="Mobile"
        hidden={!open}
        className="absolute inset-x-0 top-full border-b border-line bg-cream px-5 pb-6 shadow-[0_24px_40px_-24px_rgb(25_34_62/0.35)] md:hidden"
      >
        {NAV_LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            aria-current={current(link.href)}
            onClick={() => setOpen(false)}
            className="block border-t border-line py-4 font-display text-2xl font-semibold"
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
