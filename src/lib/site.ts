import type { Metadata } from "next";

export const SITE_URL = "https://greetkit.vercel.app";
export const SITE_DESCRIPTION =
  "Create professional greeting cards for your business. Add your logo, personalise your message and download in minutes. No design skills needed.";
export const SOCIAL_IMAGE = {
  url: "/social/greetkit-og-gk-v1.png",
  width: 1200,
  height: 630,
  alt: "The GreetKit GK monogram — Good wishes. Great impressions. Featured designs from our 30-template business greeting card library.",
};

export function pageMetadata(
  title: string,
  description: string,
  path: string,
  noIndex = false,
): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: `${title} | GreetKit`,
      description,
      url: path,
      siteName: "GreetKit",
      locale: "en_GB",
      type: "website",
      images: [SOCIAL_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | GreetKit`,
      description,
      images: [SOCIAL_IMAGE],
    },
    ...(noIndex ? { robots: { index: false, follow: true } } : {}),
  };
}
