import type { Metadata } from "next";

import { SiteHeader } from "@/components/site-header";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Center Mass",
    template: "%s | Center Mass",
  },
  description: "Track weight trends with a configurable rolling average.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <div className="mx-auto flex min-h-svh w-full max-w-7xl flex-col px-4 sm:px-6 lg:px-8">
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <footer className="py-8 text-center text-xs text-muted-foreground">
            Center Mass stores your data on this server.
          </footer>
        </div>
      </body>
    </html>
  );
}
