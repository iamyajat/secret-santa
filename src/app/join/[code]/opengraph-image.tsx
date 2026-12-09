import { ImageResponse } from "next/og";
import { getPublicCabinSeoByCode } from "@/lib/cabin-seo";
import {
  loadPublicArtDataUri,
  loadStorybookOgFonts,
  renderStorybookOgCard,
} from "@/lib/og-card";

export const runtime = "nodejs";
export const alt = "Secret Santa Cabin Invitation";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function JoinCabinOpenGraphImage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const normalized = code.trim().toUpperCase();
  const [fonts, cabin, heroUri] = await Promise.all([
    loadStorybookOgFonts(),
    getPublicCabinSeoByCode(normalized),
    loadPublicArtDataUri("art/hero-machine.jpg"),
  ]);

  if (!cabin) {
    return new ImageResponse(
      renderStorybookOgCard({
        badge: "Secret Invite",
        title: `Join Cabin ${normalized}!`,
        subtitle:
          "You've been invited to a cozy Secret Santa swap. Pick your winter critter and step inside!",
        code: normalized,
        pills: [{ label: "Secret Code", value: normalized }],
        artDataUri: heroUri,
        footerNote: "Step inside and pin your Polaroid to the corkboard!",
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

  const pills = [
    { label: "Budget", value: cabin.budget },
    { label: "Theme", value: cabin.theme },
    {
      label: "Inside",
      value: `${cabin.memberCount} friend${cabin.memberCount === 1 ? "" : "s"}`,
    },
  ];
  if (cabin.exchangeDate) {
    pills.push({ label: "Gift Day", value: cabin.exchangeDate });
  }

  return new ImageResponse(
    renderStorybookOgCard({
      badge: cabin.status === "OPEN" ? "You're Invited!" : "Secret Santa Cabin",
      title: cabin.name,
      subtitle:
        cabin.status === "OPEN"
          ? "Pick your winter critter Polaroid, fill out the Wishlist Machine, and join the holiday swap!"
          : "The Name-Drawing Machine has spun—step inside to wind up and reveal your match!",
      code: cabin.code,
      pills,
      artDataUri: heroUri,
      critterDataUris: critterUris,
      footerNote: "Tap to step inside the cabin!",
    }),
    { ...size }
  );
}
