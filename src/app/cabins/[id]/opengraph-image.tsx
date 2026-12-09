import { ImageResponse } from "next/og";
import { getPublicCabinSeoById } from "@/lib/cabin-seo";
import {
  loadPublicArtDataUri,
  loadStorybookOgFonts,
  renderStorybookOgCard,
} from "@/lib/og-card";

export const runtime = "nodejs";
export const alt = "Secret Santa Cabin";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function CabinOpenGraphImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [fonts, cabin, heroUri] = await Promise.all([
    loadStorybookOgFonts(),
    getPublicCabinSeoById(id),
    loadPublicArtDataUri("art/hero-machine.jpg"),
  ]);

  if (!cabin) {
    return new ImageResponse(
      renderStorybookOgCard({
        badge: "Secret Santa Cabin",
        title: "The Secret Santa Clubhouse",
        subtitle:
          "Open the cabin to check wishlists, send anonymous Santa mail, and wind up the Name-Drawing Machine!",
        pills: [],
        artDataUri: heroUri,
      }),
      { ...size, fonts }
    );
  }

  const critterUris = (
    await Promise.all(
      (cabin.critterImages.length > 0
        ? cabin.critterImages
        : ["art/critters/bear.jpg", "art/critters/bunny.jpg", "art/critters/fox.jpg"]
      ).map((img) => loadPublicArtDataUri(img))
    )
  ).filter((x): x is string => Boolean(x));

  const badge =
    cabin.status === "OPEN"
      ? "Open to Join"
      : cabin.status === "LOCKED"
      ? "Matches Drawn!"
      : "Gift Day Revealed!";

  const subtitle =
    cabin.status === "OPEN"
      ? "Pin your Polaroid to the corkboard and fill out your Wishlist Machine before the draw!"
      : cabin.status === "LOCKED"
      ? "The Name-Drawing Machine has spun—step inside to crank the key and discover your giftee!"
      : "The ribbons are untied! Step inside the Gift Day Hall to see who was everyone's Secret Santa.";

  const pills = [
    { label: "Budget", value: cabin.budget },
    { label: "Theme", value: cabin.theme },
    {
      label: "Friends",
      value: `${cabin.memberCount} inside`,
    },
  ];
  if (cabin.exchangeDate) {
    pills.push({ label: "Gift Day", value: cabin.exchangeDate });
  }

  return new ImageResponse(
    renderStorybookOgCard({
      badge,
      title: cabin.name,
      subtitle,
      code: cabin.status === "OPEN" ? cabin.code : undefined,
      pills,
      artDataUri: heroUri,
      critterDataUris: critterUris,
      footerNote: "The Secret Santa Clubhouse",
    }),
    { ...size }
  );
}
