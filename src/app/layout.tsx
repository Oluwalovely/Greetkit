import type { Metadata } from "next";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "./globals.css";
export const metadata: Metadata = {
  title: {
    default: "GreetKit — Good wishes. Great impressions.",
    template: "%s | GreetKit",
  },
  description:
    "Create beautiful, branded greeting cards for your business. Personalize a seasonal design and download it free, without signing in.",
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
        {children}
      </body>
    </html>
  );
}
