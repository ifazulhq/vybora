import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "VYBORA — Neon Nexus",
    short_name: "VYBORA",
    description:
      "Bring friends and communities together to watch, play, chat, and share experiences in immersive social spaces.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#080810",
    theme_color: "#914CFF",
    orientation: "any",
    categories: ["social", "entertainment"],
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
