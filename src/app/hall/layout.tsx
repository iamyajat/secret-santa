import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Gift Day Hall",
  description:
    "Relive past Gift Day reveals—see who was everyone's Secret Santa and who took home the Snowball Magnet award.",
  alternates: { canonical: "/hall" },
  openGraph: {
    title: "Gift Day Hall | The Secret Santa Clubhouse",
    description:
      "Relive past Gift Day reveals and full Secret Santa chains from your completed cabins.",
  },
};

export default function HallLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
