import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  beforeLoad: () => {
    throw redirect({ to: "/today" });
  },
  head: () => ({
    meta: [
      { title: "Attendly — Daily attendance tracker" },
      { name: "description", content: "Mark each university day as present, absent or holiday and see your attendance score." },
      { property: "og:title", content: "Attendly — Daily attendance tracker" },
      { property: "og:description", content: "Mark each university day and see your attendance score." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});
