import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Cabins",
  description:
    "Create a new Secret Santa cabin, manage your active holiday gift swaps, or join a friend with a secret code.",
  alternates: { canonical: "/cabins" },
  openGraph: {
    title: "My Cabins | The Secret Santa Clubhouse",
    description:
      "Create a new Secret Santa cabin, manage your active holiday gift swaps, or join a friend with a secret code.",
  },
};

export default function CabinsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
