import { defineField, defineType } from "sanity";

export const podcastPage = defineType({
  name: "podcastPage",
  title: "Podcast Page",
  type: "document",
  fields: [
    defineField({
      name: "eyebrow",
      title: "Eyebrow",
      description: "Small label above the heading (e.g. 'The Podcast').",
      type: "string",
    }),
    defineField({
      name: "heading",
      title: "Heading",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "intro",
      title: "Intro",
      type: "text",
      rows: 3,
    }),
    defineField({
      name: "showUrl",
      title: "Spotify show link",
      description:
        "The podcast's main Spotify link (e.g. https://open.spotify.com/show/...). Used for the Spotify buttons. Episodes appear on the site by themselves when you publish them.",
      type: "url",
    }),
    defineField({
      name: "platformLinks",
      title: "Also available on",
      description: "Optional links to other platforms (YouTube, etc.). Spotify and Apple Podcasts are already shown.",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            { name: "label", type: "string", title: "Platform" },
            { name: "url", type: "url", title: "URL" },
          ],
          preview: { select: { title: "label", subtitle: "url" } },
        },
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Podcast Page" }) },
});
