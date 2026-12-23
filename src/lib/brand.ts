import { urlFor } from "@/sanity/image";
import type { SanityImageWithAlt } from "@/sanity/types";

/**
 * Three images in the Studio are flat exports: a logo on a white box, the
 * podcast cover with its own lettering, and a tall icon that shrinks to nothing
 * in a browser tab. We ship cleaned-up versions of exactly
 * those files. Upload anything different in the Studio and the upload is
 * used as is.
 */
const STUDIO_LOGO = "image-08ec4b5ab64cef73e7f84e2a71cdf16f022b45c4-2048x1152-png";
const STUDIO_COVER = "image-2adcbfca2999b84caf2232496e63c99abcf375dc-3000x3000-png";

const STUDIO_ICON = "image-0395729a07dbc2843688438b09ebd4ea0608b163-1024x1536-png";

const ref = (image?: SanityImageWithAlt) => image?.asset?._ref;

export function logoSrc(image: SanityImageWithAlt | undefined, ground: "light" | "navy") {
  if (!ref(image) || ref(image) === STUDIO_LOGO) return `/brand/logo-on-${ground}.png`;
  return urlFor(image)?.width(640).fit("max").auto("format").url() ?? null;
}

/** Hero photo, and whether it is the navy-backed cut that blends into the band. */
export function heroPhoto(image?: SanityImageWithAlt) {
  if (!ref(image) || ref(image) === STUDIO_COVER) {
    return { src: "/brand/hosts.webp", blended: true };
  }
  return {
    src: urlFor(image)?.width(1600).height(1147).fit("crop").auto("format").url() ?? "/brand/hosts.webp",
    blended: false,
  };
}

export function iconSrc(image?: SanityImageWithAlt) {
  if (!ref(image) || ref(image) === STUDIO_ICON) return "/brand/icon.png";
  return urlFor(image)?.width(512).height(512).fit("max").url() ?? "/brand/icon.png";
}
