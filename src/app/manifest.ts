import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "The Secret Santa Clubhouse",
    short_name: "Santa Clubhouse",
    description:
      "Gather your friends in a cozy cabin, wind up the Name-Drawing Machine, and swap secret gifts together.",
    start_url: "/",
    display: "standalone",
    background_color: "#FDF6E7",
    theme_color: "#C94A4A",
    icons: [
      {
        src: "/icon",
        sizes: "64x64",
        type: "image/png",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
