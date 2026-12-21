import type { Metadata } from "next";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/plus-jakarta-sans/latin-600.css";
import "@fontsource/plus-jakarta-sans/latin-700.css";
import { SITE_DESCRIPTION, SITE_URL, SOCIAL_IMAGE } from "@/lib/site";
import { Suspense } from "react";
import { templates } from "@/data/templates";
import { Usage } from "@/components/usage";
import "./globals.css";
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "GreetKit",
  title: {
    default: "GreetKit — Good wishes. Great impressions.",
    template: "%s | GreetKit",
  },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    title: "GreetKit — Good wishes. Great impressions.",
    description: SITE_DESCRIPTION,
    url: "/",
    siteName: "GreetKit",
    locale: "en_GB",
    type: "website",
    images: [SOCIAL_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "GreetKit — Good wishes. Great impressions.",
    description: SITE_DESCRIPTION,
    images: [SOCIAL_IMAGE],
  },
  icons: {
    icon: [
      { url: "/favicon.ico?v=gk-v1", sizes: "16x16 32x32 48x48" },
      { url: "/icon.svg?v=gk-v1", type: "image/svg+xml" },
    ],
    apple: [{ url: "/apple-icon.png?v=gk-v1", sizes: "180x180" }],
  },
  referrer: "strict-origin-when-cross-origin",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        {process.env.NEXT_PUBLIC_GREETKIT_ANALYTICS === "true" && (
          <Suspense fallback={null}>
            <Usage designs={templates.map((t) => t.id)} />
          </Suspense>
        )}
        {children}
      </body>
    </html>
  );
}
