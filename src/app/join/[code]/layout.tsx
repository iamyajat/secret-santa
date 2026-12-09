import type { Metadata } from "next";
import { getPublicCabinSeoByCode } from "@/lib/cabin-seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  const normalized = code.trim().toUpperCase();
  const cabin = await getPublicCabinSeoByCode(normalized);

  if (!cabin) {
    return {
      title: `Join Cabin ${normalized}`,
      description: `Use secret code ${normalized} to step inside a Secret Santa cabin and pick your winter critter!`,
      alternates: { canonical: `/join/${normalized}` },
      openGraph: {
        title: `Join Cabin ${normalized} | The Secret Santa Clubhouse`,
        description: `Step inside Secret Santa cabin ${normalized} and pick your winter critter!`,
      },
      twitter: {
        card: "summary_large_image",
        title: `Join Cabin ${normalized} | The Secret Santa Clubhouse`,
        description: `Step inside Secret Santa cabin ${normalized} and pick your winter critter!`,
      },
    };
  }

  const parts = [
    `Budget: ${cabin.budget}`,
    `Theme: ${cabin.theme}`,
    cabin.exchangeDate ? `Gift Day: ${cabin.exchangeDate}` : null,
    `${cabin.memberCount} friend${cabin.memberCount === 1 ? "" : "s"} inside`,
  ].filter(Boolean);

  const title = `You're invited to ${cabin.name}!`;
  const description = `${parts.join(" · ")} — Use code ${cabin.code} to join and pick your winter critter.`;

  return {
    title,
    description,
    alternates: { canonical: `/join/${cabin.code}` },
    openGraph: {
      title: `${title} | The Secret Santa Clubhouse`,
      description,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | The Secret Santa Clubhouse`,
      description,
    },
  };
}

export default function JoinCabinLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
