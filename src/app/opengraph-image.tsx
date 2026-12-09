import { ImageResponse } from "next/og";
import {
  loadPublicArtDataUri,
  loadStorybookOgFonts,
  renderStorybookOgCard,
} from "@/lib/og-card";

export const runtime = "nodejs";
export const alt = "The Secret Santa Clubhouse — Cozy Secret Santa Gift Exchange";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const [fonts, heroUri, bear, bunny, fox, kitty] = await Promise.all([
    loadStorybookOgFonts(),
    loadPublicArtDataUri("art/hero-machine.jpg"),
    loadPublicArtDataUri("art/critters/bear.jpg"),
    loadPublicArtDataUri("art/critters/bunny.jpg"),
    loadPublicArtDataUri("art/critters/fox.jpg"),
    loadPublicArtDataUri("art/critters/kitty.jpg"),
  ]);

  const critters = [bear, bunny, fox, kitty].filter((x): x is string => Boolean(x));

  return new ImageResponse(
    renderStorybookOgCard({
      badge: "Holiday Gift Swap",
      title: "The Name-Drawing Machine!",
      subtitle:
        "Gather your friends in a cozy cabin, wind up the machine, fill out wishlists, and swap secret gifts together.",
      pills: [
        { label: "Matching", value: "Blind-Host + Exclusions" },
        { label: "Inside", value: "Wishlists & Secret Mail" },
      ],
      artDataUri: heroUri,
      critterDataUris: critters,
      footerNote: "Pin your critter Polaroid and start a swap!",
    }),
    { ...size, fonts }
  );
}
