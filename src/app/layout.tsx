import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { StorybookShell } from "@/components/layout/StorybookShell";
import { getSiteUrl } from "@/lib/site-url";

const siteUrl = getSiteUrl();

export const viewport: Viewport = {
  themeColor: "#C94A4A",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: "The Secret Santa Clubhouse",
    template: "%s | The Secret Santa Clubhouse",
  },
  description:
    "Gather your friends in a cozy cabin, wind up the Name-Drawing Machine, fill out wishlists, and swap secret gifts together.",
  keywords: [
    "Secret Santa",
    "Secret Santa generator",
    "Secret Santa gift exchange",
    "holiday gift swap",
    "wishlist",
    "Secret Santa online",
  ],
  applicationName: "The Secret Santa Clubhouse",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    siteName: "The Secret Santa Clubhouse",
    title: "The Secret Santa Clubhouse",
    description:
      "Gather your friends in a cozy cabin, wind up the Name-Drawing Machine, and swap secret gifts together.",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "The Secret Santa Clubhouse",
    description:
      "Gather your friends in a cozy cabin, wind up the Name-Drawing Machine, and swap secret gifts together.",
  },
  appleWebApp: {
    capable: true,
    title: "Santa Clubhouse",
    statusBarStyle: "default",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Nunito:wght@500;600;700;800&family=Patrick+Hand&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased selection:bg-[#f9dc8c] selection:text-[#3a2418]">
        <AuthProvider>
          <StorybookShell>{children}</StorybookShell>
        </AuthProvider>
      </body>
    </html>
  );
}
