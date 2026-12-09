import type { Metadata } from "next";
import { getPublicCabinSeoById } from "@/lib/cabin-seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const cabin = await getPublicCabinSeoById(id);

  if (!cabin) {
    return {
      title: "Secret Santa Cabin",
      description: "Step inside your cozy Secret Santa cabin to check wishlists, secret mail, and matches.",
      robots: { index: false, follow: false },
    };
  }

  const statusLine =
    cabin.status === "OPEN"
      ? "Open to join"
      : cabin.status === "LOCKED"
      ? "Matches drawn — wind up the machine to reveal yours!"
      : "Gift Day revealed!";

  const description = `${statusLine} · Budget: ${cabin.budget} · Theme: ${cabin.theme} · ${cabin.memberCount} friends inside.`;

  return {
    title: cabin.name,
    description,
    // Keep private cabin workspace URLs out of search engines while keeping rich chat link previews
    robots: { index: false, follow: false },
    openGraph: {
      title: `${cabin.name} | The Secret Santa Clubhouse`,
      description,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${cabin.name} | The Secret Santa Clubhouse`,
      description,
    },
  };
}

export default function CabinWorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
