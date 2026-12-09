import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { StorybookShell } from "@/components/layout/StorybookShell";

export const metadata: Metadata = {
  title: "The Secret Santa Clubhouse",
  description:
    "Host cozy, whimsical Secret Santa gift exchanges with an interactive Name-Drawing Machine, corkboard Polaroids, wishlists, anonymous mail, and snowball fights!",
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
