import type { SchemaTypeDefinition } from "sanity";

import { aboutPage } from "./aboutPage";
import { announcement } from "./announcement";
import { assessmentPage } from "./assessmentPage";
import { author } from "./author";
import { blockContent } from "./blockContent";
import { category } from "./category";
import { communityPage } from "./communityPage";
import { contactPage } from "./contactPage";
import { homePage } from "./homePage";
import { podcastPage } from "./podcastPage";
import { post } from "./post";
import { siteSettings } from "./siteSettings";
import { testimonial } from "./testimonial";

export const schemaTypes: SchemaTypeDefinition[] = [
  blockContent,
  author,
  category,
  post,
  testimonial,
  announcement,
  siteSettings,
  homePage,
  aboutPage,
  contactPage,
  podcastPage,
  assessmentPage,
  communityPage,
];

export const singletonTypes = new Set([
  "siteSettings",
  "homePage",
  "aboutPage",
  "contactPage",
  "announcement",
  "podcastPage",
  "assessmentPage",
  "communityPage",
]);
